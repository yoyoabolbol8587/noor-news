import { escapeHtml as esc, relativeTime } from "./text.mjs";

const ICONS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.41M17.66 6.34l1.41-1.41"/>',
  moon: '<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5 8.5 8.5 0 1 0 20.5 14.5Z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m20 6-11 11-5-5"/>',
  shield: '<path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6z"/><path d="m9 12 2 2 4-4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M20 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  rss: '<path d="M5 5a14 14 0 0 1 14 14M5 11a8 8 0 0 1 8 8"/><circle cx="6" cy="18" r="1.5" fill="currentColor" stroke="none"/>',
  link: '<path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  x: '<path d="M4 4l16 16M20 4 4 20"/>',
  facebook: '<path d="M14 8h3V4h-3c-2.2 0-4 1.8-4 4v3H7v4h3v5h4v-5h3l1-4h-4V8.5c0-.3.2-.5.5-.5z"/>',
  telegram: '<path d="m21 4-3 16-6-4-3 3v-4l9-7-11 5-4-2z"/>',
  whatsapp: '<path d="M20 11.5a8 8 0 0 1-11.9 7L4 20l1.6-4A8 8 0 1 1 20 11.5Z"/><path d="M9 8.5c.5-.2 1 0 1.2.5l.7 1.5c.2.4 0 .8-.3 1l-.7.5c.6 1.4 1.7 2.5 3.1 3.1l.5-.7c.2-.3.6-.5 1-.3l1.5.7c.5.2.7.7.5 1.2-.4 1-1.5 1.6-2.6 1.4-3.2-.5-5.8-3.1-6.3-6.3C8 9.9 8.5 8.9 9 8.5Z"/>',
  youtube: '<rect x="3" y="6" width="18" height="12" rx="3"/><path d="m10 9 5 3-5 3z"/>'
};

