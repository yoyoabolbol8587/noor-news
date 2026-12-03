import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { fetchSources } from "./lib/fetcher.mjs";
import { createApp, paginate } from "./lib/app.mjs";
import {
  renderArchive, renderArticle, renderCategory, renderEmpty, renderHome,
  renderNotFound, renderSearchPage, renderSources, renderStaticPage
} from "./lib/pages.mjs";
import { STATIC_PAGES } from "./lib/static-content.mjs";
import { hasBlockedModestyCategory, modestyBlocklist, safeArticleImage } from "./lib/modesty.mjs";
import {
  canonicalizeUrl, cleanText, hashId, hasAnyForm, hostAllowed, hostOf,
  parseDate, readingMinutes, slugify, sortByDateDesc,
  titleKey, truncate, uniqueBy
} from "./lib/text.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const DATA = path.join(ROOT, "data");
const ARGS = new Set(process.argv.slice(2));
const NOW = new Date();
let BLOCKED = [];

async function readJson(relativePath) {
  const raw = await fs.readFile(path.join(ROOT, relativePath), "utf8");
  return JSON.parse(raw.replace(/^\uFEFF/, ""));
}

async function readJsonIfExists(relativePath) {
  try {
    return await readJson(relativePath);
  } catch {
    return null;
  }
}

function resolveSite(site) {
  const next = { ...site };
  const originOverride = process.env.NOOR_ORIGIN || process.env.SITE_ORIGIN || "";
  const baseOverride = process.env.NOOR_BASE_PATH || "";

  if (next.customDomain) {
    next.origin = `https://${String(next.customDomain).replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
    next.basePath = "/";
  } else {
    const repo = process.env.GITHUB_REPOSITORY || "";
    if (repo.includes("/")) {
      const [owner, name] = repo.split("/");
      const isUserSite = name.toLowerCase() === `${owner.toLowerCase()}.github.io`;
      next.origin = `https://${owner}.github.io`;
      next.basePath = isUserSite ? "/" : `/${name}/`;
    }
  }

  if (originOverride) next.origin = originOverride.replace(/\/+$/, "");
  if (baseOverride) next.basePath = baseOverride;
  next.basePath = `/${String(next.basePath || "").replace(/^\/+|\/+$/g, "")}/`.replace(/\/+/g, "/");
  if (next.basePath === "//") next.basePath = "/";
  next.origin = String(next.origin || "").replace(/\/+$/, "");
  return next;
}

function createUrls(site) {
  const basePath = site.basePath || "/";
  const encodePath = (value = "") => String(value)
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
  const href = (relative = "") => {
    const clean = encodePath(String(relative).replace(/^\/+/, ""));
    if (!clean) return basePath;
    return `${basePath}${clean}`.replace(/\/{2,}/g, "/");
  };
  const absolute = (relative = "") => `${site.origin}${href(relative)}`;
  return { basePath, href, absolute };
}

function contentBlocklist(content) {
  const blocked = content.blockedKeywords || {};
  return [...(blocked.ar || []), ...(blocked.en || []), ...modestyBlocklist(content)];
}

function allRelevanceForms(content, lang) {
  const relevance = content.relevance || {};
  if (lang === "ar") return relevance.ar || [];
  return relevance.en || [];
}

function categoryFor(text, content) {
  for (const category of content.categories || []) {
    const forms = [
      ...(category.keywords?.ar || []),
      ...(category.keywords?.en || [])
    ];
    if (hasAnyForm(text, forms)) return category.id;
  }
  return content.defaultCategory?.id || "faith";
}

function upgradeToHttps(rawUrl) {
  try {
    const url = new URL(rawUrl);
    if (url.protocol === "http:") url.protocol = "https:";
    return url.toString();
  } catch {
    return "";
  }
}

