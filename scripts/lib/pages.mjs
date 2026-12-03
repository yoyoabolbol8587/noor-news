import { escapeHtml as esc, formatDate } from "./text.mjs";
import {
  adSlot, affiliateBox, articleCard, icon, logoMark, mediaBlock,
  metaRow, miniCard, pagination, sectionHead, shareButtons, sourceBadge, sponsorBox
} from "./components.mjs";
import { pickFeatured } from "./app.mjs";
import { staticPageCopy } from "./static-content.mjs";

const DIR = { ar: "rtl", en: "ltr" };
const LABELS = {
  ar: {
    search: "بحث", home: "الرئيسية", latest: "أحدث الأخبار", sources: "المصادر",
    more: "المزيد", read: "المزيد", menu: "القائمة", theme: "تبديل المظهر",
    close: "إغلاق", skip: "تخطَّ إلى المحتوى", language: "English",
    featured: "مختار", topStories: "أبرز الأخبار", fromSources: "من مصادرها الرسمية",
    trustTitle: "خبر من مصدره", trustText: "كل خبر يحمل اسم المصدر ورابطًا للمقال الأصلي. نحن لا نكتب الأخبار، بل نجمعها من مصادرها الموثوقة.",
    trustLink: "اقرأ منهجية التحقق", sourceList: "المصادر المعتمدة", viewSources: "عرض كل المصادر",
    allNews: "كل الأخبار", articles: "مقالات وبحوث", noResults: "لا توجد نتائج مطابقة.",
    original: "اقرأ الخبر الأصلي", originalNote: "المقتطف أدناه من وصف المصدر. النص الكامل وحقوق النشر تعود إلى الجهة الناشرة.",
    related: "اقرأ أيضًا", published: "نُشر في", updated: "آخر تحديث",
    breadcrumbHome: "الرئيسية", share: "مشاركة", sourcePage: "صفحة المصدر",
    consentTitle: "الإعلانات والموافقة", consentText: "لا نحمّل إعلانات Google قبل موافقتك. يمكنك رفض الإعلانات المخصصة ومواصلة القراءة بشكل طبيعي.",
    accept: "قبول الإعلانات المخصصة", reject: "رفض", settings: "الخصوصية",
    searchTitle: "ابحث في نور نيوز", searchHint: "ابحث بعنوان الخبر أو المصدر أو الكلمة المفتاحية.",
    searchAction: "بحث", searchResults: "النتائج", searchLoading: "جارٍ البحث…",
    healthOk: "يعمل", healthError: "توقف مؤقتًا", lastCheck: "آخر فحص", items: "خبر",
    feed: "الخلاصة", officialSite: "الموقع الرسمي", status: "الحالة", source: "المصدر",
    page: "صفحة", prev: "السابق", next: "التالي", categories: "الأقسام",
    adFreeNote: "محتوى تحريري", copyright: "جميع الحقوق محفوظة"
  },
  en: {
    search: "Search", home: "Home", latest: "Latest news", sources: "Sources",
    more: "More", read: "Read", menu: "Menu", theme: "Toggle theme",
    close: "Close", skip: "Skip to content", language: "العربية",
    featured: "Featured", topStories: "Top stories", fromSources: "Straight from the source",
    trustTitle: "News with its source", trustText: "Every story names its source and links to the original article. We do not write the news; we gather it from trusted publishers.",
    trustLink: "Read our verification method", sourceList: "Approved sources", viewSources: "View all sources",
    allNews: "All news", articles: "Articles & research", noResults: "No matching results.",
    original: "Read the original story", originalNote: "The excerpt below comes from the source's own description. The full text and copyright belong to the publisher.",
    related: "Read next", published: "Published", updated: "Last updated",
    breadcrumbHome: "Home", share: "Share", sourcePage: "Source page",
    consentTitle: "Ads and consent", consentText: "We do not load Google ads before you consent. You can decline personalised ads and keep reading normally.",
    accept: "Accept personalised ads", reject: "Reject", settings: "Privacy",
    searchTitle: "Search Noor News", searchHint: "Search by headline, source or keyword.",
    searchAction: "Search", searchResults: "Results", searchLoading: "Searching…",
    healthOk: "Operational", healthError: "Temporarily unavailable", lastCheck: "Last checked", items: "stories",
    feed: "Feed", officialSite: "Official site", status: "Status", source: "Source",
    page: "Page", prev: "Previous", next: "Next", categories: "Sections",
    adFreeNote: "Editorial content", copyright: "All rights reserved"
  }
};

function label(lang, key) {
  return LABELS[lang]?.[key] || LABELS.ar[key] || key;
}

function jsonLd(value) {
  return `<script type="application/ld+json">${JSON.stringify(value).replace(/</g, "\\u003c")}</script>`;
}

function alternateLinks(alternates = {}) {
  const links = [];
  for (const [lang, href] of Object.entries(alternates)) {
    if (!href) continue;
    links.push(`<link rel="alternate" hreflang="${esc(lang)}" href="${esc(href)}">`);
  }
  const fallback = alternates["x-default"] || alternates.ar || alternates.en;
  if (fallback) {
    links.push(`<link rel="alternate" hreflang="x-default" href="${esc(fallback)}">`);
  }
  return links.join("\n    ");
}

