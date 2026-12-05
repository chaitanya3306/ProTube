# Troubleshooting Guide

Most issues take less than a minute to fix. Find your symptom below and try the steps in order.

---

## Quick Symptom Lookup

| Symptom | Likely Cause | Fix |
| :--- | :--- | :--- |
| ProTube icon missing from toolbar | Extension is not pinned yet | Click the puzzle-piece icon in the toolbar and click the **pin** icon next to **YT Focus Feed**. |
| Home feed is blank or shows `"Custom feed could not load"` | All topics unchecked, offline, or invalid API key | Enable at least 1 topic in Settings, check internet, or clear an invalid API key to use Starter Mode. |
| `"Could not load more videos"` | Daily YouTube API quota reached or temporary network error | Wait a moment and click **Refresh**, or switch to Starter Mode if quota is full. |
| Video stuck loading / spinning or player error | Rare conflict with Layer C player-response pruning | Turn off **Layer C: Player-response pruning (in-stream ad payloads)** in Settings → **Ads**. |
| Ads still appear on YouTube | YouTube updated ad delivery or ad blocker is off/allowlisted | Check **Block YouTube Ads** in popup, verify channel isn't allowlisted, update ProTube. |
| YouTube shows `"Ad blockers violate YouTube's Terms of Service"` | YouTube anti-adblock check triggered | Click **Pause for this session** on ProTube's notice, or disable ad blocking temporarily. |
| Extension vanished after restarting Firefox | Firefox removes Temporary Add-ons on exit | Reload via `about:debugging` → **This Firefox** → **Load Temporary Add-on...** |
| Chrome shows `"Disable developer mode extensions"` | Standard Chrome reminder for unpacked extensions | Click **Cancel** (not Disable) to keep ProTube enabled. |
| Settings are not saving | Forgot to click **Save changes** in Settings | Click the blue **Save changes** button at the top right of Options. |

---

## Detailed Fixes

### 1. ProTube icon is not showing on the toolbar
- **Likely cause:** Chrome and Edge hide new extension icons inside the puzzle-piece menu by default.
- **How to fix:**
  1. Click the **puzzle-piece icon** (Extensions) at the top-right of your browser.
  2. Click the **pin icon** next to **YT Focus Feed**.
  3. If it is not in that menu, open `chrome://extensions` (or `edge://extensions`) and make sure **ProTube: Productive YouTube** is turned **ON**.

### 2. Feed is empty or shows "Custom feed could not load"
- **Likely cause:** All topics and channels are disabled, your internet connection dropped, or your optional YouTube Data API key is invalid or restricted incorrectly.
- **How to fix:**
  1. Click the ProTube icon → **Settings & Presets**.
  2. Under **Topics**, make sure at least one topic checkbox is checked (or click a **1-Click Starter Pack**).
  3. If you entered an **API key**, double-check that **YouTube Data API v3** is enabled and allowed in [Google Cloud Console](https://console.cloud.google.com/). To test Starter Mode right away, clear the **API key** box and click **Save changes**.
  4. Return to YouTube Home and click **Refresh**.

### 3. "Could not load more videos" when scrolling
- **Likely cause:** Temporary network hiccup, or your optional API key hit its daily 10,000-unit quota.
- **How to fix:**
  1. Wait a few seconds and scroll again or click **Refresh**.
  2. If you use a YouTube Data API key and see a `quotaExceeded` error, your free daily limit resets at midnight US Pacific Time. Clear the API key temporarily if you want to fall back to Starter Mode right away.

### 4. Video stuck loading or showing a playback error
- **Likely cause:** YouTube changed part of its video startup data and **Layer C (Player-response pruning)** conflicted with that video. ProTube has a built-in safety circuit breaker that normally turns pruning off after 8 seconds of stalling for that tab, but you can also turn it off manually.
- **How to fix:**
  1. Click the ProTube toolbar icon → **Settings & Presets**.
  2. Scroll to **Ads (YouTube Ad Blocker)** → **Protection Layers**.
  3. Uncheck **`Layer C: Player-response pruning (in-stream ad payloads)`**.
  4. Click **Save changes** at the top right, then reload the YouTube video tab. (Layers A, B, and D will keep blocking banners and skipping ads.)

### 5. Ads are still appearing
- **Likely cause:** **Block YouTube Ads** is turned off, the channel is on your **Support Creators (Allowlist)**, or YouTube introduced a new ad format.
- **How to fix:**
  1. Click the ProTube toolbar icon and confirm **Block YouTube Ads** is checked.
  2. In Settings → **Ads (YouTube Ad Blocker)**, verify all 4 layers (A–D) are checked and the channel is not listed under **Support Creators (Allowlist)**.
  3. Check [GitHub Releases](https://github.com/chaitanya3306/ProTube/releases) for a newer ProTube version with updated rules.

### 6. Extension disappeared after browser restart
- **Firefox:** Firefox automatically removes temporary add-ons every time you quit Firefox completely (until a signed version is published on `addons.mozilla.org`). Reload it via `about:debugging` → **This Firefox** → **Load Temporary Add-on...** → `manifest.json`.
- **Chrome / Edge:** Unpacked extensions stay installed across restarts, though you may see a *"Disable developer mode extensions"* popup—click **Cancel** so you do not disable ProTube. If you accidentally deleted or moved the unzipped ProTube folder on your computer, put it in a permanent folder (like `Documents\ProTube`) and click **Load unpacked** again.

### 7. Settings are not saving
- **Likely cause:** On the **Settings & Presets** page, changes are not saved until you click **Save changes** (only the popup switches and 1-Click Starter Packs auto-save).
- **How to fix:** Scroll to the top of the Settings page and click the blue **Save changes** button, then wait for the *"Saved. Your YouTube feed will update automatically."* banner.

### 8. How to reset everything
- **Reset clickbait learning only:** Settings → **Clickbait & Value Detection** → click **Reset learned data**.
- **Reset ads-blocked counter only:** Settings → **Ads (YouTube Ad Blocker)** → click **Reset counter**.
- **Full clean reset:** Export a backup first if you want your topics (**Backup & Sharing** → **Export JSON**), then open `chrome://extensions`, click **Remove** on ProTube, and load it again using the [Installation Guide](INSTALL.md).

---

## How to Report a Bug

If none of the steps above solve it, please [open a bug report on GitHub](https://github.com/chaitanya3306/ProTube/issues/new/choose) and include:

1. **Browser & version** (for example, `Chrome 132 on Windows 11` or `Firefox 140 on macOS`).
2. **ProTube version** (shown on `chrome://extensions` or `about:debugging`).
3. **What you were doing** (step-by-step: e.g. *"Opened a watch page, clicked Refresh"*).
4. **What happened vs. what you expected**.
5. **Any red error lines (optional, super helpful):**
   - On the YouTube tab, press `F12` (or right-click → **Inspect**), click **Console**, and copy any red text mentioning `ProTube` or `yt-feed`.
   - On `chrome://extensions`, click **Inspect views: service worker** on the ProTube card, click **Console**, and copy any red errors.
   - *(Never include your API key in screenshots or error logs!)*
