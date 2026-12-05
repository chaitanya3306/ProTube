# ProTube User Guide

Welcome! This guide walks through every ProTube feature in plain language: what it does, how to use it, and how to turn it off if you prefer.

---

## Quick Controls: The Toolbar Popup

Click the ProTube icon on your browser toolbar anytime to open the quick control popup:

- **Today / Saved / Ads**: Shows how many minutes you watched YouTube today, how many videos are in your Saved Queue, and how many ads were blocked this week.
- **Quick Switches**: Turn **Block YouTube Ads**, **Clickbait Filter**, **Zen Mode (Search Only)**, **Hide Watch Sidebar**, **Collapse Comments**, or **Hide Shorts** on or off immediately.
- **Start 25m Focus Session**: Starts a 25-minute timer badge in the feed status pill. Click **Stop Focus** to end it early.
- **Open YouTube Home**: Opens `https://www.youtube.com/` in a new tab.
- **Refresh feed**: Fetches a fresh batch of videos.
- **Settings & Presets**: Opens the full Settings page.

<!-- SCREENSHOT_SLOT: docs/images/popup.png -->
> **Screenshot coming soon:** `docs/images/popup.png` — ProTube toolbar popup with stats, toggles, and 25m Focus Session button.

---

## 1. Choosing Your Topics & Starter Packs

**What it is:** Instead of YouTube choosing videos for you, you tell ProTube which subjects and channels you want to learn from.

**How to use it:**
1. Click the ProTube icon → **Settings & Presets**.
2. Under **1-Click Starter Packs**, click a ready-made setup such as **AI & Software Engineering**, **Science, Math & Deep Thinking**, **Founders, Product & Strategy**, or **Strict Zen Study Mode**.
3. To customize further, scroll to **Topics** to check/uncheck topics, change their priority score, or add your own with **Add topic**.
4. Under **Channels**, paste a YouTube channel URL (`youtube.com/channel/UC...`) or `@handle` (with an API key, you can also search by name) and click **Find & add**.
5. Click **Save changes** in the top-right corner.

**How to turn it off:** Uncheck any topic or channel and click **Save changes**, or switch **Homepage mode** to **Zen Mode** if you do not want a feed at all.

<!-- SCREENSHOT_SLOT: docs/images/options-topics.png -->
> **Screenshot coming soon:** `docs/images/options-topics.png` — 1-Click Starter Packs and Topics editor on the Settings page.

---

## 2. The Focus Feed & Refresh

**What it is:** When you visit `https://www.youtube.com/`, ProTube replaces YouTube's standard homepage with a clean grid of videos matching your enabled topics and channels.

**How to use it:**
- **Topic chips:** Click any topic chip at the top (or **All** / **Saved**) to filter the grid.
- **Duration filter:** If you added an optional API key, use the length menu (**Any length**, **5–15 min**, **15m+ deep dive**, **45m+ longform**) to find short explainers or deep lectures.
- **Refresh:** Click the blue **Refresh** button to rotate in a fresh batch of unseen videos.

**How to turn it off:** Switch to **Zen Mode** from the feed toolbar or popup for a blank search screen instead of a feed.

<!-- SCREENSHOT_SLOT: docs/images/feed.png -->
> **Screenshot coming soon:** `docs/images/feed.png` — ProTube's Focus Feed on the YouTube homepage.

---

## 3. Value Badges & Clickbait Filter

**What it is:** ProTube checks video titles, engagement signals, and descriptions on your computer to spot hype and curiosity-gap clickbait before it reaches your feed.

**What the badges mean:**
- **Green `Value` badge (`Good`):** Looks substantive, educational, or well-matched to your topics.
- **Yellow `Value` badge (`Borderline`):** Has mixed signals (for example, a slightly sensational phrase alongside useful info).
- **Red `Value` badge (`Clickbait`):** Filtered out by default so you do not have to see it (unless ProTube needs to fill an almost-empty feed).
- **Hover any badge** to read the exact reasons ProTube scored it that way.

