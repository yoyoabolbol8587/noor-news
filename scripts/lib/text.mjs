import { createHash } from "node:crypto";

const AR_DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;

/** Normalise Arabic/Latin text for matching (not for display). */
export function normalizeText(input = "") {
  return String(input)
    .toLowerCase()
    .replace(AR_DIACRITICS, "")
    .replace(/\u0640/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

const AR_PREFIXES = [
  "وال", "فال", "بال", "كال", "ولل", "لل",
  "ال", "و", "ف", "ب", "ك", "ل"
];

/** Remove common Arabic conjunction/article prefixes from one token. */
export function stripArabicPrefix(token) {
  for (const prefix of AR_PREFIXES) {
    if (token.startsWith(prefix) && token.length - prefix.length >= 3) {
      return token.slice(prefix.length);
    }
  }
  return token;
}

/** A set containing each token and its prefix-stripped variant. */
export function tokenSet(text) {
  const set = new Set();
  for (const raw of normalizeText(text).split(/\s+/)) {
    if (!raw) continue;
    set.add(raw);
    const stripped = stripArabicPrefix(raw);
    if (stripped !== raw) set.add(stripped);
  }
  return set;
}

/** True when any configured word/phrase occurs in the text. */
export function hasAnyForm(text, forms = []) {
  if (!text || !forms.length) return false;
  const normalized = normalizeText(text);
  const padded = ` ${normalized} `;
  const tokens = tokenSet(text);
  for (const rawForm of forms) {
    const form = normalizeText(rawForm);
    if (!form) continue;
    if (form.includes(" ")) {
      if (padded.includes(` ${form} `)) return true;
    } else if (tokens.has(form)) {
      return true;
    }
  }
  return false;
}

export function hasBlockedKeyword(text, forms = []) {
  return hasAnyForm(text, forms);
}

export function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&": return "&amp;";
      case "<": return "&lt;";
      case ">": return "&gt;";
      case "\"": return "&quot;";
      case "'": return "&#39;";
      default: return char;
    }
  });
}

export function stripHtml(input = "") {
  return String(input)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(p|div|li|h[1-6]|blockquote)>/gi, " ")
    .replace(/<[^>]+>/g, " ");
}

const ENTITIES = {
  amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: " ",
  hellip: "…", mdash: "—", ndash: "–", rsquo: "’", lsquo: "‘",
  rdquo: "”", ldquo: "“", laquo: "«", raquo: "»", copy: "©",
  reg: "®", trade: "™", middot: "·", bull: "•", deg: "°",
  eacute: "é", egrave: "è", agrave: "à", ccedil: "ç", uuml: "ü",
  ouml: "ö", auml: "ä", szlig: "ß", ntilde: "ñ", aacute: "á",
  iacute: "í", oacute: "ó", uacute: "ú"
};

function safeCodePoint(code) {
  try {
    return String.fromCodePoint(code);
  } catch {
    return "";
  }
}

export function decodeEntities(input = "") {
  return String(input)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => safeCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => safeCodePoint(parseInt(dec, 10)))
    .replace(/&([a-zA-Z][a-zA-Z0-9]+);/g, (match, name) => {
      const value = ENTITIES[name];
      return value === undefined ? match : value;
    });
}

