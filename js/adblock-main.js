/**
 * Layer C: Player-response & initial-data pruning in the MAIN world.
 * Runs at document_start on youtube.com. Fail-open: never throws into page code.
 * Also exportable in Node for unit testing pruneAdFields().
 */
(function (root) {
  "use strict";

  var isNode = typeof module !== "undefined" && !!module.exports;
  var DATA = isNode ? require("./adblock-data.js") : root.YTFeedAdblockData;

  // Remove temporary global from MAIN world window immediately so page scope stays clean.
  if (!isNode && root && typeof root === "object") {
    try {
      delete root.YTFeedAdblockData;
    } catch (_) {}
  }

  if (!DATA) return;

  var THRESHOLDS = DATA.THRESHOLDS || {};
  var MAX_DEPTH = THRESHOLDS.MAX_PRUNE_DEPTH || 32;
  var MAX_NODES = THRESHOLDS.MAX_PRUNE_NODES || 50000;
  var STALL_TIMEOUT_MS = THRESHOLDS.STALL_TIMEOUT_MS || 8000;
  var SESSION_CB_KEY = THRESHOLDS.SESSION_CB_KEY || "ytcf_adblock_cb_disabled";
  var SESSION_PREF_HINT_KEY = THRESHOLDS.SESSION_PREF_HINT_KEY || "ytcf_adblock_pref_hint";

  var AD_KEY_MAP = Object.create(null);
  (DATA.AD_RESPONSE_KEYS || []).forEach(function (k) {
    AD_KEY_MAP[k] = true;
  });

  var PLAYER_AD_KEY_MAP = {
    adPlacements: true,
    playerAds: true,
    adSlots: true,
    adBreakHeartbeatParams: true,
    adBreakParams: true,
    playerLegacyDesktopWatchAdsRenderer: true,
    instreamVideoAdRenderer: true,
    linearAdSequenceRenderer: true
  };

  function canMutateObject(obj) {
    if (!obj || typeof obj !== "object") return false;
    try {
      if (Object.isFrozen(obj) || Object.isSealed(obj) || !Object.isExtensible(obj)) {
        return false;
      }
    } catch (_) {
      return false;
    }
    return true;
  }

  function canDeleteKey(obj, key) {
    if (!canMutateObject(obj)) return false;
    try {
      var desc = Object.getOwnPropertyDescriptor(obj, key);
      return !desc || desc.configurable !== false;
    } catch (_) {
      return false;
    }
  }

  /**
   * Recursively remove YouTube ad fields from a parsed JSON object/array in-place.
   * Returns the exact input reference untouched if no ad keys are found or if frozen.
   */
  function pruneAdFields(rootObj, statsOut) {
    if (!rootObj || typeof rootObj !== "object") return rootObj;
    var stats = statsOut && typeof statsOut === "object"
      ? statsOut
      : { prunedCount: 0, hadPlayerAd: false };
    if (typeof stats.prunedCount !== "number") stats.prunedCount = 0;
    if (typeof stats.hadPlayerAd !== "boolean") stats.hadPlayerAd = false;

    var seen = typeof WeakSet !== "undefined" ? new WeakSet() : null;
    var visitedNodes = 0;

    function walk(node, depth) {
      if (!node || typeof node !== "object") return false;
      if (depth > MAX_DEPTH || visitedNodes >= MAX_NODES) return false;
      if (seen) {
        if (seen.has(node)) return false;
        seen.add(node);
      }
      visitedNodes++;

      if (Array.isArray(node)) {
        var mutableArr = canMutateObject(node);
        for (var i = node.length - 1; i >= 0; i--) {
          var item = node[i];
          if (item && typeof item === "object") {
            var becameEmptyAd = walk(item, depth + 1);
            if (becameEmptyAd && mutableArr) {
              try {
                node.splice(i, 1);
              } catch (_) {}
            }
          }
        }
        return false;
      }

      var keys;
      try {
        keys = Object.keys(node);
      } catch (_) {
        return false;
      }
      var hadOwnKeys = keys.length > 0;
      var removedAd = false;
      var mutableObj = canMutateObject(node);

      for (var kIdx = 0; kIdx < keys.length; kIdx++) {
        var key = keys[kIdx];
        if (AD_KEY_MAP[key] === true) {
          if (mutableObj && canDeleteKey(node, key)) {
            try {
              delete node[key];
              stats.prunedCount++;
              removedAd = true;
              if (PLAYER_AD_KEY_MAP[key] === true) {
                stats.hadPlayerAd = true;
              }
            } catch (_) {}
          }
        } else {
          var val;
          try {
            val = node[key];
          } catch (_) {
            val = null;
          }
          if (val && typeof val === "object") {
            var childEmptyAd = walk(val, depth + 1);
            if (childEmptyAd && mutableObj && canDeleteKey(node, key)) {
              try {
                delete node[key];
                removedAd = true;
              } catch (_) {}
            }
          }
        }
      }

      if (hadOwnKeys && removedAd) {
        try {
          return Object.keys(node).length === 0;
        } catch (_) {
          return false;
        }
      }
      return false;
    }

    try {
      walk(rootObj, 0);
    } catch (_) {}

    return rootObj;
  }

  if (isNode) {
    module.exports = {
      pruneAdFields: pruneAdFields,
      AD_KEY_MAP: AD_KEY_MAP
    };
    return;
  }

  // --- Browser MAIN-world runtime below ---

  if (typeof window === "undefined" || !window.location) return;
  if (!/(^|\.)youtube\.com$/i.test(window.location.hostname || "")) return;
  if (window.__protubeAdblockMainInstalled) return;
  try {
    Object.defineProperty(window, "__protubeAdblockMainInstalled", {
      value: true,
      configurable: false,
      enumerable: false
    });
  } catch (_) {}

  var enabled = true;
  var layerCEnabled = true;
  var allowlisted = false;
  var circuitBroken = false;
  var prunedOnCurrentPage = false;
  var stallTimer = 0;
  var stallWatchHref = "";

  try {
    if (window.sessionStorage && window.sessionStorage.getItem(SESSION_CB_KEY) === "1") {
      circuitBroken = true;
    }
    if (window.sessionStorage && window.sessionStorage.getItem(SESSION_PREF_HINT_KEY) === "0") {
      enabled = false;
    }
  } catch (_) {}

  function isPruningActive() {
    return enabled && layerCEnabled && !allowlisted && !circuitBroken;
  }

  function notifyIsolated(type, extra) {
    try {
      var msg = { __protube: "adblock-event", type: type };
      if (extra && typeof extra === "object") {
        if (typeof extra.count === "number") msg.count = extra.count;
        if (typeof extra.reason === "string") msg.reason = extra.reason;
      }
      window.postMessage(msg, window.location.origin);
    } catch (_) {}
  }

  function tripCircuitBreaker(reason) {
    if (circuitBroken) return;
    circuitBroken = true;
    clearTimeout(stallTimer);
    stallTimer = 0;
    try {
      if (window.sessionStorage) {
        window.sessionStorage.setItem(SESSION_CB_KEY, "1");
      }
    } catch (_) {}
    try {
      console.debug("[ProTube Adblock] Circuit breaker tripped (" + reason + "); player-response pruning disabled for this tab session.");
    } catch (_) {}
    notifyIsolated("circuit-breaker", { reason: String(reason || "stall") });
  }

  function hasVisiblePlayerError() {
    var sels = DATA.PLAYER_ERROR_SELECTORS || [];
    for (var i = 0; i < sels.length; i++) {
      try {
        var el = document.querySelector(sels[i]);
        if (el && el.offsetHeight > 0 && (el.textContent || "").trim().length > 0) {
          return true;
        }
      } catch (_) {}
    }
    return false;
  }

  function startStallMonitor() {
    if (circuitBroken || !prunedOnCurrentPage) return;
    var href = window.location.href;
    if (stallTimer && stallWatchHref === href) return;
    clearTimeout(stallTimer);
    stallWatchHref = href;

    var initialTime = -1;
    try {
      var v0 = document.querySelector("video.html5-main-video");
      if (v0) initialTime = v0.currentTime;
    } catch (_) {}

    stallTimer = setTimeout(function () {
      stallTimer = 0;
      if (circuitBroken || !prunedOnCurrentPage) return;
      if (window.location.href !== href) return;
      if ((window.location.pathname || "").indexOf("/watch") !== 0) return;

      try {
        if (hasVisiblePlayerError()) {
          tripCircuitBreaker("player-error");
          return;
        }
        var video = document.querySelector("video.html5-main-video");
        if (!video) return;
        if (video.error) {
          tripCircuitBreaker("media-error");
          return;
        }
        if (
          document.visibilityState === "visible" &&
          !video.paused &&
          !video.ended &&
          video.readyState < 2 &&
          video.currentTime === initialTime
        ) {
          tripCircuitBreaker("playback-stall");
        }
      } catch (_) {}
    }, STALL_TIMEOUT_MS);
  }

  function mightContainAdKey(text) {
    if (typeof text !== "string" || text.length < 40) return false;
    return (
      text.indexOf("ad") !== -1 ||
      text.indexOf("Ad") !== -1 ||
      text.indexOf("Promo") !== -1 ||
      text.indexOf("Banner") !== -1
    );
  }

  function isPlayerResponseLike(obj) {
    return !!(obj && typeof obj === "object" && (obj.streamingData || obj.videoDetails || obj.playabilityStatus));
  }

  function handlePrunedObject(obj, textHint) {
    if (!obj || typeof obj !== "object" || !isPruningActive()) return;
    if (typeof textHint === "string" && !mightContainAdKey(textHint)) return;
    var stats = { prunedCount: 0, hadPlayerAd: false };
    pruneAdFields(obj, stats);
    if (stats.prunedCount > 0) {
      if (stats.hadPlayerAd || isPlayerResponseLike(obj)) {
        prunedOnCurrentPage = true;
        startStallMonitor();
      }
      notifyIsolated("pruned", { count: 1 });
    }
  }

  function shouldInspectUrl(url) {
    if (!url || typeof url !== "string") return false;
    var patterns = DATA.PRUNE_ENDPOINT_PATTERNS || [];
    for (var i = 0; i < patterns.length; i++) {
      if (url.indexOf(patterns[i]) !== -1) return true;
    }
    return false;
  }

  // Receive validated config from isolated content script (adblock.js)
  window.addEventListener("message", function (event) {
    if (!event || event.source !== window) return;
    if (event.origin !== window.location.origin) return;
    var d = event.data;
    if (!d || typeof d !== "object" || d.__protube !== "adblock-config") return;
    if (typeof d.enabled === "boolean") enabled = d.enabled;
    if (typeof d.layerC === "boolean") layerCEnabled = d.layerC;
    if (typeof d.allowlisted === "boolean") allowlisted = d.allowlisted;
    if (d.resetCircuitBreaker === true) {
      circuitBroken = false;
      try {
        if (window.sessionStorage) window.sessionStorage.removeItem(SESSION_CB_KEY);
      } catch (_) {}
    }
  });

  window.addEventListener("yt-navigate-start", function () {
    prunedOnCurrentPage = false;
    clearTimeout(stallTimer);
    stallTimer = 0;
  });

  // Listen for native <video> error events during pruned playback
  document.addEventListener(
    "error",
    function (event) {
      if (!prunedOnCurrentPage || circuitBroken) return;
      var target = event && event.target;
      if (target && target.tagName === "VIDEO" && target.classList && target.classList.contains("html5-main-video")) {
        tripCircuitBreaker("video-element-error");
      }
    },
    true
  );

  // 1. Hook JSON.parse
  try {
    var origJsonParse = JSON.parse;
    var patchedParse = function parse(text, reviver) {
      var parsed = origJsonParse.apply(this, arguments);
      try {
        if (parsed && typeof parsed === "object" && isPruningActive()) {
          handlePrunedObject(parsed, typeof text === "string" ? text : null);
        }
      } catch (_) {}
      return parsed;
    };
    try {
      Object.defineProperty(patchedParse, "length", { value: origJsonParse.length, configurable: true });
    } catch (_) {}
    JSON.parse = patchedParse;
  } catch (_) {}

  // 2. Hook Response.prototype.json for player / next / browse / search endpoints
  try {
    if (typeof Response !== "undefined" && Response.prototype && typeof Response.prototype.json === "function") {
      var origResponseJson = Response.prototype.json;
      var patchedResponseJson = function json() {
        var promise = origResponseJson.apply(this, arguments);
        var url = "";
        try {
          url = this && typeof this.url === "string" ? this.url : "";
        } catch (_) {}
        if (!isPruningActive() || !shouldInspectUrl(url)) {
          return promise;
        }
        return promise.then(function (data) {
          try {
            if (data && typeof data === "object" && isPruningActive()) {
              handlePrunedObject(data, null);
            }
          } catch (_) {}
          return data;
        });
      };
      try {
        Object.defineProperty(patchedResponseJson, "length", { value: origResponseJson.length, configurable: true });
      } catch (_) {}
      Response.prototype.json = patchedResponseJson;
    }
  } catch (_) {}

  // 3. Intercept inline initial-data globals (ytInitialPlayerResponse, ytInitialData)
  (DATA.INITIAL_DATA_VARS || []).forEach(function (varName) {
    try {
      var existingVal = window[varName];
      if (existingVal && typeof existingVal === "object" && isPruningActive()) {
        handlePrunedObject(existingVal, null);
      }
      var desc = Object.getOwnPropertyDescriptor(window, varName);
      if (desc && desc.configurable === false) return;

      var storedVal = existingVal;
      Object.defineProperty(window, varName, {
        configurable: true,
        enumerable: true,
        get: function () {
          return storedVal;
        },
        set: function (nextVal) {
          try {
            if (nextVal && typeof nextVal === "object" && isPruningActive()) {
              handlePrunedObject(nextVal, null);
            }
          } catch (_) {}
          storedVal = nextVal;
        }
      });
    } catch (_) {}
  });
})(typeof globalThis !== "undefined" ? globalThis : this);
