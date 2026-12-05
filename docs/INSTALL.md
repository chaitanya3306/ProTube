# Installing ProTube (Step-by-Step Guide)

You do not need any technical background to install ProTube. Pick your browser below and follow the steps one by one.

> **Why isn't ProTube on the Chrome Web Store yet?**
> ProTube is currently distributed as an official ZIP package from GitHub Releases while store listings are being prepared. Installing it yourself takes about 3 minutes and gives you the exact same code—nothing hidden, nothing minified.

---

## Option A: Chrome, Edge, Brave, Opera, or Vivaldi

### 1. Download the extension file

1. Open the [ProTube Releases page](https://github.com/chaitanya3306/ProTube/releases) in a new tab.
2. Scroll to the **Assets** list under the **Latest** release.
3. Click the file whose name ends in **`-store.zip`** (for example, `protube-v2.2.0-store.zip`).
   - Do **not** download `Source code (zip)` or `-firefox.zip`.
4. **What you should see:** Your browser downloads the `.zip` file to your **Downloads** folder.

<!-- SCREENSHOT_SLOT: docs/images/install-step-1.png -->
> **Screenshot coming soon:** `docs/images/install-step-1.png` — GitHub Releases page showing the `-store.zip` download link.

### 2. Unzip the file to a permanent folder

> **Important:** Your browser reads ProTube directly from this unzipped folder every time it opens. Move it somewhere you will not accidentally delete (for example, `Documents\ProTube`), not inside a temporary folder.

- **On Windows:**
  1. Open File Explorer and go to **Downloads**.
  2. Right-click `protube-v...-store.zip` and choose **Extract All...**
  3. Click **Browse...** if you want to save it inside `Documents` (recommended), then click **Extract**.
  4. **What you should see:** A new normal folder (without a zipper icon) containing files like `manifest.json`, `popup.html`, and folders like `js` and `css`.
- **On Mac:**
  1. Open **Finder** and go to **Downloads**.
  2. Double-click `protube-v...-store.zip`.
  3. Drag the unzipped folder into your **Documents** folder so you do not delete it later when cleaning Downloads.
  4. **What you should see:** A folder containing `manifest.json`, `popup.html`, `js`, and `css`.

### 3. Open your browser's Extensions page

Open a new browser tab, type the address for your browser in the address bar, and press **Enter**:

- **Google Chrome:** `chrome://extensions`
- **Microsoft Edge:** `edge://extensions`
- **Brave:** `brave://extensions`
- **Opera:** `opera://extensions`
- **Vivaldi:** `vivaldi://extensions`

**What you should see:** A page listing the extensions currently installed in your browser.

### 4. Turn on Developer mode

1. Look in the top-right corner (or left sidebar in Edge) for a switch labeled **Developer mode**.
2. Click the switch to turn it **ON**.
   - *What is Developer mode?* It is a built-in browser toggle that lets you load an extension directly from a folder on your own computer. Turning it on does **not** weaken your browser's built-in security protections.
3. **What you should see:** New buttons appear near the top of the page, including **Load unpacked**.

<!-- SCREENSHOT_SLOT: docs/images/install-step-2.png -->
> **Screenshot coming soon:** `docs/images/install-step-2.png` — Extensions page with the Developer mode switch turned on.

### 5. Load the ProTube folder

1. Click **Load unpacked**.
2. In the folder picker window, open the unzipped ProTube folder.
   - **Tip:** Make sure you select the folder that **directly** contains `manifest.json`. If unzipping created a folder inside another folder with the same name, open the outer folder once and select the inner folder.
3. Click **Select Folder** (Windows) or **Select** (Mac).
4. **What you should see:** A new card named **ProTube: Productive YouTube** appears on your Extensions page with its blue-and-dark toggle switched **ON**.

<!-- SCREENSHOT_SLOT: docs/images/install-step-3.png -->
> **Screenshot coming soon:** `docs/images/install-step-3.png` — Load unpacked button and selecting the folder containing `manifest.json`.

### 6. Pin ProTube to your toolbar

1. Look at the top-right of your browser window (next to the address bar) and click the **puzzle-piece icon** (Extensions).
2. Find **YT Focus Feed** (ProTube) in the list and click the **pin icon** next to it.
3. **What you should see:** The ProTube icon stays visible on your toolbar so you can click it anytime.

<!-- SCREENSHOT_SLOT: docs/images/install-step-4.png -->
> **Screenshot coming soon:** `docs/images/install-step-4.png` — Puzzle-piece Extensions menu with ProTube pinned.

### 7. First-run setup (30 seconds)

1. Click the ProTube icon on your toolbar, then click **Open YouTube Home** (or visit `https://www.youtube.com/`).
2. **What you should see:** Instead of YouTube's usual homepage, you see ProTube's clean **Focus Feed** with topic filter buttons at the top (Starter Mode works immediately with zero setup).
3. Want to customize your topics? Click **Settings** in the feed toolbar (or click the toolbar icon → **Settings & Presets**) and pick one of the **1-Click Starter Packs**.

> **Note about Chrome's startup message:** Because ProTube is loaded from a folder instead of the Chrome Web Store, Chrome may occasionally show a small popup saying *"Disable developer mode extensions"* when you restart Chrome. Click **Cancel** (do not click Disable) to keep ProTube running. Never disable browser security settings or install unverified tools to hide this prompt.

---

## Option B: Firefox (version 140 or newer)

> **Important limitation for Firefox:** Until ProTube is signed and listed on `addons.mozilla.org` (AMO), Firefox only allows loading unpacked extensions as **Temporary Add-ons**. That means Firefox automatically removes ProTube every time you completely close Firefox, and you will need to load it again when you reopen Firefox. Your settings in Firefox sync/storage remain saved only while installed—use **Export JSON** in ProTube Settings to keep a backup file handy.

1. Open the [ProTube Releases page](https://github.com/chaitanya3306/ProTube/releases) and download the asset ending in **`-firefox.zip`** (for example, `protube-v2.2.0-firefox.zip`).
2. Unzip the `.zip` file into a folder on your computer.
3. In Firefox, open a new tab, type `about:debugging` in the address bar, and press **Enter**.
4. On the left menu, click **This Firefox**.
5. Click **Load Temporary Add-on...**
6. Open the unzipped Firefox folder and select **`manifest.json`**.
7. **What you should see:** **ProTube: Productive YouTube** appears under **Temporary Extensions**. Open `https://www.youtube.com/` to see your Focus Feed.

---

## How to Update to a New Version

Because manual folder installs do not auto-update from a web store, follow these steps when a new release comes out:

1. *(Optional safety step)* Click the ProTube toolbar icon → **Settings & Presets** → scroll to **Backup & Sharing** → click **Export JSON** to save a backup of your topics and allowlist.
2. Download the new `protube-v...-store.zip` from [GitHub Releases](https://github.com/chaitanya3306/ProTube/releases).
3. Unzip it and **replace the files** in your existing ProTube folder (or unzip to a new folder, remove the old one on `chrome://extensions`, and **Load unpacked** on the new folder).
4. Open `chrome://extensions` (or `edge://extensions`) and click the circular **Reload** icon (`↻`) on the **ProTube: Productive YouTube** card.
5. Refresh any open YouTube tabs.

---

## How to Uninstall Completely

1. Open `chrome://extensions` (or your browser's extensions page).
2. Find **ProTube: Productive YouTube** and click **Remove**, then confirm.
   - Removing the extension automatically deletes all settings, Saved Queue videos, block counters, and caches stored by ProTube in your browser.
3. Delete the unzipped ProTube folder from your `Downloads` or `Documents` folder.
4. *(Only if you created one)* Visit [Google Cloud Console](https://console.cloud.google.com/) and delete your optional YouTube Data API key if you no longer need it.

---

## ✅ Did It Work? Quick Checklist

Check these 4 things after installing:

- [ ] Visiting `https://www.youtube.com/` shows ProTube's **Focus Feed** (with topic chips like `All`, `Artificial Intelligence`, `Saved (0)`, and `Zen Mode`).
- [ ] Opening any video shows the video player without the "Up Next" right sidebar, and comments are tucked behind **Show comments (Distraction Shield)**.
- [ ] Clicking the ProTube toolbar icon opens the popup showing **Block YouTube Ads** toggled **ON**.
- [ ] Clicking **Settings & Presets** opens ProTube's Settings page cleanly.

Something not working? Check the **[Troubleshooting Guide](TROUBLESHOOTING.md)**.
