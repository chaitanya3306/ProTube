<p align="center">
  <img src="icons/icon128.png" alt="ProTube icon" width="96" height="96" />
</p>

<h1 align="center">ProTube</h1>

<p align="center">
  <strong>A focused, clickbait-free, ad-free YouTube experience that stays 100% on your device.</strong>
</p>

<p align="center">
  <a href="https://github.com/chaitanya3306/ProTube/releases"><img src="https://img.shields.io/github/v/release/chaitanya3306/ProTube" alt="Latest release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/chaitanya3306/ProTube" alt="MIT License" /></a>
  <a href="https://github.com/chaitanya3306/ProTube/actions/workflows/ci.yml"><img src="https://github.com/chaitanya3306/ProTube/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <img src="https://img.shields.io/badge/Manifest-V3-3ea6ff" alt="Manifest V3" />
  <img src="https://img.shields.io/badge/Privacy-100%25%20Local-2ea043" alt="Privacy-first, 100% local" />
</p>

---

ProTube is a free, open-source browser extension for Chrome, Edge, Brave, Opera, Vivaldi, and Firefox. It replaces YouTube's addictive homepage with a calm feed of topics you actually want to learn from.

### What it does for you

- **Replaces the infinite scroll** with a topic-based Focus Feed (or a blank Search-only **Zen Mode**).
- **Filters clickbait and blocks most ads** locally in your browser—no accounts, no trackers, no developer servers.
- **Protects your attention on video pages** by hiding the "Up Next" sidebar, Shorts, end-screen walls, and collapsing comments behind one click.

<!-- HERO_MEDIA_SLOT: replace this note with ![ProTube walkthrough](docs/images/hero.gif) once captured -->
> **Screenshot coming soon:** `docs/images/hero.gif` — short walkthrough of the Focus Feed, Zen Mode, and distraction-free watch page.

---

## ⚡ Install in 3 minutes

<!-- STORE_BADGE_SLOT: replace this notice when Chrome Web Store / Edge / AMO listings go live -->
> **Chrome Web Store: coming soon.** ProTube is not published to browser stores yet. Until then, you can install the official release ZIP in 3 minutes using the beginner guide.

