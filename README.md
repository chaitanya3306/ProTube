# ProTube — Productive YouTube Focus Feed

> Turn YouTube from an endless dopamine slot machine into an intentional learning and research workspace.

**ProTube** (`YT Focus Feed`) is an open-source, privacy-first Manifest V3 Chrome extension that replaces YouTube's algorithmic homepage with a **quality-scored, non-repeating feed of your chosen domains**, paired with a **Zen Search Mode** and a full **Watch-Page Distraction Shield**.

---

## Why ProTube?

Most distraction blockers (like Unhook or DF Tube) simply wipe the homepage blank. ProTube goes further:

| Feature | Standard Blockers | ProTube |
| :--- | :---: | :---: |
| Hide Shorts, Trending, Watch Sidebar & End Screens | Yes | **Yes + `/shorts/` auto-redirect** |
| Collapse comments with 1-click reveal (for timestamps/links) | Some | **Yes** |
| Works out of the box with **zero API key** (Starter RSS Mode) | — | **Yes** |
| Replaces Home with a **scored feed of your domains** | No | **Yes** |
| **Non-repeating rotation** across refreshes (never the same 24 videos) | No | **Yes** |
| Built-in **Zen Mode** (search + saved queue only) | Separate tool | **1-click toggle** |
| Anti-clickbait **Calm UI** (normalize ALL-CAPS, mute thumbnails/views) | Separate extension | **Built-in** |
| Local **Watch Queue**, **Hide**, **Mute Channel**, & **25m Focus Timer** | No | **Built-in** |

---

## Key Features

### 1. Works Immediately (Starter RSS Mode) + Optional Full API Mode
- **Starter Mode (0 setup)**: Pulls recent uploads from curated high-signal educational channels matching your domains via official YouTube Atom feeds (`0` quota cost, no API key needed).
- **Full YouTube Data API v3 Mode (Optional)**: Paste your free API key in Settings to unlock full cross-YouTube topic discovery:
  - Rotates search strategies (`relevance`, `viewCount`, `rating`, `date`, recent time windows, and pagination) so **every refresh delivers fresh, top-quality videos**.
  - Scores videos locally using domain keyword matching, view count, like-to-view engagement ratio, substantive duration, recency, and category—while filtering out Shorts and off-topic noise.

### 2. Full Distraction Shield (Home & Watch Pages)
- **Watch Sidebar Blocker**: Hides `#related` ("Up Next") recommendations while watching.
- **Comments Shield**: Collapses comments behind a **"Show comments (Distraction Shield)"** button so you still have 1-click access to timestamps and code links without falling into comment threads.
- **End-Screen & Live Chat Blocker**: Removes end-screen video walls and live chat clutter.
- **Shorts Blocker + Redirect**: Hides Shorts shelves/navigation and redirects `/shorts/<id>` straight to `/watch?v=<id>`.

### 3. Calm UI, Interactive Filtering & Focus Tools
- **Domain Filter Chips & Duration Filter** (`5–15 min`, `15m+`, `45m+`) right on the homepage.
- **Card Hover Actions**: `+ Save` to your local Watch Queue, `Hide` (not interested), or `Mute` a channel permanently.
- **Calm UI Toggles**: Normalize shouting `ALL-CAPS` titles, desaturate flashy thumbnails (color on hover), or hide view counts.
- **Zen Mode & Focus Timer**: Switch to a minimalist `"What are you here to learn?"` screen, track daily YouTube watch time locally, and run 25-minute focus sessions from the toolbar popup.
- **Dark & Light Theme Support**: Automatically adapts to YouTube's active Dark or Light theme.

---

## Installation (Developer Mode)

1. Download or clone this repository:
   ```bash
   git clone https://github.com/chaitanya3306/ProTube.git
   ```
   *(Or download the ZIP from Releases and extract it.)*
2. Open Chrome and go to `chrome://extensions`.
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the `ProTube` folder.
5. Visit `https://www.youtube.com/` — **Starter Mode** works immediately!