export function renderDocument(app, {
  lang = "ar", title = "", description = "", canonical = "",
  alternates = {}, image = "", type = "website", structured = [],
  bodyClass = "", body = "", noIndex = false
}) {
  const siteName = app.t(app.site.name, lang);
  const fullTitle = title ? `${title} — ${siteName}` : `${siteName} — ${app.t(app.site.tagline, lang)}`;
  const ogImage = image || app.urls.absolute("assets/og-image.png");
  const searchAr = app.urls.href("data/search-ar.json");
  const searchEn = app.urls.href("data/search-en.json");
  const assetVersion = app.builtAt ? new Date(app.builtAt).getTime() : "";
  const consent = app.adsEnabled
    ? `<div class="consent" id="consent" hidden role="dialog" aria-modal="false" aria-labelledby="consent-title">
        <div class="consent-inner">
          <div>
            <strong id="consent-title">${label(lang, "consentTitle")}</strong>
            <p>${label(lang, "consentText")}</p>
          </div>
          <div class="consent-actions">
            <button class="btn btn-gold" type="button" data-consent="accept">${label(lang, "accept")}</button>
            <button class="btn btn-ghost" type="button" data-consent="reject">${label(lang, "reject")}</button>
            <a class="btn btn-link" href="${app.staticHref("privacy", lang)}">${label(lang, "settings")}</a>
          </div>
        </div>
      </div>`
    : "";

  return `<!doctype html>
<html lang="${lang}" dir="${DIR[lang]}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#071a16">
  <title>${esc(fullTitle)}</title>
  <meta name="description" content="${esc(description || app.t(app.site.description, lang))}">
  ${noIndex ? '<meta name="robots" content="noindex,follow">' : '<meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large">' }
  <link rel="canonical" href="${esc(canonical)}">
  ${alternateLinks(alternates)}
  <meta property="og:type" content="${esc(type)}">
  <meta property="og:site_name" content="${esc(siteName)}">
  <meta property="og:title" content="${esc(fullTitle)}">
  <meta property="og:description" content="${esc(description || app.t(app.site.description, lang))}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:image" content="${esc(ogImage)}">
  <meta property="og:locale" content="${lang === "ar" ? "ar_AR" : "en_US"}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(fullTitle)}">
  <meta name="twitter:description" content="${esc(description || app.t(app.site.description, lang))}">
  <meta name="twitter:image" content="${esc(ogImage)}">
  ${app.site.googleSiteVerification ? `<meta name="google-site-verification" content="${esc(app.site.googleSiteVerification)}">` : ""}
  <link rel="icon" type="image/svg+xml" href="${app.urls.href("assets/favicon.svg")}">
  <link rel="apple-touch-icon" href="${app.urls.href("assets/icon-192.png")}">
  <link rel="manifest" href="${app.urls.href("manifest.webmanifest")}">
  <link rel="alternate" type="application/rss+xml" title="${esc(siteName)} — العربية" href="${app.urls.href("rss-ar.xml")}">
  <link rel="alternate" type="application/rss+xml" title="${esc(siteName)} — English" href="${app.urls.href("rss-en.xml")}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Amiri:wght@400;700&display=swap" rel="stylesheet">
  <script>(function(){try{var t=localStorage.getItem("noor-theme");if(t!=="dark"&&t!=="light"){t=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.dataset.theme=t;}catch(e){}})();</script>
  <link rel="stylesheet" href="${app.urls.href("assets/styles.css")}?v=${assetVersion}">
  ${structured.map(jsonLd).join("\n  ")}
  <script defer src="${app.urls.href("assets/app.js")}?v=${assetVersion}" data-base="${esc(app.urls.href(""))}" data-ads="${app.adsEnabled ? "1" : "0"}" data-search-ar="${esc(searchAr)}" data-search-en="${esc(searchEn)}" data-lang="${lang}"></script>
</head>
<body class="${esc(bodyClass)}" data-lang="${lang}">
  <a class="skip-link" href="#main">${label(lang, "skip")}</a>
  ${renderHeader(app, lang, alternates)}
  ${renderTicker(app, lang)}
  ${body}
  ${renderFooter(app, lang)}
  ${renderSearchOverlay(app, lang)}
  ${consent}
</body>
</html>`;
}