export function icon(name, className = "") {
  const body = ICONS[name] || "";
  return `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

export function logoMark(className = "") {
  return `<svg class="brand-mark ${className}" viewBox="0 0 64 64" aria-hidden="true">
    <rect width="64" height="64" rx="16" fill="currentColor"/>
    <path d="M32 7.5 38 18l11-5-5 11 11 6-11 6 5 11-11-5-6 10.5L26 42.5 15 47.5l5-11-11-6 11-6-5-11 11 5z" fill="var(--gold)" opacity=".95"/>
    <circle cx="32" cy="32" r="8.5" fill="currentColor"/>
    <circle cx="32" cy="32" r="3.2" fill="var(--gold)"/>
  </svg>`;
}

export function sourceBadge(app, article, className = "") {
  const source = app.sourceOf(article);
  const name = app.sourceName(article, article.lang);
  const title = article.lang === "ar" ? "مصدر رسمي موثق" : "Verified official source";
  const link = source ? `<a href="${esc(source.homepage)}" target="_blank" rel="noopener noreferrer">${esc(name)}</a>` : esc(name);
  return `<span class="source ${className}" title="${esc(title)}">${icon("check", "source-check")}${link}</span>`;
}

export function mediaBlock(app, article, { eager = false, badge = "" } = {}) {
  const href = app.articleHref(article);
  const category = app.categoryName(article.category, article.lang);
  const image = article.image
    ? `<img src="${esc(article.image)}" alt="${esc(article.title)}" loading="${eager ? "eager" : "lazy"}" decoding="async" referrerpolicy="no-referrer">`
    : "";
  const accessibleTitle = image ? "" : `<span class="sr-only">${esc(article.title)}</span>`;
  return `<a class="card-media cat-${esc(article.category)} ${image ? "has-image" : "no-image"}" href="${href}">
    <span class="media-fallback" aria-hidden="true"><span class="fallback-glyph">✦</span><span class="fallback-label">${esc(category)}</span></span>
    ${image}
    ${accessibleTitle}
    ${badge ? `<span class="cat-pill">${esc(badge)}</span>` : ""}
  </a>`;
}

export function metaRow(app, article, { showReading = false } = {}) {
  const lang = article.lang;
  const relative = relativeTime(article.publishedAt, lang);
  const reading = showReading
    ? `<span class="meta-reading">${icon("clock")} ${article.readingMinutes} ${lang === "ar" ? "دقائق قراءة" : "min read"}</span>`
    : "";
  return `<div class="meta">
    ${sourceBadge(app, article)}
    <time datetime="${esc(article.publishedAt)}" data-ts="${Date.parse(article.publishedAt)}">${esc(relative)}</time>
    ${reading}
  </div>`;
}

export function articleCard(app, article, { className = "", eager = false } = {}) {
  const href = app.articleHref(article);
  const category = app.categoryName(article.category, article.lang);
  return `<article class="card ${className}" data-reveal>
    ${mediaBlock(app, article, { eager, badge: category })}
    <div class="card-body">
      <h3 class="card-title"><a href="${href}">${esc(article.title)}</a></h3>
      ${article.summary ? `<p class="card-summary">${esc(article.summary)}</p>` : ""}
      ${metaRow(app, article)}
    </div>
  </article>`;
}

export function miniCard(app, article) {
  const href = app.articleHref(article);
  const category = app.categoryName(article.category, article.lang);
  return `<article class="mini-card" data-reveal>
    ${mediaBlock(app, article, { badge: "" })}
    <div class="mini-body">
      <span class="mini-cat">${esc(category)}</span>
      <h3><a href="${href}">${esc(article.title)}</a></h3>
      ${metaRow(app, article)}
    </div>
  </article>`;
}

export function sectionHead(lang, { eyebrow = "", title, href = "", more = "", id = "" }) {
  const moreText = more || (lang === "ar" ? "المزيد" : "More");
  return `<div class="section-head">
    <div>
      ${eyebrow ? `<span class="eyebrow">${esc(eyebrow)}</span>` : ""}
      <h2${id ? ` id="${esc(id)}"` : ""}>${esc(title)}</h2>
    </div>
    ${href ? `<a class="more-link" href="${href}" aria-label="${esc(moreText)}: ${esc(title)}">${esc(moreText)} ${icon("arrow", "more-arrow")}</a>` : ""}
  </div>`;
}

export function pagination({ current, total, makeHref, lang }) {
  if (total <= 1) return "";
  const pages = new Set([1, total]);
  for (let page = current - 2; page <= current + 2; page += 1) {
    if (page >= 1 && page <= total) pages.add(page);
  }
  const ordered = [...pages].sort((a, b) => a - b);
  const parts = [];
  let previous = 0;
  for (const page of ordered) {
    if (previous && page - previous > 1) parts.push('<span class="page-gap">…</span>');
    parts.push(`<a class="page-link ${page === current ? "is-current" : ""}" href="${makeHref(page)}" ${page === current ? 'aria-current="page"' : ""}>${page}</a>`);
    previous = page;
  }
  const previousHref = makeHref(Math.max(1, current - 1));
  const nextHref = makeHref(Math.min(total, current + 1));
  return `<nav class="pagination" aria-label="${lang === "ar" ? "التنقل بين الصفحات" : "Pagination"}">
    <a class="page-prev ${current === 1 ? "is-disabled" : ""}" href="${previousHref}" ${current === 1 ? 'aria-disabled="true" tabindex="-1"' : ""}>${lang === "ar" ? "السابق" : "Previous"}</a>
    <div class="page-numbers">${parts.join("")}</div>
    <a class="page-next ${current === total ? "is-disabled" : ""}" href="${nextHref}" ${current === total ? 'aria-disabled="true" tabindex="-1"' : ""}>${lang === "ar" ? "التالي" : "Next"}</a>
  </nav>`;
}

export function adSlot(app, position, lang = "ar") {
  const slot = app.adSlot(position);
  if (!slot) return "";
  return `<div class="ad-slot" aria-label="${lang === "ar" ? "مساحة إعلانية" : "Advertisement"}">
    <span class="ad-label">${lang === "ar" ? "إعلان" : "AD"}</span>
    <ins class="adsbygoogle" style="display:block" data-ad-client="${esc(app.adsClient)}" data-ad-slot="${esc(slot)}" data-ad-format="auto" data-full-width-responsive="true"></ins>
  </div>`;
}

export function sponsorBox(app, lang = "ar") {
  const sponsor = app.monetization.sponsor;
  if (!sponsor?.enabled || !sponsor?.url) return "";
  return `<aside class="panel sponsor-panel">
    <span class="sponsor-label">${esc(app.t(sponsor.label, lang))}</span>
    <h3>${esc(app.t(sponsor.title, lang))}</h3>
    <p>${esc(app.t(sponsor.text, lang))}</p>
    <a class="btn btn-gold" href="${esc(sponsor.url)}" target="_blank" rel="sponsored noopener noreferrer">${lang === "ar" ? "تفاصيل الرعاية" : "Sponsorship details"}</a>
  </aside>`;
}

export function affiliateBox(app, lang = "ar") {
  const items = Array.isArray(app.monetization.affiliate) ? app.monetization.affiliate : [];
  const valid = items.filter((item) => item && /^https:\/\//i.test(String(item.url || "")));
  if (!valid.length) return "";
  return `<aside class="panel affiliate-panel">
    <span class="eyebrow">${lang === "ar" ? "محتوى برعاية" : "Sponsored picks"}</span>
    <h3>${lang === "ar" ? "مختارات نرشحها" : "Selected picks"}</h3>
    <ul class="affiliate-list">
      ${valid.slice(0, 3).map((item) => `<li>
        <a href="${esc(item.url)}" target="_blank" rel="sponsored nofollow noopener noreferrer">
          <strong>${esc(app.t(item.title, lang))}</strong>
          ${item.text ? `<span>${esc(app.t(item.text, lang))}</span>` : ""}
        </a>
      </li>`).join("")}
    </ul>
    <p class="fineprint">${lang === "ar" ? "روابط تسويق بالعمولة، وقد نحصل على عمولة دون تكلفة إضافية عليك." : "Affiliate links. We may earn a commission at no extra cost to you."}</p>
  </aside>`;
}

export function shareButtons(app, article, absoluteUrl) {
  const lang = article.lang;
  const title = article.title;
  const links = [
    { name: "x", label: lang === "ar" ? "شارك على X" : "Share on X", href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(absoluteUrl)}&text=${encodeURIComponent(title)}` },
    { name: "facebook", label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(absoluteUrl)}` },
    { name: "telegram", label: "Telegram", href: `https://t.me/share/url?url=${encodeURIComponent(absoluteUrl)}&text=${encodeURIComponent(title)}` },
    { name: "whatsapp", label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${title} ${absoluteUrl}`)}` }
  ];
  return `<div class="share" aria-label="${lang === "ar" ? "مشاركة الخبر" : "Share"}">
    <span class="share-label">${lang === "ar" ? "شارك الخبر:" : "Share:"}</span>
    ${links.map((link) => `<a class="share-btn" href="${link.href}" target="_blank" rel="noopener noreferrer" aria-label="${esc(link.label)}">${icon(link.name)}</a>`).join("")}
    <button class="share-btn" type="button" data-copy="${esc(absoluteUrl)}" aria-label="${lang === "ar" ? "نسخ الرابط" : "Copy link"}">${icon("link")}</button>
  </div>`;
}