/** Decode, strip markup and collapse whitespace. */
export function cleanText(input = "") {
  return stripHtml(decodeEntities(input))
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function truncate(text = "", max = 320) {
  const value = String(text).trim();
  if (value.length <= max) return value;
  const cut = value.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  const safe = lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut;
  return `${safe.replace(/[،,.;:!?\-–—]+$/g, "")}…`;
}

export function readingMinutes(text = "") {
  const words = String(text).trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function slugify(title = "") {
  const value = String(title)
    .normalize("NFC")
    .replace(AR_DIACRITICS, "")
    .replace(/\u0640/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
  const short = value.slice(0, 54).replace(/-+$/g, "");
  return short || "story";
}

export function hashId(value = "") {
  return createHash("sha1").update(String(value)).digest("hex").slice(0, 10);
}

export function titleKey(title = "") {
  return normalizeText(title).replace(/\s+/g, " ").slice(0, 110);
}

export function isHttpUrl(value = "") {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

const TRACKING_PARAMS = /^(utm_|fbclid$|gclid$|dclid$|msclkid$|mc_|maca$|at_medium$|at_campaign$|at_custom|ref$|ref_src$|referrer$|source$|igshid$|s_cid$|cmpid$|campaign$|spm$|share$|sharer$)/i;

/** Normalise a URL for de-duplication and stable ids. */
export function canonicalizeUrl(raw = "") {
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    url.hash = "";
    for (const key of [...url.searchParams.keys()]) {
      if (TRACKING_PARAMS.test(key)) url.searchParams.delete(key);
    }
    url.hostname = url.hostname.replace(/^www\./i, "").toLowerCase();
    let out = url.toString();
    out = out.replace(/\?$/, "");
    return out;
  } catch {
    return "";
  }
}

export function hostAllowed(host = "", allowed = []) {
  const clean = String(host).toLowerCase().replace(/^www\./, "");
  if (!clean) return false;
  return allowed.some((entry) => {
    const allowedHost = String(entry).toLowerCase().replace(/^www\./, "");
    return clean === allowedHost || clean.endsWith(`.${allowedHost}`);
  });
}

export function hostOf(value = "") {
  try {
    return new URL(value).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function parseDate(value = "") {
  if (!value) return null;
  const date = new Date(String(value).trim());
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

export function toIso(date) {
  return date instanceof Date ? date.toISOString() : new Date(date).toISOString();
}

export function formatDate(date, lang = "ar") {
  const value = date instanceof Date ? date : new Date(date);
  try {
    return new Intl.DateTimeFormat(lang === "ar" ? "ar" : "en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
      numberingSystem: "latn",
      timeZone: "UTC"
    }).format(value);
  } catch {
    return value.toISOString().slice(0, 16).replace("T", " ");
  }
}

function arabicPlural(count, one, two, few, many) {
  if (count === 1) return one;
  if (count === 2) return two;
  if (count >= 3 && count <= 10) return `${count} ${few}`;
  return `${count} ${many}`;
}

export function relativeTime(date, lang = "ar", now = new Date()) {
  const value = date instanceof Date ? date : new Date(date);
  const diff = Math.max(0, now.getTime() - value.getTime());
  const minutes = Math.floor(diff / 60000);

  if (minutes < 1) return lang === "ar" ? "الآن" : "just now";
  if (minutes < 60) {
    if (lang === "ar") return `منذ ${arabicPlural(minutes, "دقيقة", "دقيقتين", "دقائق", "دقيقة")}`;
    return `${minutes} min ago`;
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    if (lang === "ar") return `منذ ${arabicPlural(hours, "ساعة", "ساعتين", "ساعات", "ساعة")}`;
    return `${hours} hr ago`;
  }
  const days = Math.floor(hours / 24);
  if (days < 7) {
    if (lang === "ar") return `منذ ${arabicPlural(days, "يوم", "يومين", "أيام", "يومًا")}`;
    return `${days} day${days === 1 ? "" : "s"} ago`;
  }
  const weeks = Math.floor(days / 7);
  if (weeks < 5) {
    if (lang === "ar") return `منذ ${arabicPlural(weeks, "أسبوع", "أسبوعين", "أسابيع", "أسبوعًا")}`;
    return `${weeks} week${weeks === 1 ? "" : "s"} ago`;
  }
  const months = Math.floor(days / 30);
  if (lang === "ar") return `منذ ${arabicPlural(months, "شهر", "شهرين", "أشهر", "شهرًا")}`;
  return `${months} month${months === 1 ? "" : "s"} ago`;
}

export function toUtcDateKey(date) {
  return new Date(date).toISOString().slice(0, 10);
}

export function uniqueBy(list, keyFn) {
  const seen = new Set();
  const out = [];
  for (const item of list) {
    const key = keyFn(item);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

export function sortByDateDesc(list, key = "publishedAt") {
  return [...list].sort((a, b) => new Date(b[key]).getTime() - new Date(a[key]).getTime());
}
