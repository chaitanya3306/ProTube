# ProTube Architecture

All runtime code in ProTube is **dependency-free vanilla JavaScript** targeting **Manifest V3** (Chromium service worker + Firefox 140+ event page), with no bundler or build step.

## File Layout

```text
ProTube/
├── manifest.json             # Manifest V3 config, permissions, content scripts, DNR ruleset
├── popup.html                # Toolbar quick controls & 25m focus session timer
├── options.html              # Settings UI, 1-click starter packs, Ads section, JSON backup
├── PRIVACY.md                # Privacy policy (100% local, zero telemetry)
├── SECURITY.md               # Private vulnerability reporting policy
├── STORE_LISTING.md          # Store submission copy and permission justifications
├── rules/
│   └── ads.json              # Static declarativeNetRequest ruleset scoped to youtube.com
├── css/
│   ├── content.css           # Home overlay, Zen Mode, Watch Shield & Layer A ad-hiding rules
│   ├── options.css           # Settings page styling
│   └── popup.css             # Popup styling
├── js/
│   ├── constants.js          # Defaults, keyword sets, weights, CLICKBAIT_DATA, message types
│   ├── presets.js            # Curated starter RSS channels & 1-click preset packs
│   ├── storage.js            # chrome.storage.sync & chrome.storage.local wrappers
│   ├── youtube-api.js        # YouTube Data API v3 client + official Atom RSS XML parser
│   ├── clickbait.js          # 5-layer Clickbait & Value Detection engine
│   ├── scoring.js            # Quality/relevance scoring, calm titles, batch rotation
│   ├── adblock-data.js       # Ad-blocker CSS selectors, JSON keys, thresholds, rule docs
│   ├── adblock-main.js       # MAIN-world player-response pruning & circuit breaker
│   ├── adblock.js            # Isolated-world adblock layers, allowlist, fallback & notice UI
│   ├── background.js         # Service worker / event page (feed pool, DNR sync, stats)
│   ├── content.js            # Home overlay, card actions, watch shield & watch timer
│   ├── options.js            # Options page controller, quota estimator, backup import/export
│   └── popup.js              # Popup quick toggles & live status
├── scripts/
│   ├── validate_extension.py # Validates manifest.json, assets, permissions, and rules/ads.json
│   ├── package_extension.py  # Builds Chromium ZIP (dist/protube-vX.Y.Z-store.zip)
│   └── package_firefox.py    # Builds Firefox ZIP (dist/protube-vX.Y.Z-firefox.zip)
└── tests/
    ├── clickbait.test.js     # Clickbait & scoring unit/holdout test suite
    └── adblock.test.js       # Pruning, selector safety, and DNR ruleset test suite
```

---

## Settings & State Flow

1. **Defaults & Storage**: [`js/constants.js`](../js/constants.js) defines `defaultSettings()`, merged with user overrides in `chrome.storage.sync` by [`js/storage.js`](../js/storage.js). Large or transient state (feed pool, active cache, history, Saved Queue, stats, learned feedback) lives in `chrome.storage.local`.
2. **Mutations**: [`js/popup.js`](../js/popup.js) and [`js/options.js`](../js/options.js) send `SAVE_SETTINGS` to [`js/background.js`](../js/background.js), which writes to `sync`, clears the cached feed, and synchronizes the Layer B DNR ruleset.
3. **Content Script Sync**: At `document_start`, [`js/content.js`](../js/content.js) and [`js/adblock.js`](../js/adblock.js) apply optimistic `<html>` shield classes (`yt-hide-*`, `ytcf-block-ads`) to prevent layout flash, then reconcile against `YTFeedStorage.getSettings()` on boot, `chrome.storage.onChanged`, and YouTube SPA navigation (`yt-navigate-finish`, `yt-page-data-updated`, `popstate`).
4. **MAIN ↔ ISOLATED Bridge**: Because [`js/adblock-main.js`](../js/adblock-main.js) runs in `"world": "MAIN"` without `chrome.*` APIs, [`js/adblock.js`](../js/adblock.js) pushes validated config updates via `window.postMessage` (`event.source === window`, `event.origin === window.location.origin`) and treats page-origin events as untrusted.

---

## Dual-Mode Feed Pipeline

- **Starter Mode (no API key)**: `effectiveSources()` in [`js/background.js`](../js/background.js) merges user-added channels with curated channels from [`js/presets.js`](../js/presets.js) and fetches public YouTube Atom XML feeds via `YTFeedApi.fetchChannelRss()`.
- **API Mode (optional YouTube Data API v3 key)**: Rotates search strategies (`relevance`, `viewCount`, `rating`, `date`, recent windows, pagination cursors) in `fetchAndMergePool()`, enriches metadata (`duration`, `viewCount`, `likeCount`, `commentCount`), scores candidates in [`js/scoring.js`](../js/scoring.js), and serves non-repeating 24-video batches from the local pool (`MAX_POOL_SIZE = 700`).
