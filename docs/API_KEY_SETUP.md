# Optional: Setting Up a Free YouTube Data API Key

ProTube works out of the box with **zero setup** using **Starter Mode** (official RSS feeds from curated educational channels).

Adding your own **API key** is completely optional.

> **What is an API key?**
> Think of an API key as a free personal password from Google. It lets ProTube ask YouTube's official search service for videos across *all* of YouTube for any topic you type, along with video length, view counts, and like counts.

---

## Should I Use Starter Mode or an API Key?

| Feature | Starter Mode (No Key) | With Free API Key |
| :--- | :---: | :---: |
| Works immediately with 0 setup | Yes | Requires 5-minute setup |
| Uses your custom channels (via channel URL) | Yes | Yes |
| Search across all of YouTube by any topic keyword | Curated topics only | **Yes (any topic)** |
| Shows video duration & duration filter (`5–15 min`, `15m+`) | No | **Yes** |
| Daily limit | Unlimited (RSS) | 10,000 free units/day |

---

## Step-by-Step Setup (Takes ~5 Minutes)

### 1. Create a Google Cloud project

1. Open [Google Cloud Console](https://console.cloud.google.com/) and sign in with a Google account.
2. At the top of the page, click the project dropdown (next to "Google Cloud") and click **New Project**.
3. Give it a simple name like `ProTube Personal`, then click **Create**.
4. **What you should see:** After a few seconds, your new project appears selected at the top of the page.

### 2. Turn on YouTube Data API v3

1. In the left menu (or top search bar), go to **APIs & Services → Library**.
2. Type `YouTube Data API v3` into the search box and press **Enter**.
3. Click **YouTube Data API v3** in the results, then click the blue **Enable** button.
4. **What you should see:** The API overview page showing the status as **Enabled**.

<!-- SCREENSHOT_SLOT: docs/images/api-key-step-1.png -->
> **Screenshot coming soon:** `docs/images/api-key-step-1.png` — Google Cloud Console with YouTube Data API v3 enabled.

### 3. Create your API key

1. In the left menu, click **APIs & Services → Credentials**.
2. Click **+ Create Credentials** near the top and pick **API key**.
3. **What you should see:** A popup showing your new key (it starts with `AIza...`). Keep this window open or click **Edit API key**.

### 4. Restrict the key (Important for security)

Never leave an unrestricted Google Cloud key lying around. Restricting it ensures the key can *only* look up public YouTube videos and cannot access anything else in your Google account.

1. On the key's settings page (under **Credentials**, click your key name), scroll to **API restrictions**.
2. Select **Restrict key**.
3. In the **Select APIs** dropdown, check **YouTube Data API v3** only, then click **OK**.
4. Click **Save** at the bottom.
5. **What you should see:** A green checkmark next to your API key in the Credentials list.

<!-- SCREENSHOT_SLOT: docs/images/api-key-step-2.png -->
> **Screenshot coming soon:** `docs/images/api-key-step-2.png` — Google Cloud Console showing API restrictions set to YouTube Data API v3 only.

### 5. Paste the key into ProTube

1. Copy your `AIza...` API key from Google Cloud Console.
2. Click the ProTube icon on your browser toolbar and click **Settings & Presets**.
3. Scroll to **YouTube Data API key (Optional — unlocks full topic search)**.
4. Paste the key into the **API key** box (click **Show key** if you want to verify it).
5. Click **Save changes** in the top-right corner of the Settings page.
6. **What you should see:** A confirmation banner saying *"Saved. Your YouTube feed will update automatically."* Under the API key box, the status badge changes from `Starter Mode: 0 API quota used` to an estimate like `Est. 1010 / 10,000 daily units per full refresh`.

<!-- SCREENSHOT_SLOT: docs/images/api-key-step-3.png -->
> **Screenshot coming soon:** `docs/images/api-key-step-3.png` — ProTube Settings showing the YouTube Data API key box and Save changes button.

---

## Understanding the Free Daily Quota

Google gives every free project **10,000 quota units per day** (resets at midnight US Pacific Time). You are **never** charged unless you manually attach a billing card and raise quotas—if you never enable billing, it stays 100% free.

- Searching one topic or channel uses roughly **101 units** per full refresh (`100` for search + `1` for video details).
- With 10 enabled topics, one full refresh uses roughly `1,010` units—so you can refresh about 9 times per day.
- ProTube caches your video pool (`Cache minutes` defaults to `30` minutes) and rotates through already-fetched videos first, so normal browsing uses very little quota.

### What happens if the daily quota runs out?

- You will see a quota message from YouTube when trying to fetch brand-new videos.
- Existing cached videos and your **Saved Queue** still work, and all watch-page shield and ad-blocker features continue working normally.
- You can either wait until the next day, disable a few topics, or clear the **API key** box and click **Save changes** to switch back to **Starter Mode** immediately.

---

## Security & Deleting Your Key Later

- **Never share your API key publicly** (for example, in screenshots, GitHub issues, or chat).
- ProTube stores your key only in your browser's extension storage (`chrome.storage.sync`) and **automatically strips your API key** whenever you use **Export JSON** so backups are safe to share.
- To delete the key permanently at any time: open [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials), click the trash-can icon next to your key, and clear the **API key** field in ProTube Settings.
