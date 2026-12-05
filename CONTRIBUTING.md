# Contributing to ProTube

Thank you for helping make **ProTube** better! All runtime code is **dependency-free vanilla JavaScript** (Manifest V3), so there is no Node build step or bundler to fight with.

---

## Good First Issues & Quick Ways to Help

- **Beginner-friendly areas:**
  - Improving user guides, screenshots (`docs/images/`), or FAQ answers in [`docs/`](docs/).
  - Updating clickbait signal word lists (`CLICKBAIT_DATA` in `js/constants.js`) or starter channels (`js/presets.js`) with regression tests.
  - Updating YouTube ad-blocker selectors (`js/adblock-data.js`, `css/content.css`) or DNR rules (`rules/ads.json`) when YouTube changes layouts.
- **How to run the tests locally** (requires Python 3 and Node.js only):

```bash
python scripts/validate_extension.py
node tests/clickbait.test.js
node tests/adblock.test.js
```

For full packaging and release workflow details, see [docs/BUILD_AND_RELEASE.md](docs/BUILD_AND_RELEASE.md).

---

## Local Development Setup

1. Fork and clone the repository:
   ```bash
   git clone https://github.com/<your-username>/ProTube.git
   cd ProTube
   ```
2. Open Chrome (or Edge) and navigate to `chrome://extensions`.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the cloned `ProTube` folder.
5. After making edits to `js/`, `css/`, or `rules/`, click the **Reload** icon on the extension card at `chrome://extensions` and refresh `https://www.youtube.com/`.

---

## Project Layout

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the complete file map and data flow.

---

## Guidelines for Pull Requests

- Keep changes vanilla JS / HTML / CSS with **zero external runtime dependencies** or tracking scripts.
- Preserve minimal permissions (`storage`, `declarativeNetRequest`, and `youtube.com` / `googleapis.com` hosts, plus optional runtime `api.openai.com`).
- Run `validate_extension.py`, `tests/clickbait.test.js`, and `tests/adblock.test.js` before opening a PR.
- Test both **Starter Mode** (empty API key) and **API Mode** (with a key), Dark & Light YouTube themes, and check [docs/BUILD_AND_RELEASE.md](docs/BUILD_AND_RELEASE.md) for Firefox packaging.
- Follow the [Code of Conduct](CODE_OF_CONDUCT.md) and keep PRs focused with a clear summary of what changed and why.

---

## Reporting Bugs & Feature Requests

Please check [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) and [docs/FAQ.md](docs/FAQ.md) first, then [open a GitHub issue](https://github.com/chaitanya3306/ProTube/issues/new/choose). For security issues, see [SECURITY.md](SECURITY.md).
