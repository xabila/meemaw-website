/**
 * Meemaw & Meemaw Math — Zero-Cookie First-Party Web Telemetry
 * Relays anonymous funnel milestones via /api/daily/event -> Mixpanel EU (ip=0).
 * - Zero cookies, zero localStorage PII, zero third-party JS SDKs, zero adblock loss.
 * - All events carry platform="web" & build_channel="web" server-side.
 */
(function () {
  "use strict";

  if (typeof window === "undefined" || typeof document === "undefined") return;
  const ua = navigator.userAgent || "";
  if (
    navigator.webdriver ||
    /bot|crawl|spider|slurp|lighthouse|chrome-lighthouse|headlesschrome|applebot|gptbot|oai-searchbot|claudebot|perplexitybot/i.test(
      ua
    )
  ) {
    return;
  }

  const host = window.location.hostname;
  if (host !== "meemaw.app" && host !== "www.meemaw.app") {
    return;
  }

  const ENDPOINT = "/api/daily/event";
  const SS_SID = "mm_web_sid";
  const SS_SRC = "mm_web_init_src";
  const SS_REF = "mm_web_init_ref";
  const SS_UTM_S = "mm_web_utm_src";
  const SS_UTM_C = "mm_web_utm_cmp";

  function classifySource(refHost, utmSource) {
    const u = String(utmSource || "").toLowerCase();
    if (u) {
      if (u.includes("youtube") || u === "yt") return "youtube";
      if (u.includes("meta") || u.includes("fb") || u.includes("ig") || u.includes("tiktok") || u === "x" || u.includes("twitter")) return "social";
      if (u.includes("chatgpt") || u.includes("perplexity") || u.includes("claude") || u.includes("gemini")) return "ai_assistant";
    }
    const h = String(refHost || "").toLowerCase();
    if (!h) return u ? "campaign_" + u.slice(0, 24) : "direct";
    if (h === "meemaw.app" || h === "www.meemaw.app") return "internal_meemaw";
    if (h.includes("youtube.com") || h === "youtu.be") return "youtube";
    if (
      h.includes("chatgpt.com") ||
      h.includes("openai.com") ||
      h.includes("perplexity.ai") ||
      h.includes("claude.ai") ||
      h.includes("gemini.google.") ||
      h.includes("copilot.microsoft.") ||
      h.includes("mistral.ai")
    ) {
      return "ai_assistant";
    }
    if (h.includes("google.")) return "google_search";
    if (
      h.includes("bing.com") ||
      h.includes("duckduckgo.com") ||
      h.includes("ecosia.org") ||
      h.includes("qwant.com") ||
      h.includes("search.yahoo.")
    ) {
      return "other_search";
    }
    if (
      h === "t.co" ||
      h.includes("x.com") ||
      h.includes("twitter.com") ||
      h.includes("facebook.com") ||
      h.includes("instagram.com") ||
      h.includes("tiktok.com") ||
      h.includes("linkedin.com") ||
      h.includes("reddit.com") ||
      h.includes("threads.net")
    ) {
      return "social";
    }
    return "referral_other";
  }

  function randomSid() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return "web_" + window.crypto.randomUUID();
    }
    return "web_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
  }

  let sid = "";
  let initSource = "";
  let initRefHost = "";
  let utmSource = "";
  let utmCampaign = "";

  let currentRefHost = "";
  try {
    if (document.referrer) currentRefHost = new URL(document.referrer).hostname;
  } catch (_) {}

  const sp = new URLSearchParams(window.location.search);
  const qUtmSource = (sp.get("utm_source") || "").slice(0, 64);
  const qUtmCampaign = (sp.get("utm_campaign") || "").slice(0, 64);

  try {
    sid = sessionStorage.getItem(SS_SID) || "";
    if (!sid) {
      sid = randomSid();
      sessionStorage.setItem(SS_SID, sid);
    }
    initSource = sessionStorage.getItem(SS_SRC) || "";
    initRefHost = sessionStorage.getItem(SS_REF) || "";
    if (!initSource) {
      initSource = classifySource(currentRefHost, qUtmSource);
      initRefHost = currentRefHost;
      sessionStorage.setItem(SS_SRC, initSource);
      sessionStorage.setItem(SS_REF, initRefHost);
    }
    if (qUtmSource) sessionStorage.setItem(SS_UTM_S, qUtmSource);
    if (qUtmCampaign) sessionStorage.setItem(SS_UTM_C, qUtmCampaign);
    utmSource = sessionStorage.getItem(SS_UTM_S) || "";
    utmCampaign = sessionStorage.getItem(SS_UTM_C) || "";
  } catch (_) {
    sid = randomSid();
    initSource = classifySource(currentRefHost, qUtmSource);
    initRefHost = currentRefHost;
    utmSource = qUtmSource;
    utmCampaign = qUtmCampaign;
  }

  const pathname = window.location.pathname || "/";
  const gameCfg = window.MEEMAW_GAME_CONFIG || null;
  const appSuite =
    (gameCfg && gameCfg.game === "mathus") || pathname.startsWith("/math/")
      ? "math"
      : "ortho";
  const surface = gameCfg ? "daily_game" : "home";

  function detectDeviceType() {
    if (/iPad|Tablet/i.test(ua)) return "tablet";
    if (/Mobi|iPhone|Android/i.test(ua) || window.innerWidth < 768) return "mobile";
    return "desktop";
  }

  function sendEvent(eventName, extraProps) {
    const lang = (document.documentElement.lang || "fr").slice(0, 5);
    const props = Object.assign(
      {
        surface: surface,
        page_path: pathname,
        lang: lang,
        device_type: detectDeviceType(),
        initial_source: initSource || "direct",
        initial_referrer_host: initRefHost || "",
        referrer_host: currentRefHost || "",
      },
      utmSource ? { utm_source: utmSource } : {},
      utmCampaign ? { utm_campaign: utmCampaign } : {},
      gameCfg ? { game: gameCfg.game } : {},
      extraProps || {}
    );

    const body = JSON.stringify({
      app: appSuite,
      sid: sid,
      event: eventName,
      props: props,
    });

    try {
      if (navigator.sendBeacon) {
        const blob = new Blob([body], { type: "application/json" });
        if (navigator.sendBeacon(ENDPOINT, blob)) return;
      }
    } catch (_) {}

    try {
      fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: body,
        keepalive: true,
      }).catch(function () {});
    } catch (_) {}
  }

  window.meemawTrackWeb = sendEvent;

  // 1. Page view on load
  sendEvent("web_page_viewed");

  // 2. Capture-phase click delegation for App Store CTAs, YouTube Shorts, and Sibling Game Bridges
  function inferStorePlacement(a) {
    const id = a.id || "";
    if (id === "duelIosBtn") return "duel_plaque";
    if (id.includes("nav") || a.classList.contains("nav-store-btn") || a.classList.contains("nav-cta")) return "nav";
    if (id.includes("hero")) return "hero";
    if (id.includes("video")) return "video_trailer";
    if (id.includes("final")) return "final_plaque";
    if (a.closest("#iosLockBackdrop")) return "ios_lock_modal";
    if (a.closest("#todayHookCard")) return "today_hook_card";
    if (a.closest(".gold-chapter")) return "gold_band";
    return "other_cta";
  }

  document.addEventListener(
    "click",
    function (e) {
      const t = e.target;
      if (!t || !t.closest) return;

      const storeLink = t.closest('a[href*="apps.apple.com"]');
      if (storeLink) {
        let ct = "";
        try {
          ct = new URL(storeLink.href).searchParams.get("ct") || "";
        } catch (_) {}
        sendEvent("web_appstore_clicked", {
          placement: inferStorePlacement(storeLink),
          campaign_ct: ct,
        });
        return;
      }

      const ytBtn = t.closest(".yt-short-btn");
      if (ytBtn) {
        sendEvent("web_yt_short_played", {
          video_id: ytBtn.getAttribute("data-ytid") || "",
          video_title: (ytBtn.getAttribute("data-yttitle") || "").slice(0, 120),
        });
        return;
      }

      const bridgeLink = t.closest(
        "#navDailyGameBtn, #heroDailyGameBtn, #bannerDailyGameBtn, #bannerSiblingGameBtn, #siblingGameBtn, .sibling-bridge-card"
      );
      if (bridgeLink) {
        sendEvent("web_sibling_clicked", {
          placement: bridgeLink.id || "sibling_bridge_card",
          target_href: bridgeLink.getAttribute("href") || "",
        });
      }
    },
    true
  );
})();
