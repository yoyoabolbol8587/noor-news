/* Noor News client: theme, menu, instant search, relative times, consent-gated ads. */
(function () {
  "use strict";

  var script = document.currentScript;
  var base = script?.dataset.base || "/";
  var adsEnabled = script?.dataset.ads === "1";
  var searchAr = script?.dataset.searchAr || base + "data/search-ar.json";
  var searchEn = script?.dataset.searchEn || base + "data/search-en.json";
  var pageLang = script?.dataset.lang || document.documentElement.lang || "ar";

  var store = {
    get: function (key) {
      try { return localStorage.getItem(key); } catch (_) { return null; }
    },
    set: function (key, value) {
      try { localStorage.setItem(key, value); } catch (_) { /* ignore */ }
    }
  };

  function normalize(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed]/g, "")
      .replace(/\u0640/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();
  }

  var indexCache = new Map();
  function loadIndex(lang) {
    if (indexCache.has(lang)) return indexCache.get(lang);
    var url = lang === "en" ? searchEn : searchAr;
    var request = fetch(url, { credentials: "omit" })
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      })
      .then(function (items) {
        if (!Array.isArray(items)) return [];
        return items.map(function (item) {
          return Object.assign({}, item, { _haystack: normalize([item.title, item.summary, item.source, item.category].join(" ")) });
        });
      })
      .catch(function () { return []; });
    indexCache.set(lang, request);
    return request;
  }

  function createResult(item) {
    var link = document.createElement("a");
    link.className = "search-result";
    link.href = item.url || "#";

    var media;
    if (item.image) {
      media = document.createElement("img");
      media.src = item.image;
      media.alt = "";
      media.loading = "lazy";
      media.referrerPolicy = "no-referrer";
    } else {
      media = document.createElement("span");
      media.className = "search-thumb";
      media.setAttribute("aria-hidden", "true");
    }

    var body = document.createElement("div");
    var title = document.createElement("h3");
    title.textContent = item.title || "";
    var meta = document.createElement("div");
    meta.className = "search-result-meta";
    var source = document.createElement("span");
    source.textContent = item.source || "";
    var category = document.createElement("span");
    category.textContent = item.category || "";
    meta.appendChild(source);
    meta.appendChild(category);
    body.appendChild(title);
    body.appendChild(meta);

    link.appendChild(media);
    link.appendChild(body);
    return link;
  }

  function setupSearch() {
    var overlay = document.getElementById("search-overlay");
    var overlayInput = document.getElementById("overlay-search");
    var overlayResults = overlay ? overlay.querySelector("[data-search-results]") : null;
    var overlayStatus = overlay ? overlay.querySelector("[data-search-status]") : null;
    var pageForm = document.querySelector("[data-search-page-form]");
    var pageInput = document.getElementById("page-search");
    var pageResults = document.querySelector("[data-search-inline]");
    var pageStatus = pageForm ? pageForm.parentElement.querySelector("[data-search-status]") : null;
    var timer = null;

    function open() {
      if (!overlay) return;
      overlay.hidden = false;
      document.body.classList.add("search-open");
      window.setTimeout(function () { overlayInput?.focus(); }, 40);
    }
    function close() {
      if (!overlay) return;
      overlay.hidden = true;
      document.body.classList.remove("search-open");
    }

    document.querySelectorAll("[data-search-open]").forEach(function (button) {
      button.addEventListener("click", open);
    });
    document.querySelectorAll("[data-search-close]").forEach(function (button) {
      button.addEventListener("click", close);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") close();
      if (event.key === "/" && !/input|textarea|select/i.test(document.activeElement?.tagName || "") && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        open();
      }
    });

    function run(input, results, status, limit, query) {
      if (!input || !results) return;
      var value = String(query ?? input.value ?? "").trim();
      if (value.length < 2) {
        results.replaceChildren();
        if (status) status.textContent = value.length ? (pageLang === "ar" ? "أدخل حرفين على الأقل." : "Type at least two characters.") : "";
        return;
      }
      if (status) status.textContent = pageLang === "ar" ? "جارٍ البحث…" : "Searching…";
      var tokens = normalize(value).split(/\s+/).filter(Boolean);
      loadIndex(pageLang).then(function (items) {
        var hits = items.filter(function (item) {
          return tokens.every(function (token) { return item._haystack.includes(token); });
        }).slice(0, limit);
        results.replaceChildren();
        hits.forEach(function (item) { results.appendChild(createResult(item)); });
        if (status) {
          if (!hits.length) status.textContent = pageLang === "ar" ? "لا توجد نتائج مطابقة." : "No matching results.";
          else if (pageLang === "ar") status.textContent = hits.length + " نتيجة";
          else status.textContent = hits.length + (hits.length === 1 ? " result" : " results");
        }
      });
    }

    function schedule(input, results, status, limit) {
      window.clearTimeout(timer);
      timer = window.setTimeout(function () { run(input, results, status, limit, input.value); }, 120);
    }

    if (overlayInput && overlayResults) {
      overlayInput.addEventListener("input", function () { schedule(overlayInput, overlayResults, overlayStatus, 10); });
      overlay.querySelector("[data-search-form]")?.addEventListener("submit", function (event) {
        event.preventDefault();
        run(overlayInput, overlayResults, overlayStatus, 10, overlayInput.value);
      });
    }

    if (pageForm && pageInput && pageResults) {
      pageForm.addEventListener("submit", function (event) {
        event.preventDefault();
        run(pageInput, pageResults, pageStatus, 30, pageInput.value);
      });
      pageInput.addEventListener("input", function () { schedule(pageInput, pageResults, pageStatus, 30); });
      var initial = new URLSearchParams(location.search).get("q") || "";
      if (initial) {
        pageInput.value = initial;
        run(pageInput, pageResults, pageStatus, 30, initial);
      }
    }
  }

  function setupTheme() {
    var root = document.documentElement;
    var stored = store.get("noor-theme");
    if (stored === "dark" || stored === "light") {
      root.dataset.theme = stored;
    } else {
      root.dataset.theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    document.querySelectorAll("[data-theme-toggle]").forEach(function (button) {
      button.addEventListener("click", function () {
        var next = root.dataset.theme === "dark" ? "light" : "dark";
        root.dataset.theme = next;
        store.set("noor-theme", next);
        button.setAttribute("aria-label", next === "dark" ? "الوضع الفاتح" : "الوضع الداكن");
      });
    });
  }

  function setupMenu() {
    var toggle = document.querySelector("[data-menu-toggle]");
    var nav = document.getElementById("mobile-nav");
    if (!toggle || !nav) return;
    toggle.addEventListener("click", function () {
      var open = nav.hidden;
      nav.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1080 && !nav.hidden) {
        nav.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  function relativeTime(ts, lang) {
    var diff = Math.max(0, Date.now() - ts);
    var minutes = Math.floor(diff / 60000);
    if (minutes < 1) return lang === "ar" ? "الآن" : "just now";
    if (minutes < 60) return lang === "ar" ? "منذ " + minutes + " دقيقة" : minutes + " min ago";
    var hours = Math.floor(minutes / 60);
    if (hours < 24) return lang === "ar" ? "منذ " + hours + " ساعة" : hours + " hr ago";
    var days = Math.floor(hours / 24);
    if (days < 7) return lang === "ar" ? "منذ " + days + " يوم" : days + (days === 1 ? " day ago" : " days ago");
    var weeks = Math.floor(days / 7);
    if (weeks < 5) return lang === "ar" ? "منذ " + weeks + " أسبوع" : weeks + (weeks === 1 ? " week ago" : " weeks ago");
    var months = Math.floor(days / 30);
    return lang === "ar" ? "منذ " + months + " شهر" : months + (months === 1 ? " month ago" : " months ago");
  }

  function setupTimes() {
    var nodes = document.querySelectorAll("time[data-ts]");
    if (!nodes.length) return;
    function refresh() {
      nodes.forEach(function (node) {
        var ts = Number(node.dataset.ts);
        if (Number.isFinite(ts)) node.textContent = relativeTime(ts, pageLang);
      });
    }
    refresh();
    window.setInterval(refresh, 60000);
  }

  function setupCopy() {
    document.querySelectorAll("[data-copy]").forEach(function (button) {
      button.addEventListener("click", function () {
        var value = button.dataset.copy || location.href;
        var done = function () {
          var old = button.getAttribute("aria-label");
          button.setAttribute("aria-label", pageLang === "ar" ? "تم النسخ" : "Copied");
          button.classList.add("is-copied");
          window.setTimeout(function () {
            button.classList.remove("is-copied");
            if (old) button.setAttribute("aria-label", old);
          }, 1400);
        };
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(value).then(done).catch(function () {});
        } else {
          var field = document.createElement("textarea");
          field.value = value;
          field.style.position = "fixed";
          field.style.opacity = "0";
          document.body.appendChild(field);
          field.select();
          try { document.execCommand("copy"); done(); } catch (_) {}
          field.remove();
        }
      });
    });
  }

  function setupReveal() {
    var nodes = document.querySelectorAll("[data-reveal]");
    if (!nodes.length) return;
    if (!("IntersectionObserver" in window)) {
      nodes.forEach(function (node) { node.classList.add("is-visible"); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -30px 0px", threshold: 0.04 });
    nodes.forEach(function (node) { observer.observe(node); });
  }

  function loadAdsense() {
    if (!adsEnabled) return;
    var slots = Array.prototype.slice.call(document.querySelectorAll(".adsbygoogle"));
    if (!slots.length) return;
    var client = slots[0].getAttribute("data-ad-client") || "";
    if (!client) return;
    var existing = document.querySelector("script[data-noor-adsense]");
    if (existing) {
      slots.forEach(function (slot) {
        if (slot.dataset.loaded === "1") return;
        slot.dataset.loaded = "1";
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      });
      return;
    }
    var scriptEl = document.createElement("script");
    scriptEl.async = true;
    scriptEl.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(client);
    scriptEl.crossOrigin = "anonymous";
    scriptEl.dataset.noorAdsense = "1";
    scriptEl.addEventListener("load", function () {
      slots.forEach(function (slot) {
        if (slot.dataset.loaded === "1") return;
        slot.dataset.loaded = "1";
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      });
    });
    document.head.appendChild(scriptEl);
  }

  function setupConsent() {
    if (!adsEnabled) return;
    var banner = document.getElementById("consent");
    if (!banner) return;
    var choice = store.get("noor-ads-consent");
    if (choice === "accepted") loadAdsense();
    else if (choice === "rejected") {
      document.querySelectorAll(".ad-slot").forEach(function (slot) { slot.hidden = true; });
    } else {
      banner.hidden = false;
    }
    banner.querySelectorAll("[data-consent]").forEach(function (button) {
      button.addEventListener("click", function () {
        var value = button.dataset.consent === "accept" ? "accepted" : "rejected";
        store.set("noor-ads-consent", value);
        banner.hidden = true;
        if (value === "accepted") loadAdsense();
        else document.querySelectorAll(".ad-slot").forEach(function (slot) { slot.hidden = true; });
      });
    });
  }

  function boot() {
    setupTheme();
    setupMenu();
    setupSearch();
    setupTimes();
    setupCopy();
    setupReveal();
    setupConsent();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