function renderHeader(app, lang, alternates = {}) {
  const siteName = app.t(app.site.name, lang);
  const categories = app.navCategories(lang, 4);
  const altLang = lang === "ar" ? "en" : "ar";
  const altHref = alternates[altLang] || app.homeHref(altLang);
  const social = app.site.social || {};
  return `<header class="site-header" id="site-header">
  <div class="header-main shell">
    <a class="brand" href="${app.homeHref(lang)}">
      ${logoMark()}
      <span class="brand-text">
        <strong>${esc(siteName)}</strong>
        <small>${esc(app.t(app.site.tagline, lang))}</small>
      </span>
    </a>
    <nav class="nav" aria-label="${label(lang, "categories")}">
      <a class="nav-link" href="${app.staticHref("about", lang)}">${lang === "ar" ? "من نحن" : "About"}</a>
      ${categories.map((category) => `<a class="nav-link" href="${app.categoryHref(category.id, lang)}">${esc(app.t(category.names, lang))}</a>`).join("\n      ")}
      <a class="nav-link" href="${app.staticHref("sources", lang)}">${label(lang, "sources")}</a>
    </nav>
    <div class="header-actions">
      <button class="icon-btn" type="button" data-search-open aria-label="${label(lang, "search")}">${icon("search")}</button>
      <button class="icon-btn" type="button" data-theme-toggle aria-label="${label(lang, "theme")}">${icon("moon", "theme-moon")}${icon("sun", "theme-sun")}</button>
      <a class="lang-btn" href="${esc(altHref)}" hreflang="${altLang}" lang="${altLang}">${label(lang, "language")}</a>
      <button class="icon-btn menu-btn" type="button" data-menu-toggle aria-expanded="false" aria-label="${label(lang, "menu")}">${icon("menu")}</button>
    </div>
  </div>
  <nav class="mobile-nav" id="mobile-nav" hidden aria-label="${label(lang, "categories")}">
    <a href="${app.homeHref(lang)}">${label(lang, "home")}</a>
    ${categories.map((category) => `<a href="${app.categoryHref(category.id, lang)}">${esc(app.t(category.names, lang))}</a>`).join("\n    ")}
    <a href="${app.staticHref("about", lang)}">${lang === "ar" ? "من نحن" : "About"}</a>
    <a href="${app.staticHref("methodology", lang)}">${lang === "ar" ? "المنهجية" : "Methodology"}</a>
    <a href="${app.staticHref("sources", lang)}">${label(lang, "sources")}</a>
    <a href="${app.staticHref("search", lang)}">${label(lang, "search")}</a>
    <a href="${esc(altHref)}" hreflang="${altLang}">${label(lang, "language")}</a>
  </nav>
  ${Object.entries(social).filter(([, url]) => url).length ? `<div class="social-strip shell">${Object.entries(social).filter(([, url]) => url).map(([name, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(name)}">${icon(name === "x" ? "x" : name)}</a>`).join("")}</div>` : ""}
</header>`;
}

function renderTicker(app, lang) {
  const items = (app.byLang[lang] || []).slice(0, 10);
  if (!items.length) return "";
  const links = items.map((article) => `<a href="${app.articleHref(article)}">${esc(article.title)} <span>·</span> ${esc(app.sourceName(article, lang))}</a>`).join("");
  return `<div class="ticker" aria-label="${lang === "ar" ? "شريط الأخبار" : "News ticker"}">
  <div class="ticker-inner shell">
    <span class="ticker-label">${lang === "ar" ? "عاجل" : "LATEST"}</span>
    <div class="ticker-track">
      <div class="ticker-moves">${links}${links}</div>
    </div>
  </div>
</div>`;
}

function renderSearchOverlay(app, lang) {
  return `<div class="search-overlay" id="search-overlay" hidden>
  <div class="search-backdrop" data-search-close></div>
  <div class="search-dialog" role="dialog" aria-modal="true" aria-labelledby="search-dialog-title">
    <div class="search-top">
      <h2 id="search-dialog-title">${label(lang, "searchTitle")}</h2>
      <button class="icon-btn" type="button" data-search-close aria-label="${label(lang, "close")}">${icon("close")}</button>
    </div>
    <form class="search-form" data-search-form>
      <label class="sr-only" for="overlay-search">${label(lang, "search")}</label>
      <span class="search-icon">${icon("search")}</span>
      <input id="overlay-search" type="search" name="q" autocomplete="off" placeholder="${label(lang, "searchHint")}" required>
      <button class="btn btn-gold" type="submit">${label(lang, "searchAction")}</button>
    </form>
    <div class="search-status" data-search-status></div>
    <div class="search-results" data-search-results></div>
    <p class="search-foot">${lang === "ar" ? "اضغط Esc للإغلاق" : "Press Esc to close"}</p>
  </div>
</div>`;
}

function renderFooter(app, lang) {
  const siteName = app.t(app.site.name, lang);
  const pages = [
    ["about", lang === "ar" ? "من نحن" : "About"],
    ["methodology", lang === "ar" ? "المنهجية" : "Methodology"],
    ["sources", label(lang, "sources")],
    ["advertising", lang === "ar" ? "الإعلان" : "Advertising"],
    ["privacy", lang === "ar" ? "الخصوصية" : "Privacy"],
    ["terms", lang === "ar" ? "الشروط" : "Terms"],
    ["contact", lang === "ar" ? "اتصل بنا" : "Contact"]
  ];
  return `<footer class="site-footer">
  <div class="shell footer-grid">
    <div class="footer-brand">
      <a class="brand" href="${app.homeHref(lang)}">${logoMark()}<span class="brand-text"><strong>${esc(siteName)}</strong><small>${esc(app.t(app.site.tagline, lang))}</small></span></a>
      <p>${esc(app.t(app.site.description, lang))}</p>
    </div>
    <div class="footer-col">
      <p class="footer-heading">${lang === "ar" ? "روابط" : "Links"}</p>
      <a href="${app.homeHref(lang)}">${label(lang, "home")}</a>
      <a href="${app.staticHref("search", lang)}">${label(lang, "search")}</a>
      ${pages.map(([name, text]) => `<a href="${app.staticHref(name, lang)}">${esc(text)}</a>`).join("\n      ")}
    </div>
    <div class="footer-col">
      <p class="footer-heading">${lang === "ar" ? "الأقسام" : "Sections"}</p>
      ${app.topCategories(lang, 6).map((category) => `<a href="${app.categoryHref(category.id, lang)}">${esc(app.t(category.names, lang))}</a>`).join("\n      ")}
      <a href="${app.urls.href(lang === "ar" ? "rss-ar.xml" : "rss-en.xml")}">${icon("rss")} RSS</a>
    </div>
    <div class="footer-col">
      <p class="footer-heading">${lang === "ar" ? "تواصل" : "Get in touch"}</p>
      <a href="mailto:${esc(app.site.email)}">${icon("mail")} ${esc(app.site.email)}</a>
      ${Object.entries(app.site.social || {}).filter(([, url]) => url).map(([name, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${icon(name === "x" ? "x" : name)} ${esc(name)}</a>`).join("\n      ")}
      <p class="footer-note">${lang === "ar" ? "محتوى إخباري من مصادر رسمية، دون ادعاء ملكية." : "News from official sources, with no claim of ownership."}</p>
    </div>
  </div>
  <div class="shell footer-bottom">
    <span>© ${new Date().getUTCFullYear()} ${esc(siteName)}. ${label(lang, "copyright")}</span>
    <span>${lang === "ar" ? "آخر تحديث" : "Last build"} ${esc(formatDate(app.builtAt, lang))}</span>
  </div>
</footer>`;
}

function trustPanel(app, lang) {
  return `<aside class="panel trust-panel">
    <span class="panel-icon">${icon("shield")}</span>
    <h3>${label(lang, "trustTitle")}</h3>
    <p>${label(lang, "trustText")}</p>
    <a class="text-link" href="${app.staticHref("methodology", lang)}">${label(lang, "trustLink")} ${icon("arrow", "more-arrow")}</a>
  </aside>`;
}

function sourcesPanel(app, lang) {
  const healthy = app.health.filter((entry) => entry.status === "ok");
  const featured = healthy.slice(0, 5);
  return `<aside class="panel sources-panel">
    <div class="panel-heading">
      <h3>${label(lang, "sourceList")}</h3>
      <a class="text-link" href="${app.staticHref("sources", lang)}">${label(lang, "viewSources")}</a>
    </div>
    <ul class="source-list">
      ${featured.map((entry) => `<li>
        <span class="status-dot ok"></span>
        <a href="${esc(entry.homepage)}" target="_blank" rel="noopener noreferrer">${esc(app.t(entry.name, lang))}</a>
        <span class="source-lang">${entry.lang.toUpperCase()}</span>
      </li>`).join("\n      ")}
    </ul>
    <p class="panel-foot">${esc(String(healthy.length))} / ${esc(String(app.health.length))} ${lang === "ar" ? "مصدر يعمل الآن" : "sources currently healthy"}</p>
  </aside>`;
}

function sidebar(app, lang) {
  return `<aside class="blog-sidebar" aria-label="${lang === "ar" ? "معلومات إضافية" : "Additional information"}">
    ${trustPanel(app, lang)}
    ${adSlot(app, "sidebar", lang)}
    ${sponsorBox(app, lang)}
    ${sourcesPanel(app, lang)}
    ${affiliateBox(app, lang)}
  </aside>`;
}

function breadcrumb(app, lang, items) {
  const all = [{ label: label(lang, "breadcrumbHome"), href: app.homeHref(lang) }, ...items];
  return `<nav class="breadcrumb shell" aria-label="Breadcrumb">${all.map((item, index) => {
    const last = index === all.length - 1;
    return `${index ? '<span class="crumb-sep">/</span>' : ""}${last ? `<span aria-current="page">${esc(item.label)}</span>` : `<a href="${esc(item.href)}">${esc(item.label)}</a>`}`;
  }).join("")}</nav>`;
}

function relatedSection(app, article, lang) {
  const pool = (app.byLang[lang] || []).filter((item) => item.id !== article.id);
  const sameCategory = pool.filter((item) => item.category === article.category);
  const related = [...sameCategory, ...pool].filter((item, index, list) => list.findIndex((x) => x.id === item.id) === index).slice(0, 4);
  if (!related.length) return "";
  return `<section class="related-section">
    ${sectionHead(lang, { eyebrow: lang === "ar" ? "واصل القراءة" : "Keep reading", title: label(lang, "related") })}
    <div class="cards related-grid">${related.map((item) => articleCard(app, item)).join("")}</div>
  </section>`;
}

function organizationLd(app, lang) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": app.t(app.site.name, lang),
    "url": app.urls.absolute(""),
    "description": app.t(app.site.description, lang),
    "email": app.site.email
  };
}

function webSiteLd(app) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": app.t(app.site.name, "ar"),
    "alternateName": app.t(app.site.name, "en"),
    "url": app.urls.absolute(""),
    "potentialAction": {
      "@type": "SearchAction",
      "target": `${app.urls.absolute("search/")}?q={search_term_string}`,
      "query-input": "required name=search_term_string"
    }
  };
}

export function renderHome(app, lang) {
  const all = app.byLang[lang] || [];
  if (!all.length) return renderEmpty(app, lang, "home");

  const featured = pickFeatured(app, lang, 3);
  const featuredIds = new Set(featured.map((article) => article.id));
  const latestPool = all.filter((article) => !featuredIds.has(article.id));
  const archivePages = Math.min(
    app.site.limits.maxPages,
    Math.ceil(all.length / app.site.limits.archivePageSize)
  );
  const hasMorePages = archivePages > 1;
  // The home page is the first archive page. Keep the number of visible
  // stories aligned with archivePageSize so page 2 starts exactly where the
  // home page ends. If a language has too few stories for page 2, show every
  // remaining story instead of linking to a page that does not exist.
  const latestCount = hasMorePages
    ? Math.max(app.site.limits.homePageSize, app.site.limits.archivePageSize - featured.length)
    : latestPool.length;
  const latest = latestPool.slice(0, latestCount);
  const moreHref = hasMorePages ? app.pageHref(lang, 2) : "";
  const topCats = app.topCategories(lang, 3);
  const first = featured[0];
  const rest = featured.slice(1, 3);

  const hero = `<section class="hero shell" aria-labelledby="hero-title">
    <div class="hero-main">
      ${mediaBlock(app, first, { eager: true })}
      <div class="hero-content">
        <span class="eyebrow">${label(lang, "featured")}</span>
        <h1 id="hero-title"><a href="${app.articleHref(first)}">${esc(first.title)}</a></h1>
        ${first.summary ? `<p class="hero-summary">${esc(first.summary)}</p>` : ""}
        ${metaRow(app, first)}
        <a class="read-link" href="${app.articleHref(first)}">${label(lang, "read")} ${icon("arrow", "more-arrow")}</a>
      </div>
    </div>
    <div class="hero-side">
      ${rest.map((article) => `<article class="hero-mini" data-reveal>
        ${mediaBlock(app, article)}
        <div class="hero-mini-body">
          <span class="mini-cat">${esc(app.categoryName(article.category, lang))}</span>
          <h2><a href="${app.articleHref(article)}">${esc(article.title)}</a></h2>
          ${metaRow(app, article)}
        </div>
      </article>`).join("\n      ")}
      <div class="hero-trust">${icon("shield")}<div><strong>${label(lang, "trustTitle")}</strong><span>${lang === "ar" ? "المصدر مذكور في كل خبر" : "Every story names its source"}</span></div></div>
    </div>
  </section>`;

  const latestSection = `<section class="latest-section shell" aria-labelledby="latest-title">
    ${sectionHead(lang, { eyebrow: lang === "ar" ? "تحديث مستمر" : "Updated continuously", title: label(lang, "latest"), href: moreHref, more: lang === "ar" ? "المزيد من الأخبار" : "More news", id: "latest-title" })}
    <div class="content-grid">
      <div class="cards news-grid">
        ${latest.map((article, index) => articleCard(app, article, { eager: index < 3 })).join("\n        ")}
      </div>
      ${sidebar(app, lang)}
    </div>
  </section>`;

  const categorySections = topCats.map((category) => {
    const items = all.filter((article) => article.category === category.id).slice(0, 4);
    if (!items.length) return "";
    return `<section class="category-block shell" data-reveal>
      ${sectionHead(lang, { eyebrow: label(lang, "categories"), title: app.t(category.names, lang), href: app.categoryHref(category.id, lang), more: lang === "ar" ? "المزيد في هذا القسم" : `More in ${app.t(category.names, lang)}` })}
      <div class="cards category-grid">${items.map((article) => articleCard(app, article)).join("")}</div>
    </section>`;
  }).join("\n  ");

  const sourceStrip = `<section class="source-strip shell">
    <div class="strip-head"><span class="eyebrow">${label(lang, "fromSources")}</span><a class="text-link" href="${app.staticHref("sources", lang)}">${label(lang, "viewSources")} ${icon("arrow", "more-arrow")}</a></div>
    <div class="strip-logos">${app.sources.map((source) => `<a href="${esc(source.homepage)}" target="_blank" rel="noopener noreferrer" title="${esc(app.t(source.name, lang))}">${esc(app.t(source.name, lang))}</a>`).join("")}</div>
  </section>`;

  const structured = [
    organizationLd(app, lang),
    webSiteLd(app),
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": label(lang, "latest"),
      "itemListElement": all.slice(0, 10).map((article, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "url": app.articleAbsolute(article),
        "name": article.title
      }))
    }
  ];

  return renderDocument(app, {
    lang,
    description: app.t(app.site.description, lang),
    canonical: app.urls.absolute(lang === "ar" ? "" : "en/"),
    alternates: { ar: app.urls.absolute(""), en: app.urls.absolute("en/") },
    structured,
    bodyClass: "page-home",
    body: `<main id="main">
      ${hero}
      ${adSlot(app, "home", lang)}
      ${latestSection}
      ${categorySections}
      ${sourceStrip}
    </main>`
  });
}

export function renderArticle(app, article, lang) {
  const source = app.sourceOf(article);
  const absolute = app.articleAbsolute(article);
  const category = app.categoryName(article.category, lang);
  const sourceName = app.sourceName(article, lang);
  const rawUrl = article.url;

  const structured = [
    organizationLd(app, lang),
    {
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": article.title,
      "description": article.summary,
      "datePublished": article.publishedAt,
      "dateModified": article.publishedAt,
      "inLanguage": article.lang,
      "isAccessibleForFree": true,
      "url": absolute,
      "mainEntityOfPage": { "@type": "WebPage", "@id": absolute },
      "image": article.image ? [article.image] : undefined,
      "articleSection": category,
      "isBasedOn": rawUrl,
      "author": { "@type": "Organization", "name": sourceName, "url": source?.homepage || app.urls.absolute("") },
      "publisher": { "@type": "Organization", "name": app.t(app.site.name, lang), "url": app.urls.absolute("") },
      "citation": rawUrl
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": label(lang, "breadcrumbHome"), "item": app.urls.absolute(lang === "en" ? "en/" : "") },
        { "@type": "ListItem", "position": 2, "name": category, "item": app.urls.absolute(`${lang === "en" ? "en/" : ""}category/${article.category}/`) },
        { "@type": "ListItem", "position": 3, "name": article.title, "item": absolute }
      ]
    }
  ];

  const body = `<main id="main">
    ${breadcrumb(app, lang, [
      { label: category, href: app.categoryHref(article.category, lang) },
      { label: article.title, href: app.articleHref(article) }
    ])}
    <div class="article-layout shell">
      <article class="article-main" itemscope itemtype="https://schema.org/Article">
        <header class="article-header">
          <span class="eyebrow">${esc(category)}</span>
          <h1 itemprop="headline">${esc(article.title)}</h1>
          <div class="article-meta">
            ${sourceBadge(app, article)}
            <span>${label(lang, "published")} <time datetime="${esc(article.publishedAt)}">${esc(formatDate(article.publishedAt, lang))}</time></span>
            <span>${article.readingMinutes} ${lang === "ar" ? "دقائق قراءة" : "min read"}</span>
          </div>
        </header>
        ${article.image ? `<figure class="article-cover"><img src="${esc(article.image)}" alt="${esc(article.title)}" loading="eager" decoding="async" referrerpolicy="no-referrer"><figcaption>${esc(sourceName)}</figcaption></figure>` : ""}
        <div class="article-lead" itemprop="description">
          <p>${esc(article.summary || article.title)}</p>
          <p class="attribution-note">${icon("shield")} ${label(lang, "originalNote")}</p>
        </div>
        <a class="source-cta" href="${esc(rawUrl)}" target="_blank" rel="noopener noreferrer">
          <span class="source-cta-label">${label(lang, "original")}</span>
          <strong>${esc(sourceName)}</strong>
          <span class="source-cta-arrow">${icon("external")}</span>
        </a>
        ${shareButtons(app, article, absolute)}
        <div class="article-source-info">
          <span class="eyebrow">${label(lang, "source")}</span>
          <h2>${esc(sourceName)}</h2>
          <p>${esc(app.t(source?.trust || {}, lang))}</p>
          <div class="source-info-actions">
            <a class="btn btn-ghost" href="${esc(source?.homepage || rawUrl)}" target="_blank" rel="noopener noreferrer">${label(lang, "sourcePage")} ${icon("external")}</a>
            <a class="btn btn-link" href="${app.staticHref("methodology", lang)}">${label(lang, "trustLink")}</a>
          </div>
        </div>
        ${adSlot(app, "article", lang)}
        ${relatedSection(app, article, lang)}
      </article>
      ${sidebar(app, lang)}
    </div>
  </main>`;

  return renderDocument(app, {
    lang,
    title: article.title,
    description: article.summary || article.title,
    canonical: absolute,
    image: article.image,
    type: "article",
    structured,
    bodyClass: "page-article",
    body
  });
}