1. Download the latest `protube-v...-store.zip` file from [GitHub Releases](https://github.com/chaitanya3306/ProTube/releases) and unzip it.
2. Open your browser's Extensions page (`chrome://extensions` or `edge://extensions`) and turn on **Developer mode**.
3. Click **Load unpacked**, select the unzipped folder, and pin **YT Focus Feed** to your toolbar.

👉 **Need step-by-step help (including Firefox)?** Follow the [Beginner Installation Guide](docs/INSTALL.md).

---

## ✨ Key Features

### 🎯 Topic-Based Focus Feed
Pick subjects you care about—like Science, Programming, or Philosophy—or choose a **1-Click Starter Pack**. ProTube works immediately out of the box using official YouTube channel feeds (no setup required), and rotates videos so you do not see the same list twice.

<!-- SCREENSHOT_SLOT: docs/images/feed.png -->
> **Screenshot coming soon:** `docs/images/feed.png` — ProTube's Focus Feed replacing the YouTube homepage.

### 🧠 Clickbait & Value Badges
Every video card gets a local **Value** score (`Good`, `Borderline`, or `Clickbait`). Hover a badge to see *why* it scored that way, adjust sensitivity (`Strict`, `Balanced`, `Lenient`), or click **Good** / **Clickbait** to teach ProTube your taste locally.

<!-- SCREENSHOT_SLOT: docs/images/value-badge.png -->
> **Screenshot coming soon:** `docs/images/value-badge.png` — Value badge with hover reasons and feedback buttons.

### 🛡️ Watch-Page Distraction Shield & Calm UI
Watch a video without falling into a rabbit hole: hide the **"Up Next" sidebar**, collapse comments behind **Show comments (Distraction Shield)**, hide **Shorts** (and redirect `/shorts/` links to the normal player), remove end-screen walls, calm ALL-CAPS titles, and track a **25-minute Focus Session**.

<!-- SCREENSHOT_SLOT: docs/images/shield.png -->
> **Screenshot coming soon:** `docs/images/shield.png` — clean watch page with sidebar hidden and comments collapsed.

### 🧘 Zen Mode & Watch Queue
Switch to **Zen Mode** for a calm `"What are you here to learn?"` search screen with zero recommendations, or click **+ Save** on any video to build a local **Saved Queue**.

<!-- SCREENSHOT_SLOT: docs/images/zen-mode.png -->
> **Screenshot coming soon:** `docs/images/zen-mode.png` — Zen Mode search screen.

### 🚫 Built-In YouTube Ad Blocker (Toggleable)
Blocks most banner ads, sponsored feed cards, overlays, and in-stream video ads using rules bundled right inside the extension. Includes a **Support Creators (Allowlist)** list so ads can still play on your favorite channels, plus a local ads-blocked counter.

<!-- SCREENSHOT_SLOT: docs/images/adblock-options.png -->
> **Screenshot coming soon:** `docs/images/adblock-options.png` — Ads settings card with layer toggles and Support Creators allowlist.

---

## 🔍 How ProTube Compares

| Feature | Standard Blocker Extensions | ProTube |
| :--- | :---: | :---: |
| Hide Shorts, Watch Sidebar & End Screens | Yes | **Yes + `/shorts/` auto-redirect** |
| Collapse comments with 1-click reveal | Some | **Yes** |
| Works out of the box with no API key | — | **Yes (Starter Mode)** |
| Replaces Home with a scored feed of your topics | No | **Yes (non-repeating rotation)** |
| Built-in Zen Mode (search + Saved Queue) | Separate tool | **1-click toggle** |
| Local clickbait detection + Calm UI | Separate tool | **Built-in** |
| Built-in YouTube Ad Blocker + Creator Allowlist | Separate tool | **Built-in** |

---

## 🔒 Is It Safe?

Yes. ProTube is built to be transparent and privacy-first:

- **Zero tracking, zero accounts, zero ProTube servers:** Your settings, watch time, queue, and counters stay inside your browser (`chrome.storage`).
- **No remote code or remote filter lists:** All ad-blocking and clickbait rules live in the extension package you download.
- **Minimal permissions explained plainly:**
  - `storage` — remembers your topics, saved videos, and settings on your device.
  - `declarativeNetRequest` — tells the browser to block YouTube ad-server requests locally without letting ProTube read your browsing data.
  - `youtube.com` access — needed to show your Focus Feed and clean up YouTube pages.
  - `googleapis.com` & optional `api.openai.com` — only used if you add your own optional API keys (see [Privacy Policy](PRIVACY.md)).

---

## ❓ Quick Answers

- **Is ProTube free?** Yes, 100% free and open source under the MIT License.
- **Do I need a Google API key?** No. Starter Mode works immediately; an optional free key unlocks wider topic search ([API Key Setup Guide](docs/API_KEY_SETUP.md)).
- **Can I turn off the ad blocker or support specific creators?** Yes—toggle **Block YouTube Ads** in the popup or add channels to **Support Creators** in Settings.

👉 Read all 20+ answers in the **[FAQ](docs/FAQ.md)**, explore features in the **[User Guide](docs/USER_GUIDE.md)**, or fix issues in **[Troubleshooting](docs/TROUBLESHOOTING.md)**.

---

## ⚠️ Known Limitations

- **Ad blocking & YouTube Terms:** YouTube changes its ad delivery and anti-adblock prompts frequently, so some ads may occasionally slip through until the next extension update. Note that ad blocking goes against YouTube's Terms of Service, and creators earn revenue from ads—use the built-in **Support Creators** allowlist for channels you want to support.
- **Starter Mode limits:** Without an optional YouTube Data API key, Starter Mode pulls from curated official RSS feeds, which do not include video duration or comment counts.
- **Non-English titles:** Clickbait title heuristics skip non-Latin scripts so valuable non-English videos are not wrongly filtered out.

---

## 🗺️ Roadmap

- Publish official store listings on Chrome Web Store, Microsoft Edge Add-ons, and Firefox Add-ons (AMO).
- Ongoing updates to ad-blocker selectors and rules as YouTube changes.
- Capture and add full UI screenshots and walkthrough GIF to [`docs/images/`](docs/images/README.md).

---

## 🤝 Contributing, Support & License

- **Found a bug or want to help?** Check [Troubleshooting](docs/TROUBLESHOOTING.md), read [Contributing](CONTRIBUTING.md), or [open an issue](https://github.com/chaitanya3306/ProTube/issues).
- **Security issue?** See [Security Policy](SECURITY.md).
- **Developer docs:** [Architecture](docs/ARCHITECTURE.md) · [Clickbait Detection](docs/CLICKBAIT_DETECTION.md) · [Ad Blocker Internals](docs/AD_BLOCKER.md) · [Build & Release](docs/BUILD_AND_RELEASE.md)
- **License:** [MIT License](LICENSE)
