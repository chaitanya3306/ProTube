/**
 * Isolated-world Ad Blocker controller for ProTube.
 * Coordinates:
 *  - Layer A: <html> gating classes (ytcf-block-ads, ytcf-hide-shopping) + local counting
 *  - Layer B: per-tab DNR allowlist sync via background.js
 *  - Layer C: config bridge to MAIN world (adblock-main.js) via validated postMessage
 *  - Layer D: player-scoped MutationObserver playback fallback (skip / mute / seek / speed + restore)
 *  - Layer E: graceful anti-adblock enforcement prompt handling & one-time calm notice
 */
var YTFeedAdblock = (function () {
  "use strict";

  var DATA = typeof YTFeedAdblockData !== "undefined" ? YTFeedAdblockData : null;
  var THRESHOLDS = (DATA && DATA.THRESHOLDS) || {};
  var SESSION_CB_KEY = THRESHOLDS.SESSION_CB_KEY || "ytcf_adblock_cb_disabled";
  var SESSION_PREF_HINT_KEY = THRESHOLDS.SESSION_PREF_HINT_KEY || "ytcf_adblock_pref_hint";

  var currentSettings = null;
  var sessionPaused = false;
  var currentChannelAllowlisted = false;
  var lastSyncedTabAllowlist = null;
  var antiAdblockNoticedThisSession = false;

  // Layer D state
  var playerObserver = null;
  var adModuleObserver = null;
  var popupObserver = null;
  var observedPlayerEl = null;
  var observedAdModuleEl = null;
  var playerMountObserver = null;
  var savedVideoState = null;
  var inAdEpisode = false;
  var adActionScheduled = false;

  // Batched counter state
  var pendingCount = 0;
  var flushTimer = 0;
  var lastPruneEventAt = 0;
  var cosmeticScanTimer = 0;

  function init() {
    if (!DATA) return;
    if (!/(^|\.)youtube\.com$/i.test(window.location.hostname || "")) return;

    // Optimistic class at document_start unless user previously paused or disabled
    try {
      var prefHint = window.sessionStorage ? window.sessionStorage.getItem(SESSION_PREF_HINT_KEY) : null;
      if (prefHint !== "0") {
        document.documentElement.classList.add(DATA.HTML_CLASS_BLOCK_ADS);
      }
    } catch (_) {
      document.documentElement.classList.add(DATA.HTML_CLASS_BLOCK_ADS);
    }

    listenMainWorldEvents();
    observePopupContainer();
  }

  function isMasterEnabled(settings) {
    var ab = settings && settings.adblock;
    return !ab || ab.enabled !== false;
  }

  function isLayerEnabled(settings, layerName) {
    if (!isMasterEnabled(settings)) return false;
    var layers = (settings && settings.adblock && settings.adblock.layers) || {};
    return layers[layerName] !== false;
  }

  function isEffectiveActive(settings) {
    return isMasterEnabled(settings) && !sessionPaused && !currentChannelAllowlisted;
  }

  function normalizeHandle(h) {
    var s = String(h || "").trim().toLowerCase();
    if (!s) return "";
    return s.charAt(0) === "@" ? s : "@" + s;
  }

  function detectCurrentWatchChannel() {
    if ((window.location.pathname || "").indexOf("/watch") !== 0) return null;
    var channelId = "";
    var handle = "";
    var title = "";

    try {
      var metaEl = document.querySelector('meta[itemprop="channelId"]');
      if (metaEl) {
        var metaVal = (metaEl.getAttribute("content") || "").trim();
        if (/^UC[A-Za-z0-9_-]{10,}$/.test(metaVal)) channelId = metaVal;
      }
    } catch (_) {}

    var sels = DATA.CHANNEL_LINK_SELECTORS || [];
    for (var i = 0; i < sels.length; i++) {
      try {
        var links = document.querySelectorAll(sels[i]);
        for (var j = 0; j < links.length; j++) {
          var a = links[j];
          var href = a.getAttribute("href") || "";
          if (!title) {
            var txt = (a.textContent || "").trim();
            if (txt) title = txt;
          }
          var ucMatch = href.match(/\/channel\/(UC[A-Za-z0-9_-]+)/);
          if (ucMatch && !channelId) channelId = ucMatch[1];
          var handleMatch = href.match(/\/(@[A-Za-z0-9_.-]+)/);
          if (handleMatch && !handle) handle = normalizeHandle(handleMatch[1]);
        }
      } catch (_) {}
    }

    if (!channelId && !handle) return null;
    return { channelId: channelId, handle: handle, title: title };
  }

  function isChannelAllowlisted(channelInfo, settings) {
    if (!channelInfo || !settings || !settings.adblock) return false;
    var list = settings.adblock.allowlistedChannels;
    if (!Array.isArray(list) || !list.length) return false;

    for (var i = 0; i < list.length; i++) {
      var entry = list[i];
      if (!entry) continue;
      var entryId = typeof entry === "string" ? entry.trim() : (entry.channelId || "").trim();
      var entryHandle = typeof entry === "string" ? "" : (entry.handle || "").trim();
      if (typeof entry === "string" && entry.trim().charAt(0) === "@") {
        entryHandle = entry.trim();
        entryId = "";
      }
      if (channelInfo.channelId && entryId && channelInfo.channelId === entryId) {
        return true;
      }
      if (channelInfo.handle && entryHandle && normalizeHandle(channelInfo.handle) === normalizeHandle(entryHandle)) {
        return true;
      }
    }
    return false;
  }

  function syncTabDnrAllowlist(allowlisted) {
    if (lastSyncedTabAllowlist === allowlisted) return;
    lastSyncedTabAllowlist = allowlisted;
    try {
      if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.sendMessage) {
        chrome.runtime.sendMessage(
          { type: YTFeedConstants.MESSAGE.ADBLOCK_SET_TAB_ALLOWLIST, allowlisted: !!allowlisted },
          function () {
            void chrome.runtime.lastError;
          }
        );
      }
    } catch (_) {}
  }

  function postConfigToMainWorld(settings, resetCircuitBreaker) {
    try {
      var active = isEffectiveActive(settings);
      var layerC = isLayerEnabled(settings, "pruning");
      try {
        if (window.sessionStorage) {
          window.sessionStorage.setItem(SESSION_PREF_HINT_KEY, active && layerC ? "1" : "0");
        }
      } catch (_) {}

      window.postMessage(
        {
          __protube: "adblock-config",
          enabled: isMasterEnabled(settings) && !sessionPaused,
          layerC: layerC,
          allowlisted: currentChannelAllowlisted,
          resetCircuitBreaker: !!resetCircuitBreaker
        },
        window.location.origin
      );
    } catch (_) {}
  }

  function applySettings(settings, options) {
    if (!DATA || !settings) return;
    currentSettings = settings;

    try {
      var channelInfo = detectCurrentWatchChannel();
      currentChannelAllowlisted = isChannelAllowlisted(channelInfo, settings);
    } catch (_) {
      currentChannelAllowlisted = false;
    }

    var effective = isEffectiveActive(settings);
    var cosmeticOn = effective && isLayerEnabled(settings, "cosmetic");
    var hideShopping = cosmeticOn && (!settings.adblock || settings.adblock.hideShopping !== false);

    var doc = document.documentElement;
    doc.classList.toggle(DATA.HTML_CLASS_BLOCK_ADS, cosmeticOn);
    doc.classList.toggle(DATA.HTML_CLASS_HIDE_SHOPPING, hideShopping);

    syncTabDnrAllowlist(currentChannelAllowlisted || sessionPaused);
    postConfigToMainWorld(settings, options && options.resetCircuitBreaker);

    if (effective && isLayerEnabled(settings, "playback")) {
      attachPlayerObserver();
    } else {
      restoreVideoState();
      detachPlayerObserver();
    }

    if (cosmeticOn) {
      scheduleCosmeticScan();
    }
  }

  function onNavigate() {
    if (!DATA || !currentSettings) return;
    applySettings(currentSettings);
    if (isEffectiveActive(currentSettings)) {
      if (isLayerEnabled(currentSettings, "playback")) {
        attachPlayerObserver();
      }
      if (isLayerEnabled(currentSettings, "cosmetic")) {
        scheduleCosmeticScan();
      }
      setTimeout(checkAntiAdblockPrompt, 450);
    }
  }

  // --- Counter batching ---

  function queueAdCount(amount) {
    var n = Math.max(0, Math.min(10, Math.floor(Number(amount) || 0)));
    if (!n) return;
    pendingCount += n;
    if (flushTimer) return;
    flushTimer = setTimeout(flushAdCount, 1500);
  }

  function flushAdCount() {
    flushTimer = 0;
    if (!pendingCount) return;
    var delta = pendingCount;
    pendingCount = 0;
    try {
      chrome.runtime.sendMessage(
        { type: YTFeedConstants.MESSAGE.INCREMENT_ADS_BLOCKED, count: delta },
        function () {
          void chrome.runtime.lastError;
        }
      );
    } catch (_) {}
  }

  // --- Layer A cosmetic counting ---

  var COUNTABLE_AD_SELECTORS = [
    "ytd-masthead-ad-v3-renderer",
    "#masthead-ad > *",
    "ytd-banner-promo-renderer",
    "ytd-statement-banner-renderer",
    "ytd-ad-slot-renderer",
    "ad-slot-renderer",
    "ytd-in-feed-ad-layout-renderer",
    "ytd-display-ad-renderer",
    "ytd-promoted-sparkles-web-renderer",
    "ytd-promoted-sparkles-text-search-renderer",
    "ytd-promoted-video-renderer",
    "ytd-compact-promoted-video-renderer",
    "ytd-search-pyv-renderer",
    "ytd-companion-slot-renderer > *",
    "ytd-mealbar-promo-renderer",
    "yt-mealbar-promo-renderer"
  ].join(",");

  function scheduleCosmeticScan() {
    clearTimeout(cosmeticScanTimer);
    cosmeticScanTimer = setTimeout(scanAndCountCosmeticAds, 700);
  }

  function scanAndCountCosmeticAds() {
    if (!currentSettings || !isEffectiveActive(currentSettings) || !isLayerEnabled(currentSettings, "cosmetic")) {
      return;
    }
    try {
      var nodes = document.querySelectorAll(COUNTABLE_AD_SELECTORS);
      var newlyHidden = 0;
      for (var i = 0; i < nodes.length; i++) {
        var el = nodes[i];
        if (!el || el.dataset.ytcfAdCounted === "1") continue;
        // Skip empty wrapper slots that have no child content
        if (!el.firstElementChild && !(el.textContent || "").trim()) continue;
        el.dataset.ytcfAdCounted = "1";
        newlyHidden++;
      }
      if (newlyHidden > 0) queueAdCount(newlyHidden);
    } catch (_) {}
  }

  // --- Layer C untrusted message bridge ---

  function listenMainWorldEvents() {
    window.addEventListener("message", function (event) {
      if (!event || event.source !== window) return;
      if (event.origin !== window.location.origin) return;
      var d = event.data;
      if (!d || typeof d !== "object" || d.__protube !== "adblock-event") return;

      if (d.type === "pruned") {
        if (!currentSettings || !isEffectiveActive(currentSettings) || !isLayerEnabled(currentSettings, "pruning")) {
          return;
        }
        var now = Date.now();
        if (now - lastPruneEventAt < 400) return;
        lastPruneEventAt = now;
        queueAdCount(1);
      } else if (d.type === "circuit-breaker") {
        try {
          if (window.sessionStorage) window.sessionStorage.setItem(SESSION_CB_KEY, "1");
        } catch (_) {}
      }
    });
  }

  // --- Layer D: Player-scoped fallback ---

  function isAdShowing(playerEl) {
    if (!playerEl || !playerEl.classList) return false;
    var classes = DATA.PLAYER_AD_CLASSES || [];
    for (var i = 0; i < classes.length; i++) {
      if (playerEl.classList.contains(classes[i])) return true;
    }
    return false;
  }

  function findVisibleButton(selectors, scope) {
    var root = scope || document;
    for (var i = 0; i < selectors.length; i++) {
      try {
        var btn = root.querySelector(selectors[i]);
        if (btn && !btn.disabled && btn.offsetParent !== null) {
          return btn;
        }
      } catch (_) {}
    }
    return null;
  }

  function closeAdOverlays(playerEl) {
    var selectors = DATA.OVERLAY_CLOSE_SELECTORS || [];
    var btn = findVisibleButton(selectors, playerEl);
    if (btn) {
      try {
        btn.click();
      } catch (_) {}
    }
  }

  function getMainVideo(playerEl) {
    try {
      return (playerEl && playerEl.querySelector("video.html5-main-video")) || document.querySelector("video.html5-main-video");
    } catch (_) {
      return null;
    }
  }

  function restoreVideoState() {
    if (!savedVideoState) return;
    var state = savedVideoState;
    savedVideoState = null;
    try {
      var video = getMainVideo(observedPlayerEl);
      if (!video) return;
      video.muted = state.muted;
      if (typeof state.volume === "number" && state.volume >= 0 && state.volume <= 1) {
        video.volume = state.volume;
      }
      if (typeof state.playbackRate === "number" && state.playbackRate > 0) {
        video.playbackRate = state.playbackRate;
      }
    } catch (_) {}
  }

  function handlePlayerState() {
    adActionScheduled = false;
    if (!currentSettings || !isEffectiveActive(currentSettings) || !isLayerEnabled(currentSettings, "playback")) {
      restoreVideoState();
      inAdEpisode = false;
      return;
    }

    var playerEl = observedPlayerEl || document.getElementById("movie_player") || document.querySelector(".html5-video-player");
    if (!playerEl) return;

    try {
      closeAdOverlays(playerEl);
    } catch (_) {}

    if (!isAdShowing(playerEl)) {
      if (inAdEpisode) {
        inAdEpisode = false;
      }
      restoreVideoState();
      return;
    }

    // Active ad detected
    if (!inAdEpisode) {
      inAdEpisode = true;
      queueAdCount(1);
    }

    // 1. Try Skip button first
    var skipBtn = findVisibleButton(DATA.SKIP_BUTTON_SELECTORS || [], playerEl);
    if (skipBtn) {
      try {
        skipBtn.click();
        return;
      } catch (_) {}
    }

    // 2. Otherwise mute, seek to end if finite, and speed up as last resort
    var video = getMainVideo(playerEl);
    if (!video) return;

    if (!savedVideoState) {
      savedVideoState = {
        muted: !!video.muted,
        volume: typeof video.volume === "number" ? video.volume : 1,
        playbackRate: typeof video.playbackRate === "number" && video.playbackRate > 0 ? video.playbackRate : 1
      };
    }

    try {
      video.muted = true;
    } catch (_) {}

    try {
      if (Number.isFinite(video.duration) && video.duration > 0.5 && video.currentTime < video.duration - 0.5) {
        video.currentTime = Math.max(0, video.duration - 0.1);
      }
    } catch (_) {}

    try {
      var targetRate = THRESHOLDS.FALLBACK_PLAYBACK_RATE || 16;
      if (video.playbackRate !== targetRate) {
        video.playbackRate = targetRate;
      }
    } catch (_) {
      try {
        video.playbackRate = THRESHOLDS.SAFE_PLAYBACK_RATE || 4;
      } catch (_) {}
    }
  }

  function schedulePlayerCheck() {
    if (adActionScheduled) return;
    adActionScheduled = true;
    setTimeout(handlePlayerState, 30);
  }

  function attachPlayerObserver() {
    if (!currentSettings || !isEffectiveActive(currentSettings) || !isLayerEnabled(currentSettings, "playback")) {
      return;
    }
    var playerEl = document.getElementById("movie_player") || document.querySelector(".html5-video-player");
    if (!playerEl) {
      watchForPlayerMount();
      return;
    }
    if (playerMountObserver) {
      playerMountObserver.disconnect();
      playerMountObserver = null;
    }

    if (observedPlayerEl !== playerEl) {
      detachPlayerObserver();
      observedPlayerEl = playerEl;
      playerObserver = new MutationObserver(schedulePlayerCheck);
      playerObserver.observe(playerEl, { attributes: true, attributeFilter: ["class"] });
    }

    var adModule = playerEl.querySelector(".ytp-ad-module");
    if (adModule && observedAdModuleEl !== adModule) {
      if (adModuleObserver) adModuleObserver.disconnect();
      observedAdModuleEl = adModule;
      adModuleObserver = new MutationObserver(schedulePlayerCheck);
      adModuleObserver.observe(adModule, { childList: true, subtree: true });
    }

    handlePlayerState();
  }

  function watchForPlayerMount() {
    if (playerMountObserver) return;
    if ((window.location.pathname || "").indexOf("/watch") !== 0) return;
    var target = document.body || document.documentElement;
    if (!target) return;
    playerMountObserver = new MutationObserver(function () {
      var playerEl = document.getElementById("movie_player") || document.querySelector(".html5-video-player");
      if (playerEl) {
        playerMountObserver.disconnect();
        playerMountObserver = null;
        attachPlayerObserver();
      }
    });
    playerMountObserver.observe(target, { childList: true, subtree: true });
  }

  function detachPlayerObserver() {
    if (playerObserver) {
      playerObserver.disconnect();
      playerObserver = null;
    }
    if (adModuleObserver) {
      adModuleObserver.disconnect();
      adModuleObserver = null;
    }
    if (playerMountObserver) {
      playerMountObserver.disconnect();
      playerMountObserver = null;
    }
    observedPlayerEl = null;
    observedAdModuleEl = null;
  }

  // --- Layer E: Anti-adblock enforcement handling ---

  function observePopupContainer() {
    if (popupObserver) return;
    var attach = function () {
      var container = document.querySelector("ytd-popup-container");
      if (!container) return false;
      popupObserver = new MutationObserver(function () {
        setTimeout(checkAntiAdblockPrompt, 80);
      });
      popupObserver.observe(container, { childList: true, subtree: false });
      return true;
    };
    if (!attach()) {
      document.addEventListener("DOMContentLoaded", attach, { once: true });
    }
  }

  function findAntiAdblockElement() {
    var sels = DATA.ANTI_ADBLOCK_SELECTORS || [];
    for (var i = 0; i < sels.length; i++) {
      try {
        var el = document.querySelector(sels[i]);
        if (el && el.offsetHeight > 0) return el;
      } catch (_) {}
    }
    return null;
  }

  function checkAntiAdblockPrompt() {
    if (!currentSettings || !isEffectiveActive(currentSettings)) return;
    var el = findAntiAdblockElement();
    if (!el || el.dataset.ytcfHandled === "1") return;
    el.dataset.ytcfHandled = "1";

    var dismissBtn = findVisibleButton(DATA.ANTI_ADBLOCK_DISMISS_SELECTORS || [], document);
    if (dismissBtn) {
      try {
        dismissBtn.click();
      } catch (_) {}
      setTimeout(function () {
        var video = getMainVideo(observedPlayerEl);
        if (video && video.paused) {
          try {
            var p = video.play();
            if (p && typeof p.catch === "function") p.catch(function () {});
          } catch (_) {}
        }
      }, 150);
    }

    setTimeout(function () {
      var stillBlocked = !!findAntiAdblockElement();
      if (stillBlocked && !antiAdblockNoticedThisSession) {
        antiAdblockNoticedThisSession = true;
        showCalmAntiAdblockNotice();
      }
    }, 550);
  }

  function showCalmAntiAdblockNotice() {
    if (document.getElementById("ytcf-adblock-notice")) return;
    var host = document.body || document.documentElement;
    if (!host) return;

    var box = document.createElement("div");
    box.id = "ytcf-adblock-notice";
    box.className = "ytcf-adblock-notice";
    box.setAttribute("role", "status");

    var text = document.createElement("div");
    text.textContent = "YouTube is displaying an ad-blocker notice on this video. You can pause ProTube's ad blocker for this session if playback is blocked.";
    box.appendChild(text);

    var actions = document.createElement("div");
    actions.className = "ytcf-adblock-notice-actions";

    var pauseBtn = document.createElement("button");
    pauseBtn.type = "button";
    pauseBtn.className = "ytcf-adblock-notice-btn";
    pauseBtn.textContent = "Pause for this session";
    pauseBtn.addEventListener("click", function () {
      sessionPaused = true;
      if (currentSettings) applySettings(currentSettings);
      if (box.parentNode) box.parentNode.removeChild(box);
    });

    var dismissBtn = document.createElement("button");
    dismissBtn.type = "button";
    dismissBtn.className = "ytcf-adblock-notice-btn ghost";
    dismissBtn.textContent = "Dismiss";
    dismissBtn.addEventListener("click", function () {
      if (box.parentNode) box.parentNode.removeChild(box);
    });

    actions.appendChild(pauseBtn);
    actions.appendChild(dismissBtn);
    box.appendChild(actions);
    host.appendChild(box);
  }

  init();

  return {
    applySettings: applySettings,
    onNavigate: onNavigate,
    isChannelAllowlisted: isChannelAllowlisted,
    isSessionPaused: function () { return sessionPaused; }
  };
})();
