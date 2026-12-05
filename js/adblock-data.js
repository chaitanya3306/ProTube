/**
 * Data definitions for ProTube Ad Blocker (selectors, JSON keys, thresholds, rule docs).
 * Keep all brittle YouTube ad signatures here so updates take one edit.
 * Loaded in BOTH MAIN world (before adblock-main.js) and ISOLATED world / Node tests.
 */
(function (root) {
  "use strict";

  var HTML_CLASS_BLOCK_ADS = "ytcf-block-ads";
  var HTML_CLASS_HIDE_SHOPPING = "ytcf-hide-shopping";

  // Cosmetic selectors gated by html.ytcf-block-ads in css/content.css.
  // Never use broad substring patterns like [class*="ad"] or [id*="ad"].
  var COSMETIC_SELECTORS = [
    // Masthead & top banner ads
    "ytd-masthead-ad-v3-renderer",
    "#masthead-ad",
    "ytd-banner-promo-renderer",
    "ytd-statement-banner-renderer",
    "ytd-video-masthead-ad-v3-renderer",

    // In-feed ad renderers, ad slots & promoted video cards
    "ytd-ad-slot-renderer",
    "ad-slot-renderer",
    "ytd-in-feed-ad-layout-renderer",
    "ytd-display-ad-renderer",
    "ytd-promoted-sparkles-web-renderer",
    "ytd-promoted-sparkles-text-search-renderer",
    "ytd-promoted-video-renderer",
    "ytd-compact-promoted-video-renderer",
    "ytd-search-pyv-renderer",
    "ytd-brand-video-shelf-renderer",
    "ytd-brand-video-singleton-renderer",
    "ytm-promoted-sparkles-web-renderer",
    "ytd-rich-item-renderer:has(> #content > ytd-ad-slot-renderer)",
    "ytd-rich-item-renderer:has(ytd-ad-slot-renderer)",
    "ytd-rich-section-renderer:has(> #content > ytd-statement-banner-renderer)",
    "ytd-rich-section-renderer:has(> #content > ytd-brand-video-shelf-renderer)",
    "ytd-item-section-renderer:has(> #contents > ytd-ad-slot-renderer:only-child)",

    // Player overlay ads & ad badges (keep skip buttons clickable/visible if fallback runs)
    ".ytp-ad-overlay-container",
    ".ytp-ad-overlay-slot",
    ".ytp-ad-image-overlay",
    ".ytp-ad-text-overlay",
    ".ytp-ad-player-overlay-flyout-cta",
    ".ytp-ad-action-interstitial",
    ".ytp-ad-badge",
    ".ytp-ad-simple-ad-badge",
    ".ytp-ad-visit-advertiser-button",

    // Companion / sidebar ads
    "#player-ads",
    "ytd-companion-slot-renderer",
    "ytd-action-companion-ad-renderer",
    "ytd-player-legacy-desktop-watch-ads-renderer",
    "ytm-companion-ad-renderer",
    "#watch-channel-brand-div",

    // Upsell / Premium promo banners & dialogs
    "ytd-mealbar-promo-renderer",
    "yt-mealbar-promo-renderer",
    "ytd-primetime-promo-renderer",
    "ytd-popup-container tp-yt-paper-dialog:has(ytd-mealbar-promo-renderer)"
  ];

  // Shopping / product shelves under videos (gated by html.ytcf-block-ads.ytcf-hide-shopping)
  var SHOPPING_SELECTORS = [
    "ytd-merch-shelf-renderer",
    "ytd-product-shelf-renderer",
    "ytm-product-shelf-renderer",
    "ytd-horizontal-card-list-renderer:has(ytd-product-card-renderer)",
    "#shopping-timely-shelf",
    "ytd-engagement-panel-section-list-renderer[target-id=\"shopping_panel_for_watch\"]"
  ];

  // Keys pruned from YouTube player / next / browse / search JSON responses (Layer C)
  var AD_RESPONSE_KEYS = [
    "adPlacements",
    "playerAds",
    "adSlots",
    "adBreakHeartbeatParams",
    "adBreakParams",
    "playerLegacyDesktopWatchAdsRenderer",
    "adPlacementRenderer",
    "adBreakServiceRenderer",
    "playerAdParams",
    "instreamVideoAdRenderer",
    "linearAdSequenceRenderer",
    "adSlotRenderer",
    "inFeedAdLayoutRenderer",
    "displayAdRenderer",
    "promotedSparklesWebRenderer",
    "promotedSparklesTextSearchRenderer",
    "promotedVideoRenderer",
    "compactPromotedVideoRenderer",
    "searchPyvRenderer",
    "videoMastheadAdV3Renderer",
    "mastheadAdV3Renderer",
    "actionCompanionAdRenderer",
    "companionAdRenderer",
    "statementBannerRenderer",
    "bannerPromoRenderer",
    "mealbarPromoRenderer",
    "primetimePromoRenderer",
    "brandVideoShelfRenderer",
    "brandVideoSingletonRenderer",
    "adInfoRenderer",
    "adLayoutMetadata"
  ];

  // Endpoints inspected by Response.prototype.json hook
  var PRUNE_ENDPOINT_PATTERNS = [
    "/youtubei/v1/player",
    "/youtubei/v1/next",
    "/youtubei/v1/browse",
    "/youtubei/v1/search",
    "/youtubei/v1/get_watch",
    "/watch?"
  ];

  var INITIAL_DATA_VARS = [
    "ytInitialPlayerResponse",
    "ytInitialData"
  ];

  // Layer D: playback fallback indicators & selectors
  var PLAYER_AD_CLASSES = [
    "ad-showing",
    "ad-interrupting"
  ];

  var SKIP_BUTTON_SELECTORS = [
    ".ytp-ad-skip-button",
    ".ytp-ad-skip-button-modern",
    ".ytp-skip-ad-button",
    "button.ytp-ad-skip-button-slot",
    ".ytp-ad-skip-button-container button"
  ];

  var OVERLAY_CLOSE_SELECTORS = [
    ".ytp-ad-overlay-close-button",
    ".ytp-ad-overlay-close-container button"
  ];

  // Layer E: YouTube anti-adblock enforcement popup selectors
  var ANTI_ADBLOCK_SELECTORS = [
    "ytd-enforcement-message-view-model",
    "tp-yt-paper-dialog:has(ytd-enforcement-message-view-model)",
    "yt-playability-error-supported-renderers:has(ytd-enforcement-message-view-model)"
  ];

  var ANTI_ADBLOCK_DISMISS_SELECTORS = [
    "ytd-enforcement-message-view-model #dismiss-button button",
    "ytd-enforcement-message-view-model button[aria-label=\"Close\"]",
    "tp-yt-paper-dialog:has(ytd-enforcement-message-view-model) #dismiss-button button",
    "tp-yt-paper-dialog:has(ytd-enforcement-message-view-model) button[aria-label=\"Close\"]"
  ];

  var PLAYER_ERROR_SELECTORS = [
    ".ytp-error",
    "ytd-player-error-message-renderer"
  ];

  var CHANNEL_LINK_SELECTORS = [
    "#owner ytd-channel-name a[href]",
    "ytd-video-owner-renderer a.yt-simple-endpoint[href]",
    "ytm-slim-owner-renderer a[href]"
  ];

  var THRESHOLDS = {
    STALL_TIMEOUT_MS: 8000,
    FALLBACK_PLAYBACK_RATE: 16,
    SAFE_PLAYBACK_RATE: 4,
    MAX_PRUNE_DEPTH: 32,
    MAX_PRUNE_NODES: 50000,
    SESSION_CB_KEY: "ytcf_adblock_cb_disabled",
    SESSION_PREF_HINT_KEY: "ytcf_adblock_pref_hint"
  };

  // Documentation for rules/ads.json (DNR static rules reject non-standard fields)
  var DNR_RULES_DOC = {
    1: "Block DoubleClick ad-serving and tracking requests initiated from youtube.com",
    2: "Block Google Syndication display ad requests initiated from youtube.com",
    3: "Block Google AdServices conversion and click tracking initiated from youtube.com",
    4: "Block 2mdn.net rich-media and video ad creative assets initiated from youtube.com",
    5: "Block adservice.google.com ad configuration pings initiated from youtube.com",
    6: "Block YouTube first-party /pagead/ ad impression and interaction pings",
    7: "Block YouTube /api/stats/ads ad-stat pings (preserves /api/stats/playback and /watchtime)",
    8: "Block YouTube /ptracking ad view tracking pings",
    9: "Block YouTube legacy /get_midroll_info ad metadata requests",
    10: "Block YouTube /pcs/activeview viewability pings",
    11: "Block google.com/pagead/ requests initiated from youtube.com",
    12: "Block google.com/pcs/activeview pings initiated from youtube.com",
    13: "Block InnerTube /youtubei/v1/ad/ ad-only endpoints",
    14: "Block InnerTube /youtubei/v1/log_ad_ ad-logging endpoints"
  };

  var DATA = {
    HTML_CLASS_BLOCK_ADS: HTML_CLASS_BLOCK_ADS,
    HTML_CLASS_HIDE_SHOPPING: HTML_CLASS_HIDE_SHOPPING,
    COSMETIC_SELECTORS: COSMETIC_SELECTORS,
    SHOPPING_SELECTORS: SHOPPING_SELECTORS,
    AD_RESPONSE_KEYS: AD_RESPONSE_KEYS,
    PRUNE_ENDPOINT_PATTERNS: PRUNE_ENDPOINT_PATTERNS,
    INITIAL_DATA_VARS: INITIAL_DATA_VARS,
    PLAYER_AD_CLASSES: PLAYER_AD_CLASSES,
    SKIP_BUTTON_SELECTORS: SKIP_BUTTON_SELECTORS,
    OVERLAY_CLOSE_SELECTORS: OVERLAY_CLOSE_SELECTORS,
    ANTI_ADBLOCK_SELECTORS: ANTI_ADBLOCK_SELECTORS,
    ANTI_ADBLOCK_DISMISS_SELECTORS: ANTI_ADBLOCK_DISMISS_SELECTORS,
    PLAYER_ERROR_SELECTORS: PLAYER_ERROR_SELECTORS,
    CHANNEL_LINK_SELECTORS: CHANNEL_LINK_SELECTORS,
    THRESHOLDS: THRESHOLDS,
    DNR_RULES_DOC: DNR_RULES_DOC
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = DATA;
  } else {
    root.YTFeedAdblockData = DATA;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