**How to customize & teach it:**
- **Filter sensitivity** (Settings → **Clickbait & Value Detection**): choose **Strict (Aggressive filtering)**, **Balanced (Recommended)**, or **Lenient (Only obvious clickbait)**.
- **Card hover buttons:** Hover a video card and click **Good** (boosts similar topics/channels) or **Clickbait** (hides the video and teaches ProTube to down-rank that style). Everything stays locally in your browser—click **Reset learned data** in Settings anytime to start fresh.
- **Trusted Channels:** Add channels under **Trusted Channels** so they are never hard-rejected by the filter.
- **Optional AI Judge (Off by default):** Lets ProTube ask OpenAI about borderline videos if you enter your own OpenAI API key and grant permission for `api.openai.com`.

**How to turn it off:** Uncheck **Clickbait Filter** in the popup, or uncheck **Enable clickbait filter** (or **Show Value badge on cards**) in Settings.

<!-- SCREENSHOT_SLOT: docs/images/value-badge.png -->
> **Screenshot coming soon:** `docs/images/value-badge.png` — Value badge with hover tooltip and Good/Clickbait buttons.

---

## 4. Zen Mode (Search Only)

**What it is:** Replaces your YouTube homepage with a quiet `"What are you here to learn?"` search bar—ideal when you opened YouTube for one specific answer.

**How to use it:**
- Click **Zen Mode** in the feed toolbar, or turn on **Zen Mode (Search Only)** in the popup.
- Type what you want to watch and press **Enter**, or click **Saved Queue** to watch videos you saved earlier.

**How to turn it off:** Click **Show Feed** in the Zen Mode toolbar (or **Browse Productive Feed**), or uncheck **Zen Mode (Search Only)** in the popup.

<!-- SCREENSHOT_SLOT: docs/images/zen-mode.png -->
> **Screenshot coming soon:** `docs/images/zen-mode.png` — Zen Mode search screen.

---

## 5. Watch-Page Distraction Shield

**What it is:** Keeps video pages clean so one tutorial does not turn into an hour of autoplay distractions.

**Options in Settings → Distraction Shield (Home & Watch Pages):**
- **Hide Watch 'Up Next' sidebar:** Hides the right-hand recommendation column on video pages.
- **Collapse comments behind toggle:** Hides comments until you click **Show comments (Distraction Shield)**—handy when you only want to read pinned timestamps or links.
- **Hide video end-screen walls:** Removes floating suggested-video cards over the last 20 seconds of a video.
- **Hide live chat:** Hides the chat sidebar on livestreams and premieres.
- **Hide Shorts shelves & links** + **Redirect /shorts/ to regular player:** Hides Shorts shelves/links and opens any `/shorts/` link in the normal video player.
- **Hide Trending / Gaming / Entertainment / Celebrity / Sports:** Hides distraction links in YouTube's side menu.

**How to turn any item off:** Toggle the main ones from the popup, or uncheck individual boxes under **Distraction Shield** in Settings and click **Save changes**.

<!-- SCREENSHOT_SLOT: docs/images/shield.png -->
> **Screenshot coming soon:** `docs/images/shield.png` — Clean watch page with hidden sidebar and collapsed comments button.

---

## 6. Calm UI

**What it is:** Makes the Focus Feed easier on the eyes.

**Options in Settings → Homepage Mode & Calm UI:**
- **Normalize shouting ALL-CAPS titles:** Turns `HOW TO BUILD THIS NOW` into clean sentence/title case.
- **Desaturate flashy thumbnails (color on hover):** Mutes bright thumbnail colors until your mouse hovers over the card.
- **Hide view counts on feed cards:** Removes view-count numbers so you pick videos by topic, not hype.

**How to turn it off:** Uncheck any option under **Homepage Mode & Calm UI** and click **Save changes**.

---

## 7. Watch Queue, Hide & Mute Channel

**What it is:** Card actions that let you save videos for later or clean up your feed.

**How to use it:** Hover over any video card in the Focus Feed to reveal buttons in the top-right corner of the thumbnail:
- **+ Save / Saved:** Adds or removes the video from your local **Saved** queue (up to 200 videos).
- **Hide:** Removes that single video from your feed.
- **Mute:** Permanently hides all videos from that channel. To unmute later, go to Settings → **Muted Channels** and click **Unmute**.

---

## 8. Focus Timer & Mindful Watch-Time Goal

**What it is:** Helps you keep track of how long you spend watching YouTube each day.

**How to use it:**
- **25-minute Focus Session:** Click **Start 25m Focus Session** in the toolbar popup. A countdown (`Focus: 25m left`) appears in the Focus Feed status bar.
- **Daily goal:** In Settings → **Homepage Mode & Calm UI**, set **Daily mindful watch-time goal (minutes, 0 = off)**. Your daily total appears as `Today: 12m / 60m` in the feed toolbar.