function validatePrevious(article, sourcesById, content, limits) {
  if (!article || !article.id || !article.url || !article.title) return null;
  const source = sourcesById.get(article.sourceId);
  if (!source) return null;
  if (!hostAllowed(hostOf(article.url), source.linkHosts)) return null;
  if (!/^https:\/\//i.test(article.url)) return null;
  const date = parseDate(article.publishedAt);
  if (!date) return null;
  const ageDays = (NOW.getTime() - date.getTime()) / 86400000;
  const maxAge = source.type === "article" ? limits.maxAgeDays.article : limits.maxAgeDays.news;
  if (ageDays > maxAge || ageDays < -0.5) return null;
  const haystack = [article.title, article.summary, ...(article.categories || [])].join(" ");
  if (hasAnyForm(haystack, BLOCKED)) return null;
  if (hasBlockedModestyCategory(article.categories, content)) return null;
  const image = safeArticleImage({ image: article.image, source, text: haystack, content });
  return image === article.image ? article : { ...article, image };
}

function processItem(raw, source, content, limits) {
  const title = cleanText(raw.title || "");
  if (title.length < 8 || title.length > 260) return null;

  const rawLink = canonicalizeUrl(raw.link || "");
  if (!rawLink) return null;
  const url = upgradeToHttps(rawLink);
  if (!/^https:\/\//i.test(url)) return null;
  if (!hostAllowed(hostOf(url), source.linkHosts)) return null;

  const date = parseDate(raw.pubDate);
  if (!date) return null;
  const ageDays = (NOW.getTime() - date.getTime()) / 86400000;
  const maxAge = source.type === "article" ? limits.maxAgeDays.article : limits.maxAgeDays.news;
  if (ageDays > maxAge || ageDays < -0.5) return null;

  const categories = (raw.categories || []).map((value) => cleanText(value)).filter(Boolean).slice(0, 8);
  const haystack = [title, raw.description, ...categories].join(" ");
  if (hasAnyForm(haystack, BLOCKED)) return null;
  if (hasBlockedModestyCategory(categories, content)) return null;

  if (source.relevance === "general") {
    const forms = allRelevanceForms(content, source.lang);
    if (!hasAnyForm(haystack, forms)) return null;
  }

  const summary = truncate(cleanText(raw.description || ""), limits.maxSummaryChars);
  const image = safeArticleImage({ image: raw.image, source, text: haystack, content });
  const category = categoryFor(haystack, content);
  const canonical = canonicalizeUrl(url);
  const id = hashId(`${source.id}:${canonical}`);
  const slug = slugify(title);
  const publishedAt = date.toISOString();

  return {
    id,
    slug,
    sourceId: source.id,
    lang: source.lang,
    type: source.type === "article" ? "article" : "news",
    title,
    summary,
    url: canonical,
    image,
    category,
    categories,
    publishedAt,
    firstSeenAt: NOW.toISOString(),
    fetchedAt: NOW.toISOString(),
    readingMinutes: readingMinutes(summary || title)
  };
}

function mergeArticles({ previous, fetched, sources, content, limits }) {
  const sourcesById = new Map(sources.map((source) => [source.id, source]));
  const previousValid = previous
    .map((article) => validatePrevious(article, sourcesById, content, limits))
    .filter(Boolean);
  const previousIds = new Set(previousValid.map((article) => article.id));
  const hasCache = previousValid.length > 0;

  const candidatesBySource = new Map();
  for (const { source, items } of fetched) {
    const processed = [];
    for (const raw of items) {
      const article = processItem(raw, source, content, limits);
      if (!article) continue;
      if (previousIds.has(article.id)) continue;
      processed.push(article);
    }
    const unique = uniqueBy(sortByDateDesc(processed), (article) => article.id);
    candidatesBySource.set(source.id, unique);
  }

  const acceptedNew = [];
  for (const source of sources) {
    const candidates = candidatesBySource.get(source.id) || [];
    if (!candidates.length) continue;
    let room;
    if (!hasCache) {
      room = limits.maxItemsPerSource;
    } else {
      room = limits.dailyCapPerSource;
    }
    acceptedNew.push(...candidates.slice(0, room));
  }

  const combined = [...acceptedNew, ...previousValid];
  const withDates = combined.map((article) => ({
    ...article,
    publishedAt: parseDate(article.publishedAt)?.toISOString() || article.publishedAt,
    firstSeenAt: article.firstSeenAt || article.fetchedAt || article.publishedAt
  }));

  let merged = sortByDateDesc(withDates);
  merged = uniqueBy(merged, (article) => article.id);
  merged = uniqueBy(merged, (article) => `${article.lang}:${titleKey(article.title)}`);

  const perSource = new Map();
  merged = merged.filter((article) => {
    const count = perSource.get(article.sourceId) || 0;
    if (count >= limits.maxItemsPerSource) return false;
    perSource.set(article.sourceId, count + 1);
    return true;
  });

  return merged.slice(0, limits.maxArticles);
}

function xmlEscape(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildRss(app, lang) {
  const siteName = app.t(app.site.name, lang);
  const description = app.t(app.site.description, lang);
  const self = app.urls.absolute(lang === "ar" ? "rss-ar.xml" : "rss-en.xml");
  const home = app.urls.absolute(lang === "en" ? "en/" : "");
  const items = (app.byLang[lang] || []).slice(0, 50);
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
<channel>
  <title>${xmlEscape(siteName)}</title>
  <link>${xmlEscape(home)}</link>
  <description>${xmlEscape(description)}</description>
  <language>${lang}</language>
  <lastBuildDate>${NOW.toUTCString()}</lastBuildDate>
  <atom:link href="${xmlEscape(self)}" rel="self" type="application/rss+xml"/>
  <image><url>${xmlEscape(app.urls.absolute("assets/icon-192.png"))}</url><title>${xmlEscape(siteName)}</title><link>${xmlEscape(home)}</link></image>
  ${items.map((article) => {
    const source = app.sourceOf(article);
    const link = app.articleAbsolute(article);
    return `<item>
    <title>${xmlEscape(article.title)}</title>
    <link>${xmlEscape(link)}</link>
    <guid isPermaLink="true">${xmlEscape(link)}</guid>
    <pubDate>${new Date(article.publishedAt).toUTCString()}</pubDate>
    <description>${xmlEscape(article.summary || article.title)}</description>
    <category>${xmlEscape(app.categoryName(article.category, lang))}</category>
    <source url="${xmlEscape(source?.homepage || article.url)}">${xmlEscape(app.sourceName(article, lang))}</source>
    ${article.image ? `<enclosure url="${xmlEscape(article.image)}" type="image/jpeg"/>` : ""}
  </item>`;
  }).join("\n  ")}
</channel>
</rss>`;
}

function buildSitemap(app, routes) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(({ loc, lastmod, changefreq, priority }) => `  <url>
    <loc>${xmlEscape(loc)}</loc>
    <lastmod>${xmlEscape(lastmod)}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`).join("\n")}
</urlset>`;
}

function buildNewsSitemap(app) {
  const cutoff = NOW.getTime() - 2 * 86400000;
  const items = sortByDateDesc(app.articles)
    .filter((article) => new Date(article.publishedAt).getTime() >= cutoff)
    .slice(0, 1000);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${items.map((article) => `  <url>
    <loc>${xmlEscape(app.articleAbsolute(article))}</loc>
    <news:news>
      <news:publication>
        <news:name>${xmlEscape(app.t(app.site.name, article.lang))}</news:name>
        <news:language>${article.lang}</news:language>
      </news:publication>
      <news:publication_date>${xmlEscape(article.publishedAt)}</news:publication_date>
      <news:title>${xmlEscape(article.title)}</news:title>
    </news:news>
  </url>`).join("\n")}
</urlset>`;
}

function buildManifest(app) {
  return JSON.stringify({
    name: app.t(app.site.name, "ar"),
    short_name: app.t(app.site.shortName, "ar"),
    description: app.t(app.site.description, "ar"),
    start_url: app.urls.href(""),
    scope: app.urls.href(""),
    display: "standalone",
    background_color: "#071a16",
    theme_color: "#071a16",
    lang: "ar",
    dir: "rtl",
    icons: [
      { src: app.urls.href("assets/icon-192.png"), sizes: "192x192", type: "image/png" },
      { src: app.urls.href("assets/icon-512.png"), sizes: "512x512", type: "image/png" },
      { src: app.urls.href("assets/favicon.svg"), sizes: "any", type: "image/svg+xml" }
    ]
  }, null, 2);
}

function buildSearchIndex(app, lang) {
  return (app.byLang[lang] || []).map((article) => ({
    id: article.id,
    title: article.title,
    summary: article.summary,
    category: app.categoryName(article.category, lang),
    categoryId: article.category,
    source: app.sourceName(article, lang),
    type: article.type,
    url: app.articleHref(article),
    image: article.image,
    ts: Date.parse(article.publishedAt)
  }));
}

async function writeFile(relativePath, contents) {
  const isPage = !relativePath || relativePath.endsWith("/");
  const filePath = isPage ? path.join(relativePath, "index.html") : relativePath;
  const target = path.join(DIST, filePath);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, contents, "utf8");
}

async function writeData(relativePath, contents) {
  const target = path.join(DATA, relativePath);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, contents, "utf8");
}

async function main() {
  const [siteConfig, sourcesConfig, content, monetization, previousArticlesData] = await Promise.all([
    readJson("config/site.json"),
    readJson("config/sources.json"),
    readJson("config/content.json"),
    readJson("config/monetization.json"),
    readJsonIfExists("data/articles.json")
  ]);

  const site = resolveSite(siteConfig);
  const urls = createUrls(site);
  const sources = sourcesConfig.sources;
  const limits = site.limits;
  BLOCKED = [...contentBlocklist(content)];

  console.log(`Noor News build — ${NOW.toISOString()}`);
  console.log(`Origin: ${site.origin}  Base path: ${site.basePath}`);

  const previous = Array.isArray(previousArticlesData)
    ? previousArticlesData
    : Array.isArray(previousArticlesData?.articles)
      ? previousArticlesData.articles
      : [];

  let fetched = [];
  let health = [];

  if (ARGS.has("--offline")) {
    const cachedHealth = await readJsonIfExists("data/sources-health.json");
    health = Array.isArray(cachedHealth) ? cachedHealth : Array.isArray(cachedHealth?.sources) ? cachedHealth.sources : [];
    console.log(`Offline mode: using ${previous.length} cached articles and ${health.length} cached health records.`);
  } else {
    const results = await fetchSources(sources, {
      concurrency: limits.fetchConcurrency,
      timeoutMs: limits.fetchTimeoutMs
    });
    fetched = results.map(({ source, items }) => ({ source, items }));
    health = results.map(({ health: entry }) => entry);
    const ok = health.filter((entry) => entry.status === "ok").length;
    console.log(`Fetched ${ok}/${sources.length} sources successfully.`);
    for (const entry of health) {
      if (entry.status !== "ok") console.log(`  ! ${entry.id}: ${entry.error}`);
    }
  }

  if (ARGS.has("--verify-only")) {
    for (const entry of health) {
      console.log(`${entry.status === "ok" ? "OK " : "ERR"}  ${entry.id.padEnd(24)} HTTP ${entry.httpStatus ?? "-"}  ${entry.channelTitle || entry.error}`);
    }
    return;
  }

  if (!health.length) {
    health = sources.map((source) => ({
      id: source.id,
      lang: source.lang,
      type: source.type,
      name: source.name,
      homepage: source.homepage,
      feed: source.feed,
      status: "unknown",
      httpStatus: null,
      finalHost: "",
      channelTitle: "",
      fetched: 0,
      durationMs: 0,
      error: "not checked",
      checkedAt: NOW.toISOString()
    }));
  }

  const articles = mergeArticles({ previous, fetched, sources, content, limits });
  console.log(`Articles: ${articles.length} (${articles.filter((a) => a.lang === "ar").length} ar / ${articles.filter((a) => a.lang === "en").length} en)`);

  const app = createApp({
    site, sources, content, monetization,
    articles, health, builtAt: NOW, urls
  });

  await fs.rm(DIST, { recursive: true, force: true });
  await fs.mkdir(DIST, { recursive: true });
  await fs.mkdir(DATA, { recursive: true });

  const sitemapRoutes = [];
  const newestTs = articles.length ? articles[0].publishedAt : NOW.toISOString();

  for (const lang of ["ar", "en"]) {
    if (!app.byLang[lang].length) {
      await writeFile(lang === "ar" ? "" : "en/", renderEmpty(app, lang, "home"));
      continue;
    }

    const homePath = lang === "ar" ? "" : "en/";
    await writeFile(homePath, renderHome(app, lang));
    sitemapRoutes.push({
      loc: app.urls.absolute(homePath),
      lastmod: newestTs,
      changefreq: "hourly",
      priority: "1.0"
    });

    const archivePages = Math.min(limits.maxPages, Math.ceil(app.byLang[lang].length / limits.archivePageSize));
    for (let page = 2; page <= archivePages; page += 1) {
      const pageData = paginate(app.byLang[lang], page, limits.archivePageSize);
      const route = lang === "ar" ? `page/${page}/` : `en/page/${page}/`;
      await writeFile(route, renderArchive(app, lang, page, pageData));
      sitemapRoutes.push({
        loc: app.urls.absolute(route),
        lastmod: newestTs,
        changefreq: "daily",
        priority: "0.5"
      });
    }

    for (const category of app.categories) {
      const items = app.byLang[lang].filter((article) => article.category === category.id);
      if (!items.length) continue;
      const totalPages = Math.min(limits.maxPages, Math.ceil(items.length / limits.archivePageSize));
      for (let page = 1; page <= totalPages; page += 1) {
        const pageData = paginate(items, page, limits.archivePageSize);
        const route = page === 1
          ? `${lang === "ar" ? "" : "en/"}category/${category.id}/`
          : `${lang === "ar" ? "" : "en/"}category/${category.id}/page/${page}/`;
        await writeFile(route, renderCategory(app, lang, category, pageData));
        sitemapRoutes.push({
          loc: app.urls.absolute(route),
          lastmod: newestTs,
          changefreq: "daily",
          priority: page === 1 ? "0.7" : "0.4"
        });
      }
    }

    for (const article of app.byLang[lang]) {
      const route = `${lang === "ar" ? "" : "en/"}article/${article.slug}-${article.id}/`;
      await writeFile(route, renderArticle(app, article, lang));
      sitemapRoutes.push({
        loc: app.articleAbsolute(article),
        lastmod: article.publishedAt,
        changefreq: "weekly",
        priority: "0.8"
      });
    }

    for (const page of STATIC_PAGES) {
      const route = `${lang === "ar" ? "" : "en/"}${page}/`;
      await writeFile(route, renderStaticPage(app, page, lang));
      sitemapRoutes.push({
        loc: app.urls.absolute(route),
        lastmod: NOW.toISOString(),
        changefreq: "monthly",
        priority: "0.4"
      });
    }

    const sourcesRoute = `${lang === "ar" ? "" : "en/"}sources/`;
    await writeFile(sourcesRoute, renderSources(app, lang));
    sitemapRoutes.push({
      loc: app.urls.absolute(sourcesRoute),
      lastmod: NOW.toISOString(),
      changefreq: "daily",
      priority: "0.5"
    });

    const searchRoute = `${lang === "ar" ? "" : "en/"}search/`;
    await writeFile(searchRoute, renderSearchPage(app, lang));
  }

  await writeFile("404.html", renderNotFound(app, "ar"));
  await writeFile("rss-ar.xml", buildRss(app, "ar"));
  await writeFile("rss-en.xml", buildRss(app, "en"));
  await writeFile("rss.xml", buildRss(app, "ar"));
  await writeFile("sitemap.xml", buildSitemap(app, sitemapRoutes));
  await writeFile("news-sitemap.xml", buildNewsSitemap(app));
  await writeFile("manifest.webmanifest", buildManifest(app));
  await writeFile(".nojekyll", "");

  const robots = `User-agent: *
Allow: /
Disallow: ${urls.href("data/")}

Sitemap: ${urls.absolute("sitemap.xml")}
Sitemap: ${urls.absolute("news-sitemap.xml")}
`;
  await writeFile("robots.txt", robots);

  if (app.adsEnabled && app.adsClient) {
    const publisherId = app.adsClient.replace(/^ca-/, "");
    await writeFile("ads.txt", `google.com, ${publisherId}, DIRECT, f08c47fec0942fa0\n`);
  }

  if (site.customDomain) {
    await writeFile("CNAME", `${String(site.customDomain).replace(/^https?:\/\//, "").replace(/\/+$/, "")}\n`);
  }

  const assetsSource = path.join(ROOT, "src", "assets");
  try {
    await fs.cp(assetsSource, path.join(DIST, "assets"), { recursive: true });
  } catch (error) {
    console.warn(`Assets were not copied: ${error.message}`);
  }

  await writeData("articles.json", JSON.stringify({
    generatedAt: NOW.toISOString(),
    source: "Noor News",
    count: articles.length,
    articles
  }, null, 2));
  await writeData("sources-health.json", JSON.stringify({
    generatedAt: NOW.toISOString(),
    checked: health.length,
    healthy: health.filter((entry) => entry.status === "ok").length,
    sources: health
  }, null, 2));
  await writeData("search-ar.json", JSON.stringify(buildSearchIndex(app, "ar")));
  await writeData("search-en.json", JSON.stringify(buildSearchIndex(app, "en")));

  await fs.cp(DATA, path.join(DIST, "data"), { recursive: true });

  console.log(`Wrote ${sitemapRoutes.length} sitemap routes.`);
  console.log(`Output: ${DIST}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
