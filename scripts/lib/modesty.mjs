import { hasAnyForm } from "./text.mjs";

function forms(policy, key, lang) {
  return policy?.[key]?.[lang] || [];
}

export function modestyEnabled(content) {
  return content?.modesty?.enabled !== false;
}

/** Extra article-level blocklist: explicit nudity, sexualisation and revealing dress. */
export function modestyBlocklist(content) {
  if (!modestyEnabled(content)) return [];
  const policy = content.modesty || {};
  return [
    ...forms(policy, "excludeKeywords", "ar"),
    ...forms(policy, "excludeKeywords", "en")
  ];
}

export function hasBlockedModestyCategory(categories = [], content) {
  if (!modestyEnabled(content)) return false;
  const policy = content.modesty || {};
  return hasAnyForm((categories || []).join(" "), [
    ...forms(policy, "blockedCategoryKeywords", "ar"),
    ...forms(policy, "blockedCategoryKeywords", "en")
  ]);
}

export function isModestySensitive(text, content) {
  if (!modestyEnabled(content)) return false;
  const policy = content.modesty || {};
  return hasAnyForm(text, [
    ...forms(policy, "imageSensitiveKeywords", "ar"),
    ...forms(policy, "imageSensitiveKeywords", "en")
  ]);
}

/**
 * Fail closed for images. Feed images are blocked by default
 * (`modesty.blockFeedImages`), because an automated text check cannot inspect
 * a photograph. A specific source can still opt in only when feed images are
 * explicitly allowed here after manual review.
 */
export function safeArticleImage({ image = "", source = {}, text = "", content }) {
  if (!image || !/^https:\/\//i.test(image)) return "";
  if (content?.modesty?.blockFeedImages !== false) return "";
  if (source.images === false) return "";
  if (!modestyEnabled(content)) return image;
  const policy = content.modesty || {};
  if (hasAnyForm(image, [
    ...forms(policy, "imageUrlKeywords", "ar"),
    ...forms(policy, "imageUrlKeywords", "en")
  ])) return "";
  if (isModestySensitive(text, content)) return "";
  return image;
}