export function renderEmpty(app, lang, kind = "page") {
  const title = lang === "ar" ? "لا توجد أخبار بعد" : "No stories yet";
  const text = lang === "ar"
    ? "لم يتوفر محتوى مطابق في آخر تحديث. عد قريبًا أو تصفح المصادر المعتمدة."
    : "No matching content was available in the latest build. Check back soon or browse the approved sources.";
  return renderDocument(app, {
    lang,
    title,
    description: text,
    canonical: app.urls.absolute(lang === "ar" ? "" : "en/"),
    alternates: { ar: app.urls.absolute(""), en: app.urls.absolute("en/") },
    bodyClass: `page-${kind} page-empty`,
    body: `<main id="main" class="shell empty-state"><span class="empty-icon">✦</span><h1>${title}</h1><p>${text}</p><a class="btn btn-gold" href="${app.staticHref("sources", lang)}">${label(lang, "viewSources")}</a></main>`
  });
}

function categoryPagePath(id, lang, page) {
  const prefix = lang === "en" ? "en/" : "";
  if (page <= 1) return `${prefix}category/${id}/`;
  return `${prefix}category/${id}/page/${page}/`;
}

function categoryPageHref(app, id, lang, page) {
  return app.urls.href(categoryPagePath(id, lang, page));
}

