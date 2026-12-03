import { cleanText, decodeEntities } from "./text.mjs";

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function firstTag(block, names = []) {
  for (const name of names) {
    const re = new RegExp(`<${escapeRegExp(name)}(?:\\s[^>]*)?>([\\s\\S]*?)</${escapeRegExp(name)}>`, "i");
    const match = block.match(re);
    if (match) return match[1];
  }
  return "";
}

function allTags(block, name) {
  const re = new RegExp(`<${escapeRegExp(name)}(?:\\s[^>]*)?>([\\s\\S]*?)</${escapeRegExp(name)}>`, "gi");
  return [...block.matchAll(re)].map((match) => decodeEntities(match[1]).trim()).filter(Boolean);
}

function attr(attributes = "", name = "") {
  const re = new RegExp(`(?:^|\\s)${escapeRegExp(name)}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i");
  const match = String(attributes).match(re);
  if (!match) return "";
  return decodeEntities(match[1] ?? match[2] ?? "").trim();
}

function extractLink(block) {
  const linkAttributes = [...block.matchAll(/<link\b([^>]*)>/gi)].map((match) => match[1]);
  const hrefLinks = linkAttributes
    .map((attributes) => ({
      href: attr(attributes, "href"),
      rel: attr(attributes, "rel").toLowerCase(),
      type: attr(attributes, "type").toLowerCase()
    }))
    .filter((entry) => entry.href);

  if (hrefLinks.length) {
    const alternate = hrefLinks.find((entry) => !entry.rel || entry.rel === "alternate");
    const chosen = alternate || hrefLinks[0];
    if (/^https?:\/\//i.test(chosen.href)) return chosen.href;
  }

  const textLink = decodeEntities(firstTag(block, ["link"])).trim();
  if (/^https?:\/\//i.test(textLink)) return textLink;

  const guid = decodeEntities(firstTag(block, ["guid", "id"])).trim();
  if (/^https?:\/\//i.test(guid)) return guid;

  return "";
}

function extractImage(block, rawDescription) {
  const candidates = [];
  const mediaTags = [...block.matchAll(/<(media:content|media:thumbnail|enclosure|image|itunes:image)\b([^>]*)\/?>/gi)];
  for (const match of mediaTags) {
    const attributes = match[2];
    const url = attr(attributes, "url") || attr(attributes, "href");
    if (!url) continue;
    candidates.push({
      url,
      type: attr(attributes, "type").toLowerCase(),
      medium: attr(attributes, "medium").toLowerCase()
    });
  }

  for (const match of block.matchAll(/<link\b([^>]*)>/gi)) {
    const attributes = match[1];
    if (/rel\s*=\s*["']enclosure["']/i.test(attributes) && /image/i.test(attr(attributes, "type"))) {
      candidates.push({ url: attr(attributes, "href"), type: attr(attributes, "type"), medium: "image" });
    }
  }

  const html = String(rawDescription || "");
  for (const match of html.matchAll(/<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)) {
    candidates.push({ url: decodeEntities(match[1]), type: "image", medium: "image" });
  }

  const https = candidates.filter((entry) => entry.url && /^https:\/\//i.test(entry.url));
  const image = https.find((entry) =>
    (entry.type && entry.type.startsWith("image/")) ||
    entry.medium === "image" ||
    /\.(jpe?g|png|webp|gif|avif)(\?|$)/i.test(entry.url)
  );
  return (image || https[0] || {}).url || "";
}

function parseBlock(block) {
  const title = cleanText(firstTag(block, ["title"]));
  const rawDescription = firstTag(block, ["description", "summary", "content:encoded", "content"]);
  const description = cleanText(rawDescription);
  const link = extractLink(block);
  const pubDate = cleanText(firstTag(block, ["pubDate", "published", "updated", "dc:date", "date", "issued"]));
  const categories = [
    ...allTags(block, "category"),
    ...[...block.matchAll(/<category\b[^>]*\bterm=["']([^"']+)["'][^>]*>/gi)].map((match) => decodeEntities(match[1]))
  ].filter(Boolean);
  const author = cleanText(firstTag(block, ["dc:creator", "author", "name"]));
  const guid = cleanText(firstTag(block, ["guid", "id"]));
  const image = extractImage(block, rawDescription);

  return {
    title,
    description,
    link,
    pubDate,
    categories: [...new Set(categories)],
    author,
    guid,
    image
  };
}

/**
 * Parse RSS 2.0, RDF/RSS 1.0 or Atom into a small normalised shape.
 * Intentionally dependency-free: feeds in this project are official and well-formed,
 * and malformed legacy markup should fail closed instead of crashing the build.
 */
export function parseFeed(xml) {
  if (typeof xml !== "string" || !xml.trim()) {
    return { title: "", link: "", description: "", items: [], format: "unknown" };
  }

  const isAtom = /<feed[\s>]/i.test(xml) && !/<rss[\s>]/i.test(xml);
  const isRdf = /<rdf:RDF[\s>]/i.test(xml);
  const blocks = isAtom
    ? [...xml.matchAll(/<entry\b[\s\S]*?<\/entry>/gi)].map((match) => match[0])
    : [...xml.matchAll(/<item\b[\s\S]*?<\/item>/gi)].map((match) => match[0]);

  const channelBlockMatch = xml.match(/<channel\b[\s\S]*?<\/channel>/i);
  const channelBlock = channelBlockMatch ? channelBlockMatch[0] : xml;
  const title = cleanText(firstTag(channelBlock, ["title"]));
  const link = extractLink(channelBlock) || cleanText(firstTag(channelBlock, ["link"]));
  const description = cleanText(firstTag(channelBlock, ["description", "subtitle"]));

  return {
    title,
    link,
    description,
    format: isAtom ? "atom" : isRdf ? "rdf" : "rss",
    items: blocks.map(parseBlock).filter((item) => item.title || item.link)
  };
}