**How to turn it off:** Click **Stop Focus** in the popup, and set the daily goal to `0` in Settings.

---

## 9. YouTube Ad Blocker & Support Creators Allowlist

**What it is:** A built-in, local-only ad blocker (on by default) that removes most YouTube banner ads, promoted feed cards, video overlays, and in-stream video ads—without sending data to any external server.

**The 4 protection layers (Settings → Ads (YouTube Ad Blocker)):**
- **Layer A: Cosmetic hiding (banners, feed slots, overlays)** — hides ad boxes, sponsored cards, and Premium promo popups instantly with stylesheet rules.
- **Layer B: Network blocking (ad & tracking requests)** — asks your browser to block connections to known YouTube/Google ad servers.
- **Layer C: Player-response pruning (in-stream ad payloads)** — removes ad schedules from YouTube's player data before the video starts, and includes an automatic safety circuit breaker if a video ever fails to load.
- **Layer D: Playback fallback (auto-skip / mute & fast-forward)** — if a video ad still appears, clicks **Skip** automatically or mutes and speeds through it, then restores your volume and playback speed.
- **Hide Shopping & product shelves under videos** — hides merch/product shelves below the player.

**Supporting creators you love:**
Creators earn income from ads. Under **Support Creators (Allowlist)** in Settings:
1. Paste a creator's `@handle` (like `@3blue1brown`), channel URL, or `UC...` channel ID.
2. Click **Allow channel**, then click **Save changes**.
3. Whenever you watch videos from that channel, ProTube pauses all ad-blocking layers automatically.

**Ads blocked counter:** Settings and the popup show how many ads were blocked locally. Click **Reset counter** in Settings anytime to zero it out.

**How to turn it off:** Uncheck **Block YouTube ads** in the popup or Settings (or turn off individual layers in Settings).

> **Note:** YouTube changes how it serves ads frequently, so some ads may still slip through until the next ProTube update. Ad blocking also goes against YouTube's Terms of Service—if YouTube shows a notice blocking playback, ProTube displays a calm banner with a **Pause for this session** button.

<!-- SCREENSHOT_SLOT: docs/images/adblock-options.png -->
> **Screenshot coming soon:** `docs/images/adblock-options.png` — Ads settings card with protection layers, Support Creators allowlist, and block counter.

---

## 10. Backing Up & Sharing Settings (Export / Import)

**What it is:** Saves all your topics, channels, muted channels, clickbait settings, learned preferences, distraction shield switches, and ad-blocker settings into one file (`yt-focus-feed-settings.json`).

**How to use it:**
- **Export:** Settings → **Backup & Sharing** → click **Export JSON**. Your personal YouTube and OpenAI API keys are automatically removed from the exported file so it is safe to share or back up.
- **Import:** Click **Import JSON** and pick your saved `.json` file.

---

## 🌟 Recommended Starter Setups

### For Students
- **1-Click Starter Pack:** `Science, Math & Deep Thinking` or `AI & Software Engineering`
- **Homepage mode:** `Productive Custom Feed`
- **Distraction Shield:** Keep **Hide Watch 'Up Next' sidebar**, **Collapse comments behind toggle**, and **Hide Shorts shelves & links** all **ON** (comments stay one click away for lecture timestamps).
- **Daily mindful watch-time goal:** `60` minutes.
- **Ad Blocker:** **ON** (allowlist your favorite professors or free educational channels).

### For Focused Work / Research
- **Homepage mode:** `Zen Mode (Search & Saved Queue only)` (or click **Strict Zen Study Mode**).
- **Focus Timer:** Start a **25m Focus Session** from the popup before opening YouTube.
- **Calm UI:** Turn **Normalize shouting ALL-CAPS titles** and **Desaturate flashy thumbnails** **ON**.
- **Distraction Shield:** All watch-page shields **ON**.

### Minimal (Only Clean Up Watch Pages)
- Keep **Block YouTube Ads** and **Hide Watch 'Up Next' sidebar** **ON**.
- Use **Zen Mode** when you do not want a homepage, or uncheck **Clickbait Filter** / Calm UI options if you prefer raw titles and thumbnails.