### Optional: Enable Full Topic Discovery (60-Second API Key Setup)
1. Open [Google Cloud Console](https://console.cloud.google.com/) and create a project.
2. Enable **YouTube Data API v3** under *APIs & Services → Library*.
3. Create an API key under *APIs & Services → Credentials*.
4. Open ProTube **Settings & Presets**, paste the key, and click **Save changes**.

---

## Public distribution

ProTube builds for Chromium browsers and Firefox from one source tree:

```
python scripts/validate_extension.py
node tests/clickbait.test.js
node tests/adblock.test.js
python scripts/package_extension.py   # Chrome / Edge / Opera / Brave  -> dist/protube-vX.Y.Z-store.zip
python scripts/package_firefox.py     # Firefox                       -> dist/protube-vX.Y.Z-firefox.zip
```

Pushing a tag such as `v2.1.1` runs `.github/workflows/release.yml`, which publishes both ZIPs as a GitHub Release. See `STORE_LISTING.md` for ready-to-paste store copy.

| Store | Cost | Package |
| --- | --- | --- |
| Microsoft Edge Add-ons | Free | `-store.zip` |
| Firefox Add-ons (AMO) | Free | `-firefox.zip` |
| Opera Add-ons | Free | `-store.zip` |
| Chrome Web Store | One-time developer fee | `-store.zip` |
| GitHub Releases (manual install) | Free | either |

Edge, Opera and Brave users can also install from the stores above; Chrome users need the Chrome Web Store or Developer Mode.

## Project Architecture

```text
ProTube/
├── manifest.json        # Manifest V3 config, permissions, content scripts
├── popup.html           # Toolbar quick control center & 25m focus timer
├── options.html         # Settings, 1-click starter packs, JSON export/import
├── PRIVACY.md           # Privacy policy (100% local, zero telemetry)
├── CONTRIBUTING.md      # Local setup and PR guidelines
├── rules/
│   └── ads.json         # Static declarativeNetRequest ruleset scoped to youtube.com
├── css/
│   ├── content.css      # YouTube Home overlay, Zen Mode, Watch Shield & Ad Blocker styles
│   ├── options.css      # Settings page styling
│   └── popup.css        # Popup styling
└── js/
    ├── constants.js     # Defaults, keyword sets, weights, message types
    ├── presets.js       # Curated starter channels & 1-click preset packs
    ├── storage.js       # chrome.storage.sync & chrome.storage.local wrappers
    ├── youtube-api.js   # YouTube Data API v3 + official Atom RSS XML parser
    ├── clickbait.js     # 5-layer Clickbait & Value Detection engine
    ├── scoring.js       # Quality/relevance scoring, calm titles, batch rotation
    ├── adblock-data.js  # Ad-blocker CSS selectors, JSON keys, thresholds, rule docs
    ├── adblock-main.js  # MAIN-world player-response pruning & circuit breaker
    ├── adblock.js       # Isolated-world adblock layers, allowlist, fallback & anti-adblock UI
    ├── background.js    # MV3 service worker (pool rotation, DNR sync, stats, actions)
    ├── content.js       # Home overlay, card actions, watch shield & timer
    ├── options.js       # Options UI logic, Ads settings, backup import/export
    └── popup.js         # Popup quick toggles & live status
```

All JavaScript is dependency-free vanilla JS—no bundler, no build step required.

---

## Clickbait & Value Detection

ProTube includes a deterministic, local-first **Clickbait & Value Detection** layer (`js/clickbait.js`) that runs in `< 1 ms` per video and fails open when unsure:

1. **Layer 1 — Title Heuristics**: Checks ALL-CAPS word ratio (excluding an acronym whitelist and your domain keywords), excessive punctuation/emoji spam, curiosity-gap/hype phrases, vague pronoun hooks, and lightweight number-bait—while subtracting penalties for substantive signals (`explained`, `from scratch`, `lecture`, `paper review`, chapter timestamps).
2. **Layer 2 — Metadata Signals**: Uses available engagement ratios (like/view, comment/view, high-velocity spikes with weak engagement, RSS `starRating`, duration sanity) without penalizing missing fields in RSS mode. Trusted channels get a value bonus and skip hard rejection.
3. **Layer 3 — Title-vs-Description Coherence**: Lightly penalizes hype-heavy titles with empty or promotional-only descriptions.
4. **Layer 4 — Local Feedback Loop**: Use the **Good** / **Clickbait** buttons on any video card to nudge future channel and phrase weights in `chrome.storage.local` (exportable/importable and resettable in Settings).
5. **Layer 5 — Optional AI Judge (Off by default)**: Can be enabled in Settings with your own OpenAI API key and runtime permission for `api.openai.com` to classify only borderline videos under a strict daily call cap.

### Tuning & Testing

- All phrase lists, acronym whitelists, and sensitivity thresholds (`strict`, `balanced`, `lenient`) live as plain data in `CLICKBAIT_DATA` inside [js/constants.js](js/constants.js).
- Run the automated test suite and extension validator locally:

```bash
node tests/clickbait.test.js
node tests/adblock.test.js
python scripts/validate_extension.py
```

### Known Limitations

- In Starter (RSS) mode, YouTube Atom feeds do not include video duration or comment counts, so duration-based and comment-ratio heuristics are skipped (failing open).
- Transcripts are not fetched in v1 to avoid unstable undocumented endpoints and extra host permissions.
- Non-Latin titles skip English-specific ALL-CAPS and coherence heuristics so valuable non-English content is not falsely rejected.

---

## YouTube Ad Blocker (Local-Only, 5-Layer Architecture)

ProTube includes a toggleable (default ON) YouTube Ad Blocker built to remove ads without remote filter servers, external telemetry, or breaking playback:

1. **Layer A — Cosmetic hiding (`css/content.css`, `js/adblock-data.js`)**: Gated by `html.ytcf-block-ads` (and `html.ytcf-hide-shopping` for product/merch shelves), hiding masthead banners, in-feed ad slots, promoted cards, player overlays/badges, companion ads, and Premium promo dialogs while collapsing empty gaps.
2. **Layer B — Network blocking (`rules/ads.json`)**: A static Manifest V3 `declarativeNetRequest` ruleset (`ads_rules`) scoped via `initiatorDomains: ["youtube.com"]` to block known ad-serving and ad-tracking pings (`doubleclick.net`, `googlesyndication.com`, `googleadservices.com`, `2mdn.net`, `/pagead/`, `/api/stats/ads`, etc.) without blocking `googlevideo.com` playback or app APIs. Can be toggled at runtime and bypassed per-tab on allowlisted channels.
3. **Layer C — Player-response pruning (`js/adblock-main.js`)**: Runs in the `"MAIN"` world at `document_start`, stripping ad keys (`adPlacements`, `playerAds`, `adSlots`, etc.) from `JSON.parse`, `Response.prototype.json` for player/next/browse/search endpoints, and `ytInitialPlayerResponse` / `ytInitialData`. Includes an automatic tab-session circuit breaker if a video fails to load or stalls for more than 8 seconds after pruning.
4. **Layer D — Playback fallback (`js/adblock.js`)**: Uses a lightweight `MutationObserver` scoped strictly to `#movie_player` and `.ytp-ad-module` to click Skip when available, or mute, seek past finite ads, and raise `playbackRate` as a last resort, always restoring your original mute/volume/speed afterward.
5. **Layer E — Anti-adblock prompt handling (`js/adblock.js`)**: Safely dismisses known enforcement popups once if a close button exists and shows a single calm session-pause notice if YouTube blocks playback.

### Patching Selectors, Keys, and Rules When YouTube Changes

- **Cosmetic selectors, JSON keys, and thresholds**: edit `js/adblock-data.js` (and keep `css/content.css` in sync; `tests/adblock.test.js` checks that selectors stay synced and avoid broad patterns).
- **Network blocking rules**: edit `rules/ads.json` and document each rule ID in `DNR_RULES_DOC` inside `js/adblock-data.js`.
- Run `node tests/adblock.test.js` and `python scripts/validate_extension.py` after any edit.

### Known Ad-Blocker Limitations

- YouTube updates its ad delivery, server-side ad insertion (SSAI), and anti-adblock checks frequently. Because ProTube ships all rules inside the extension package with no remote filter-list fetching, occasional ads or notices can appear until the next extension update.
- Local block counters track ads hidden/pruned/skipped by page-level layers (A, C, D); browser-level DNR blocks occur silently inside the browser without inspecting traffic.

---

## Privacy

- **Zero tracking, zero analytics, zero external backend servers.**
- Minimal permissions: `storage`, `declarativeNetRequest` (for YouTube-scoped static ad rules), plus host access to `youtube.com` and `googleapis.com`.
- Read the full [Privacy Policy](PRIVACY.md).

---

## Contributing & License

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

Licensed under the [MIT License](LICENSE).
