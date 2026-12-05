# YouTube Ad Blocker Internals

ProTube's YouTube Ad Blocker is a **100% local, zero-telemetry, 5-layer** system. Every selector, JSON key, threshold, and DNR rule ships inside the extension package—nothing is fetched from remote filter servers.

Each layer can be toggled independently (except Layer E's passive notice handling), and all layers **fail open** on error so playback and existing ProTube features remain intact.

---

## Layer Overview

### Layer A — Cosmetic Hiding (`css/content.css`, `js/adblock-data.js`)
- Gated by `html.ytcf-block-ads` (and `html.ytcf-block-ads.ytcf-hide-shopping` for merch/product shelves).
- Hides masthead/banner ads, in-feed `ytd-ad-slot-renderer` cards, promoted search/sidebar cards, player overlay ads/badges, companion ads, and Premium promo mealbars while collapsing empty gaps (`height: 0; margin: 0; padding: 0`).
- Avoids overly broad selectors like `[class*="ad"]` (enforced by `tests/adblock.test.js`).
- `js/adblock.js` marks newly hidden ad elements once (`data-ytcf-ad-counted="1"`) to update local weekly/total counters in batches.

### Layer B — Network Blocking (`rules/ads.json`, `js/background.js`)
- Static Manifest V3 `declarativeNetRequest` ruleset (`ads_rules`) with 14 rules scoped strictly via `"initiatorDomains": ["youtube.com"]`.
- Blocks third-party ad networks (`doubleclick.net`, `googlesyndication.com`, `googleadservices.com`, `2mdn.net`, `adservice.google.com`) and YouTube first-party ad/tracking paths (`/pagead/`, `/api/stats/ads`, `/ptracking`, `/get_midroll_info`, `/pcs/activeview`, `/youtubei/v1/ad/`, `/youtubei/v1/log_ad_`).
- Explicitly avoids blocking `googlevideo.com`, `i.ytimg.com`, `/api/stats/watchtime`, `/api/stats/playback`, `/api/stats/qoe`, `/api/timedtext`, and `/youtubei/v1/{player,next,browse,search}`.
- Synced on startup, install, and `SAVE_SETTINGS` via `chrome.declarativeNetRequest.updateEnabledRulesets`.
- When watching a channel on **Support Creators (Allowlist)**, `js/background.js` installs a per-tab session `allow` rule via `updateSessionRules` (feature-detected) using `sender.tab.id`.

### Layer C — Player-Response Pruning (`js/adblock-main.js`)
- Declared in `manifest.json` with `"world": "MAIN"` and `"run_at": "document_start"`.
- Loads `js/adblock-data.js`, captures `YTFeedAdblockData`, and deletes `window.YTFeedAdblockData` so page scope stays clean.
- Hooks:
  - `JSON.parse` (with fast pre-filter on raw JSON string before walking objects)
  - `Response.prototype.json` (filtered to YouTube player/next/browse/search/get_watch URLs)
  - `window.ytInitialPlayerResponse` and `window.ytInitialData` descriptors
- `pruneAdFields()` recursively deletes keys listed in `AD_RESPONSE_KEYS` (`adPlacements`, `playerAds`, `adSlots`, `adBreakHeartbeatParams`, `adSlotRenderer`, etc.) and splices empty ad-only wrapper items from arrays. Clean objects return the **exact same reference untouched**; frozen/sealed objects and depth/node caps (`MAX_PRUNE_DEPTH = 32`, `MAX_PRUNE_NODES = 50000`) never throw.
- **Circuit Breaker:** If a visible player error (`.ytp-error`, `ytd-player-error-message-renderer`), `<video>` `error`, or an `8000ms` playback stall occurs after player-response pruning, pruning disables itself for the current page load and tab session (`sessionStorage` key `ytcf_adblock_cb_disabled`).

### Layer D — Playback Fallback (`js/adblock.js`)
- Scoped `MutationObserver` watching `#movie_player` (`class` attribute only) and `.ytp-ad-module` (`childList`)—zero overhead during normal playback.
- When `ad-showing` or `ad-interrupting` is active: clicks visible Skip buttons first; otherwise saves `{ muted, volume, playbackRate }`, mutes, seeks to the end of finite ads, and raises `playbackRate` (`16`, fallback `4`) as a last resort, restoring the user's exact state once the ad ends.

### Layer E — Anti-Adblock Prompt Handling (`js/adblock.js`)
- Detects `ytd-enforcement-message-view-model` dialogs via `ANTI_ADBLOCK_SELECTORS`, attempts one-shot dismissal via `ANTI_ADBLOCK_DISMISS_SELECTORS`, and resumes playback if paused.
- If playback remains blocked, shows at most one calm `.ytcf-adblock-notice` per session offering **Pause for this session** and **Dismiss**. Uses zero fingerprint spoofing.

---

## How to Patch When YouTube Changes

1. **Cosmetic selectors, JSON keys, and thresholds:** edit [`js/adblock-data.js`](../js/adblock-data.js). Keep `COSMETIC_SELECTORS` and `SHOPPING_SELECTORS` mirrored under `html.ytcf-block-ads` / `html.ytcf-block-ads.ytcf-hide-shopping` in [`css/content.css`](../css/content.css).
2. **Network rules:** edit [`rules/ads.json`](../rules/ads.json) (keep only `id`, `priority`, `action`, `condition`—Chrome rejects custom comment fields in DNR JSON) and document every rule ID in `DNR_RULES_DOC` inside [`js/adblock-data.js`](../js/adblock-data.js).
3. Run the verification suite:

```bash
node tests/adblock.test.js
python scripts/validate_extension.py
```

---

## Known Limitations

- YouTube updates its ad delivery, server-side ad insertion (SSAI), and anti-adblock checks frequently. Because ProTube ships all rules inside the package without remote lists, some ads may appear until an extension update ships.
- Local counters track ads removed/skipped by page-level layers (A, C, D); Layer B browser-level DNR blocks happen silently inside the browser (`declarativeNetRequestFeedback` is not requested).
- Firefox compatibility targets **Firefox 140+** (`strict_min_version: "140.0"`), which supports `"world": "MAIN"` and MV3 `declarativeNetRequest`.