export function renderArchive(app, lang, page, pageData) {
  const title = label(lang, "allNews");
  const description = lang === "ar"
    ? "كل الأخبار والمقالات المنشورة على نور نيوز، مرتبة من الأحدث إلى الأقدم."
    : "Every news story and article published on Noor News, newest first.";
  const archivePath = (otherLang, page) => {
    const prefix = otherLang === "en" ? "en/" : "";
    return page <= 1 ? `${prefix}page/1/` : `${prefix}page/${page}/`;
  };
  const canonical = app.urls.absolute(archivePath(lang, pageData.page));
  const alternates = { [lang]: canonical };
  for (const otherLang of ["ar", "en"]) {
    if (otherLang === lang) continue;
    const otherTotal = Math.min(
      app.site.limits.maxPages,
      Math.ceil(app.byLang[otherLang].length / app.site.limits.archivePageSize)
    );
    if (pageData.page <= otherTotal) {
      alternates[otherLang] = app.urls.absolute(archivePath(otherLang, pageData.page));
    }
  }

  const body = `<main id="main">
    ${breadcrumb(app, lang, [{ label: label(lang, "latest"), href: app.pageHref(lang, 1) }, { label: `${label(lang, "page")} ${pageData.page}`, href: canonical }])}
    <div class="archive-layout shell">
      <div class="archive-main">
        <header class="page-header">
          <span class="eyebrow">${label(lang, "latest")}</span>
          <h1>${title}</h1>
          <p>${description}</p>
          <span class="result-count">${pageData.start + 1}–${pageData.end} / ${app.byLang[lang].length}</span>
        </header>
        ${adSlot(app, "home", lang)}
        <div class="cards archive-grid">${pageData.items.map((article) => articleCard(app, article)).join("")}</div>
        ${pagination({ current: pageData.page, total: pageData.totalPages, makeHref: (p) => app.pageHref(lang, p), lang })}
      </div>
      ${sidebar(app, lang)}
    </div>
  </main>`;

  return renderDocument(app, {
    lang, title, description, canonical,
    alternates,
    bodyClass: "page-archive",
    structured: [organizationLd(app, lang)],
    body
  });
}

