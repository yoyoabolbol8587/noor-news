import { sortByDateDesc } from "./text.mjs";

export function createApp({ site, sources, content, monetization, articles, health, builtAt, urls }) {
  const categories = [...content.categories, content.defaultCategory];
  const categoryById = new Map(categories.map((category) => [category.id, category]));
  const sourceById = new Map(sources.map((source) => [source.id, source]));
  const healthById = new Map(health.map((entry) => [entry.id, entry]));

  const byLang = { ar: [], en: [] };
  for (const article of sortByDateDesc(articles)) {
    if (byLang[article.lang]) byLang[article.lang].push(article);
  }

  const adsClient = String(monetization.adsense?.client || "");
  const adsEnabled = Boolean(
    monetization.adsense?.enabled &&
    /^ca-pub-\d{8,}$/.test(adsClient)
  );

  const app = {
    site,
    sources,
    content,
    monetization,
    articles,
    health,
    builtAt,
    urls,
    categories,
    categoryById,
    sourceById,
    healthById,
    byLang,
    adsEnabled,
    adsClient,
    t(value, lang = "ar") {
      if (value == null) return "";
      if (typeof value === "string") return value;
      return value[lang] ?? value.ar ?? value.en ?? "";
    },
    categoryName(id, lang = "ar") {
      const category = categoryById.get(id);
      return category ? app.t(category.names, lang) : app.t(content.defaultCategory.names, lang);
    },
    sourceName(article, lang = "ar") {
      const source = sourceById.get(article.sourceId);
      return source ? app.t(source.name, lang) : article.sourceId;
    },
    sourceOf(article) {
      return sourceById.get(article.sourceId) || null;
    },
    articleHref(article) {
      const prefix = article.lang === "en" ? "en/" : "";
      return urls.href(`${prefix}article/${article.slug}-${article.id}/`);
    },
    articleAbsolute(article) {
      const prefix = article.lang === "en" ? "en/" : "";
      return urls.absolute(`${prefix}article/${article.slug}-${article.id}/`);
    },
    categoryHref(id, lang = "ar") {
      const prefix = lang === "en" ? "en/" : "";
      return urls.href(`${prefix}category/${id}/`);
    },
    pageHref(lang = "ar", page = 1) {
      const prefix = lang === "en" ? "en/" : "";
      return page <= 1 ? urls.href(prefix) : urls.href(`${prefix}page/${page}/`);
    },
    staticHref(name, lang = "ar") {
      const prefix = lang === "en" ? "en/" : "";
      return urls.href(`${prefix}${name}/`);
    },
    homeHref(lang = "ar") {
      return lang === "en" ? urls.href("en/") : urls.href("");
    },
    categoryCounts(lang = "ar") {
      const counts = new Map();
      for (const article of byLang[lang] || []) {
        counts.set(article.category, (counts.get(article.category) || 0) + 1);
      }
      return counts;
    },
    topCategories(lang = "ar", limit = 6) {
      const counts = app.categoryCounts(lang);
      return categories
        .filter((category) => (counts.get(category.id) || 0) >= (content.minCategoryItems || 1))
        .sort((a, b) => (counts.get(b.id) || 0) - (counts.get(a.id) || 0))
        .slice(0, limit)
        .map((category) => ({ ...category, count: counts.get(category.id) || 0 }));
    },
    navCategories(lang = "ar", limit = 4) {
      return app.topCategories(lang, limit);
    },
    news(lang = "ar") {
      return (byLang[lang] || []).filter((article) => article.type === "news");
    },
    articlesOnly(lang = "ar") {
      return (byLang[lang] || []).filter((article) => article.type === "article");
    },
    adSlot(position) {
      if (!adsEnabled) return "";
      const slot = String(monetization.adsense?.slots?.[position] || "");
      return /^\d{6,}$/.test(slot) ? slot : "";
    }
  };

  return app;
}

export function pickFeatured(app, lang, count = 3) {
  const items = app.byLang[lang] || [];
  const withImage = items.filter((article) => article.image);
  const newsWithImage = withImage.filter((article) => article.type === "news");
  const chosen = [];
  const used = new Set();

  const add = (article) => {
    if (!article || used.has(article.id) || chosen.length >= count) return;
    used.add(article.id);
    chosen.push(article);
  };

  for (const article of newsWithImage) add(article);
  for (const article of withImage) add(article);
  for (const article of items) add(article);
  return chosen;
}

export function paginate(items, page, pageSize) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    page: safePage,
    totalPages,
    start,
    end: Math.min(items.length, start + pageSize)
  };
}
