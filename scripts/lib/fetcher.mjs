import { parseFeed } from "./rss.mjs";
import { cleanText, hostAllowed, hostOf } from "./text.mjs";

const USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36 NoorNews/1.0 (+https://github.com/yoyoabolbol8587/noor-news)";
const MAX_FEED_BYTES = 6 * 1024 * 1024;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function mapLimit(items, limit, worker) {
  const results = new Array(items.length);
  let index = 0;
  const size = Math.max(1, Math.min(limit, items.length));
  const runners = Array.from({ length: size }, async () => {
    while (true) {
      const current = index++;
      if (current >= items.length) return;
      results[current] = await worker(items[current], current);
    }
  });
  await Promise.all(runners);
  return results;
}

function normalizeTitleForComparison(value = "") {
  return cleanText(value).toLowerCase().replace(/\s+/g, " ").trim();
}

async function fetchWithRetry(source, timeoutMs) {
  let lastError = null;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(source.feed, {
        redirect: "follow",
        signal: AbortSignal.timeout(timeoutMs),
        headers: {
          "user-agent": USER_AGENT,
          "accept": "application/rss+xml, application/atom+xml, application/xml, text/xml, */*",
          "accept-language": source.lang === "ar" ? "ar,en;q=0.7" : "en,ar;q=0.5",
          "cache-control": "no-cache"
        }
      });
      if (response.status === 429 || response.status >= 500) {
        lastError = new Error(`HTTP ${response.status}`);
        if (attempt === 0) {
          await sleep(1800);
          continue;
        }
      }
      return response;
    } catch (error) {
      lastError = error;
      if (attempt === 0) {
        await sleep(1200);
        continue;
      }
    }
  }
  throw lastError || new Error("fetch failed");
}

async function fetchOne(source, { timeoutMs }) {
  const started = Date.now();
  const health = {
    id: source.id,
    lang: source.lang,
    type: source.type,
    name: source.name,
    homepage: source.homepage,
    feed: source.feed,
    status: "error",
    httpStatus: null,
    finalHost: "",
    channelTitle: "",
    fetched: 0,
    durationMs: 0,
    error: "",
    checkedAt: new Date().toISOString()
  };

  try {
    let parsed = null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const response = await fetchWithRetry(source, timeoutMs);
      health.httpStatus = response.status;
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const finalHost = hostOf(response.url);
      health.finalHost = finalHost;
      if (!hostAllowed(finalHost, source.feedHosts)) {
        throw new Error(`redirected to unapproved host: ${finalHost}`);
      }

      const contentLength = Number(response.headers.get("content-length") || 0);
      if (contentLength > MAX_FEED_BYTES) throw new Error("feed is too large");

      const xml = await response.text();
      if (xml.length > MAX_FEED_BYTES) throw new Error("feed is too large");
      if (!/<rss[\s>]|<feed[\s>]|<rdf:RDF[\s>]/i.test(xml)) {
        throw new Error("response is not an RSS/Atom feed");
      }

      const candidate = parseFeed(xml);
      health.channelTitle = candidate.title;

      if (source.expectTitle) {
        const expected = normalizeTitleForComparison(source.expectTitle);
        const actual = normalizeTitleForComparison(candidate.title);
        if (!actual.includes(expected)) {
          // Alukah occasionally serves another section's feed from the same
          // endpoint. Retry before rejecting the source for this build.
          if (attempt < 2) {
            await sleep(1500 * (attempt + 1));
            continue;
          }
          throw new Error(`unexpected feed title: "${candidate.title}"`);
        }
      }

      parsed = candidate;
      break;
    }

    if (!parsed) throw new Error("feed could not be verified");
    if (!parsed.items.length) throw new Error("feed has no items");

    health.status = "ok";
    health.fetched = parsed.items.length;
    health.durationMs = Date.now() - started;

    return {
      source,
      health,
      items: parsed.items.map((item) => ({ ...item, sourceId: source.id }))
    };
  } catch (error) {
    health.error = String(error && error.message ? error.message : error);
    health.durationMs = Date.now() - started;
    return { source, health, items: [] };
  }
}

/**
 * Fetch every source. Requests to the same hostname are serialised so a
 * misconfigured CDN cache cannot return a different feed for concurrent calls.
 */
export async function fetchSources(sources, { concurrency = 4, timeoutMs = 25000 } = {}) {
  const groups = new Map();
  for (const source of sources) {
    const host = hostOf(source.feed) || source.id;
    if (!groups.has(host)) groups.set(host, []);
    groups.get(host).push(source);
  }

  const groupResults = await mapLimit([...groups.values()], concurrency, async (group) => {
    const collected = [];
    for (let index = 0; index < group.length; index += 1) {
      collected.push(await fetchOne(group[index], { timeoutMs }));
      if (index < group.length - 1) await sleep(900);
    }
    return collected;
  });

  return groupResults.flat();
}