export function renderCategory(app, lang, category, pageData) {
  const name = app.t(category.names, lang);
  const description = lang === "ar"
    ? `أحدث أخبار ومقالات قسم ${name} من مصادر رسمية موثوقة، مع ذكر المصدر والرابط الأصلي.`
    : `The latest ${name} news and articles from official, trusted sources, with attribution and original links.`;
  const canonical = app.urls.absolute(categoryPagePath(category.id, lang, pageData.page));
  const alternates = { [lang]: canonical };
  for (const otherLang of ["ar", "en"]) {
    if (otherLang === lang) continue;
    const otherItems = app.byLang[otherLang].filter((article) => article.category === category.id);
    if (!otherItems.length) continue;
    const otherTotal = Math.min(
      app.site.limits.maxPages,
      Math.ceil(otherItems.length / app.site.limits.archivePageSize)
    );
    if (pageData.page <= otherTotal) {
      alternates[otherLang] = app.urls.absolute(categoryPagePath(category.id, otherLang, pageData.page));
    }
  }

  const body = `<main id="main">
    ${breadcrumb(app, lang, [{ label: label(lang, "categories"), href: app.homeHref(lang) }, { label: name, href: app.categoryHref(category.id, lang) }])}
    <div class="archive-layout shell">
      <div class="archive-main">
        <header class="page-header category-header">
          <span class="eyebrow">${label(lang, "categories")}</span>
          <h1>${esc(name)}</h1>
          <p>${esc(description)}</p>
          <span class="result-count">${pageData.items.length} ${label(lang, "items")}</span>
        </header>
        ${adSlot(app, "home", lang)}
        <div class="cards archive-grid">${pageData.items.map((article) => articleCard(app, article)).join("")}</div>
        ${pagination({ current: pageData.page, total: pageData.totalPages, makeHref: (p) => categoryPageHref(app, category.id, lang, p), lang })}
      </div>
      ${sidebar(app, lang)}
    </div>
  </main>`;

  return renderDocument(app, {
    lang, title: name, description, canonical,
    alternates,
    bodyClass: "page-category",
    structured: [
      organizationLd(app, lang),
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "name": name,
        "description": description,
        "url": canonical,
        "isPartOf": { "@type": "WebSite", "name": app.t(app.site.name, lang), "url": app.urls.absolute("") }
      }
    ],
    body
  });
}

