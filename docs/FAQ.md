# Frequently Asked Questions (FAQ)

### 1. Is ProTube free?
Yes. ProTube is completely free and open source under the [MIT License](../LICENSE). There are no paid tiers, subscriptions, or upsells.

### 2. Is ProTube safe?
Yes. All code is plain, readable JavaScript—no external servers, no user accounts, and no analytics. You can inspect every line of code in this repository.

### 3. What permissions does ProTube ask for, and why?
ProTube asks only for the permissions needed to work:
- **`storage`**: Saves your topics, settings, Saved Queue, and local counters inside your browser.
- **`declarativeNetRequest`** *(browser warning: "Block content on any page")*: Allows the browser to block YouTube ad-server requests using static rules bundled in ProTube. Every rule is restricted to `youtube.com`—other websites are never touched, and ProTube cannot read your network traffic.
- **`youtube.com` host access**: Needed to replace the YouTube homepage with your Focus Feed, apply the watch-page shield, and run the local ad blocker on YouTube pages.
- **`googleapis.com` host access**: Only used if you optionally add your own YouTube Data API key to search across YouTube.
- **`api.openai.com` (optional, off by default)**: Requested only if you manually turn on the optional AI Judge in Settings.

### 4. Does ProTube collect, track, or sell my data?
No. ProTube operates zero developer servers and sends zero telemetry. Your watch time, blocked-ads counter, and learned clickbait weights never leave your browser. Read the full [Privacy Policy](../PRIVACY.md).

### 5. Why isn't ProTube on the Chrome Web Store yet?
Store listings are still being prepared. In the meantime, official `.zip` packages are published on [GitHub Releases](https://github.com/chaitanya3306/ProTube/releases) with step-by-step instructions in the [Installation Guide](INSTALL.md).

### 6. Which browsers does ProTube support?
ProTube works on **Google Chrome**, **Microsoft Edge**, **Brave**, **Opera**, **Vivaldi** (using the `-store.zip` package), and **Mozilla Firefox 140+** (using the `-firefox.zip` package).

### 7. Does ProTube work on phones or tablets?
ProTube is designed and tested for desktop browsers. Standard Chrome and Safari on iOS/Android do not support desktop extensions. (If you use a specialized Android browser that supports desktop MV3 extensions, ProTube does include `m.youtube.com` matching, though mobile UI layouts are not officially supported.)

### 8. How does ProTube handle YouTube Shorts?
By default, **Hide Shorts shelves & links** removes Shorts shelves from feeds and navigation, and **Redirect /shorts/ to regular player** automatically opens any `/shorts/<id>` link in the standard YouTube player so you get normal playback controls and no infinite swipe loop. Both can be turned off in Settings.

### 9. What if I already have YouTube Premium?
YouTube Premium already removes ads, so you can simply uncheck **Block YouTube Ads** in the ProTube popup (or keep it on—it will not interfere with Premium) while still using the Focus Feed, Clickbait Filter, Zen Mode, Watch-Page Shield, and Focus Timer.

### 10. Will YouTube ban my account for using the ad blocker?
Ad blocking goes against YouTube's Terms of Service, and YouTube sometimes displays a warning popup asking users to turn off ad blockers. While ProTube handles known warning popups calmly and lets you pause ad blocking for a session, no extension can guarantee how YouTube will respond in the future. If you are concerned, you can turn off **Block YouTube ads** in one click or allowlist specific channels.

### 11. Why do I still see an ad sometimes?
YouTube updates its ad delivery systems often, and ProTube never downloads remote filter lists from external servers (for privacy and Manifest V3 compliance). Because rules only update when ProTube releases an update, an occasional ad can slip through between releases.

### 12. How do I support my favorite YouTube creators while keeping the ad blocker on?
Open ProTube **Settings & Presets** → **Ads (YouTube Ad Blocker)** → **Support Creators (Allowlist)**, enter the creator's `@handle`, channel URL, or `UC...` ID, click **Allow channel**, and click **Save changes**. ProTube will pause all ad-blocking layers whenever you watch that channel.

### 13. Why was a good video marked as "Clickbait" or "Borderline"?
Automated title checks look for patterns like ALL-CAPS words, dramatic phrases ("THE TRUTH ABOUT", "IS DEAD"), or missing descriptions. If ProTube flags a good video, hover the card and click **Good** to teach ProTube locally, add the channel to **Trusted Channels** in Settings, or switch **Filter sensitivity** from **Balanced** to **Lenient**.

### 14. What is the optional "AI Judge" and is it private?
It is an optional feature (turned **OFF** by default) for users who want an AI second opinion on **Borderline** videos only. If you turn it on, grant permission for `api.openai.com`, and paste your own OpenAI API key, ProTube sends only the video's title, channel name, duration, and first 250 characters of its description to OpenAI (up to your daily limit, default 20 calls/day). If you leave it off, nothing is ever sent to OpenAI.

### 15. Do I need a Google / YouTube API key?
No. **Starter Mode** works immediately with zero API key using official YouTube channel RSS feeds. An optional free API key only unlocks searching across *all* of YouTube for custom topics you type, plus video durations and engagement stats. See [API Key Setup](API_KEY_SETUP.md).

### 16. Why doesn't the duration filter (`5–15 min`, `15m+`) appear in Starter Mode?
YouTube's public RSS feeds do not include video lengths, so ProTube hides the duration menu in Starter Mode instead of guessing. Adding a free YouTube Data API key enables duration filtering.

### 17. How do I back up or transfer my settings to another browser?
Open **Settings & Presets** → **Backup & Sharing** → click **Export JSON** to download `yt-focus-feed-settings.json`. On your new browser, open Settings and click **Import JSON**. (For safety, API keys are not included in exported files.)

### 18. Why did ProTube disappear after I closed Firefox?
Until ProTube is signed and published on `addons.mozilla.org`, Firefox only loads unpacked extensions as **Temporary Add-ons**, which Firefox clears when you quit. See Option B in the [Installation Guide](INSTALL.md) for details.

### 19. Can I still search YouTube normally or visit my Subscriptions?
Yes! ProTube only replaces the YouTube **Home** page (`youtube.com/`). The YouTube search bar at the top, **Subscriptions** (`/feed/subscriptions`), channel pages, and watch pages all remain accessible.

### 20. Where does Starter Mode get its videos?
Starter Mode fetches official public YouTube Atom/RSS feeds from curated educational channels (such as 3Blue1Brown, MIT OpenCourseWare, Computerphile, Veritasium, Kurzgesagt, and Stanford Online) plus any custom channels you add.

### 21. Does ProTube block ads on other websites?
No. All ad-blocking rules and scripts are scoped strictly to `youtube.com` pages. Other websites are never modified or blocked.

### 22. How do I turn off a feature without uninstalling ProTube?
Every major feature has its own switch. Use the toolbar popup for quick toggles (**Block YouTube Ads**, **Clickbait Filter**, **Zen Mode**, **Hide Watch Sidebar**, **Collapse Comments**, **Hide Shorts**), or open **Settings & Presets** to toggle individual layers and save.