export function renderSources(app, lang) {
  const title = label(lang, "sources");
  const description = lang === "ar"
    ? "قائمة المصادر المعتمدة في نور نيوز، مع حالة الخلاصة وآخر فحص ورابط الموقع الرسمي."
    : "The approved sources behind Noor News, with feed health, last check and official site links.";
  const okCount = app.health.filter((entry) => entry.status === "ok").length;
  const rows = app.health.map((entry) => {
    const source = app.sourceById.get(entry.id);
    const isOk = entry.status === "ok";
    return `<tr>
      <td data-label="${label(lang, "source")}">
        <strong>${esc(app.t(entry.name, lang))}</strong>
        <span class="table-sub">${esc(app.t(source?.trust || {}, lang))}</span>
      </td>
      <td data-label="${lang === "ar" ? "النوع" : "Type"}">${entry.type === "article" ? label(lang, "articles") : label(lang, "latest")}</td>
      <td data-label="${lang === "ar" ? "اللغة" : "Language"}">${entry.lang.toUpperCase()}</td>
      <td data-label="${label(lang, "status")}"><span class="health-pill ${isOk ? "ok" : "error"}"><span class="status-dot ${isOk ? "ok" : "error"}"></span>${isOk ? label(lang, "healthOk") : label(lang, "healthError")}</span></td>
      <td data-label="${label(lang, "lastCheck")}"><time datetime="${esc(entry.checkedAt)}">${esc(formatDate(entry.checkedAt, lang))}</time></td>
      <td data-label="${lang === "ar" ? "روابط" : "Links"}">
        <a class="table-link" href="${esc(entry.homepage)}" target="_blank" rel="noopener noreferrer">${label(lang, "officialSite")} ${icon("external")}</a>
        <a class="table-link" href="${esc(entry.feed)}" target="_blank" rel="noopener noreferrer">${label(lang, "feed")} ${icon("rss")}</a>
      </td>
    </tr>`;
  }).join("");

  const body = `<main id="main">
    ${breadcrumb(app, lang, [{ label: title, href: app.staticHref("sources", lang) }])}
    <div class="static-layout shell">
      <header class="page-header">
        <span class="eyebrow">${lang === "ar" ? "الشفافية" : "Transparency"}</span>
        <h1>${lang === "ar" ? "المصادر المعتمدة" : "Approved sources"}</h1>
        <p>${description}</p>
        <div class="health-summary">
          <span class="health-big">${okCount}</span>
          <span>${lang === "ar" ? `من أصل ${app.health.length} مصدرًا يعمل في آخر فحص` : `of ${app.health.length} sources healthy at last check`}</span>
        </div>
      </header>
      <div class="callout">
        <strong>${lang === "ar" ? "كيف تقرأ هذه الصفحة؟" : "How to read this page"}</strong>
        <p>${lang === "ar"
          ? "الحالة تعني أن الخلاصة الرسمية استجابت واجتازت فحص النطاق والعنوان في آخر دورة بناء. تعطل مصدر مؤقتًا لا يعني سحب الثقة منه، بل يعني أنه لن يظهر في تلك الدورة. لا يمكن لأي مصدر غير مدرج هنا أن يظهر على الموقع."
          : "Healthy means the official feed responded and passed the domain and title checks in the latest build. A temporary failure does not revoke trust; it simply means the source is skipped for that run. No source outside this list can appear on the site."}</p>
      </div>
      <div class="table-wrap">
        <table class="sources-table">
          <thead><tr>
            <th>${label(lang, "source")}</th>
            <th>${lang === "ar" ? "النوع" : "Type"}</th>
            <th>${lang === "ar" ? "اللغة" : "Language"}</th>
            <th>${label(lang, "status")}</th>
            <th>${label(lang, "lastCheck")}</th>
            <th>${lang === "ar" ? "روابط" : "Links"}</th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <div class="static-actions">
        <a class="btn btn-ghost" href="${app.staticHref("methodology", lang)}">${label(lang, "trustLink")} ${icon("arrow")}</a>
        <a class="btn btn-link" href="${app.urls.href("data/sources-health.json")}" target="_blank" rel="noopener">JSON</a>
      </div>
    </div>
  </main>`;

  return renderDocument(app, {
    lang, title, description,
    canonical: app.urls.absolute(lang === "ar" ? "sources/" : "en/sources/"),
    alternates: { ar: app.urls.absolute("sources/"), en: app.urls.absolute("en/sources/") },
    bodyClass: "page-sources",
    structured: [organizationLd(app, lang)],
    body
  });
}

export function renderSearchPage(app, lang) {
  const title = label(lang, "searchTitle");
  const description = lang === "ar"
    ? "ابحث في عناوين الأخبار والمصادر والأقسام على نور نيوز."
    : "Search headlines, sources and sections across Noor News.";
  const body = `<main id="main">
    ${breadcrumb(app, lang, [{ label: label(lang, "search"), href: app.staticHref("search", lang) }])}
    <div class="static-layout shell">
      <header class="page-header">
        <span class="eyebrow">${label(lang, "search")}</span>
        <h1>${title}</h1>
        <p>${label(lang, "searchHint")}</p>
      </header>
      <form class="search-form page-search-form" data-search-page-form role="search">
        <label class="sr-only" for="page-search">${label(lang, "search")}</label>
        <span class="search-icon">${icon("search")}</span>
        <input id="page-search" type="search" name="q" autocomplete="off" placeholder="${label(lang, "searchHint")}" required>
        <button class="btn btn-gold" type="submit">${label(lang, "searchAction")}</button>
      </form>
      <div class="search-status" data-search-status></div>
      <div class="search-results search-page-results" data-search-results data-search-inline></div>
      <noscript><p class="callout">${lang === "ar" ? "البحث يحتاج إلى JavaScript. يمكنك تصفح الأقسام من الصفحة الرئيسية." : "Search requires JavaScript. You can browse sections from the home page."}</p></noscript>
    </div>
  </main>`;
  return renderDocument(app, {
    lang, title, description,
    canonical: app.urls.absolute(lang === "ar" ? "search/" : "en/search/"),
    alternates: { ar: app.urls.absolute("search/"), en: app.urls.absolute("en/search/") },
    bodyClass: "page-search",
    noIndex: true,
    structured: [organizationLd(app, lang)],
    body
  });
}

export function renderStaticPage(app, page, lang) {
  const copy = staticPageCopy(app, page, lang);
  if (!copy) return renderNotFound(app, lang);
  const body = `<main id="main">
    ${breadcrumb(app, lang, [{ label: copy.title, href: app.staticHref(page, lang) }])}
    <div class="static-layout shell">
      <header class="page-header">
        <span class="eyebrow">${esc(copy.eyebrow)}</span>
        <h1>${esc(copy.title)}</h1>
        <p class="lead">${esc(copy.lead)}</p>
      </header>
      <div class="prose">${copy.body}</div>
      <div class="static-actions">
        <a class="btn btn-ghost" href="${app.staticHref("sources", lang)}">${label(lang, "viewSources")} ${icon("arrow")}</a>
        <a class="btn btn-link" href="${app.homeHref(lang)}">${label(lang, "home")}</a>
      </div>
    </div>
  </main>`;
  return renderDocument(app, {
    lang,
    title: copy.title,
    description: copy.description,
    canonical: app.urls.absolute(lang === "ar" ? `${page}/` : `en/${page}/`),
    alternates: { ar: app.urls.absolute(`${page}/`), en: app.urls.absolute(`en/${page}/`) },
    bodyClass: `page-static page-${page}`,
    structured: [organizationLd(app, lang)],
    body
  });
}

export function renderNotFound(app, lang = "ar") {
  const title = lang === "ar" ? "الصفحة غير موجودة" : "Page not found";
  const text = lang === "ar"
    ? "الرابط الذي طلبته غير متاح. ربما تغيّر العنوان أو حُذف الخبر من المصدر."
    : "The page you requested is unavailable. The address may have changed, or the source may have removed the story.";
  return renderDocument(app, {
    lang, title, description: text,
    canonical: app.urls.absolute("404.html"),
    noIndex: true,
    bodyClass: "page-notfound",
    body: `<main id="main" class="shell empty-state"><span class="empty-icon">404</span><h1>${title}</h1><p>${text}</p><div class="empty-actions"><a class="btn btn-gold" href="${app.homeHref(lang)}">${label(lang, "home")}</a><a class="btn btn-ghost" href="${app.staticHref("search", lang)}">${label(lang, "search")}</a></div></main>`
  });
}

