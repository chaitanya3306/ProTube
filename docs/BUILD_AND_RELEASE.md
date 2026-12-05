# Building, Testing & Releasing ProTube

ProTube builds for Chromium browsers and Firefox 140+ from a single vanilla-JS source tree.

---

## 1. Run Validation & Tests Locally

Requirements: **Python 3** and **Node.js** (no `npm install` or external packages needed).

```bash
python scripts/validate_extension.py
node tests/clickbait.test.js
node tests/adblock.test.js
```

On Linux/macOS, you can also syntax-check every JS file (matching `.github/workflows/ci.yml`):

```bash
find js -type f -name '*.js' -exec node --check {} +
```

What each check verifies:
- `scripts/validate_extension.py`: checks `manifest.json` (MV3, version format, <= 132 char description), verifies all referenced icons/HTML/JS/CSS files exist, enforces allowed permissions (`storage`, `declarativeNetRequest`), and validates `rules/ads.json` (valid JSON, <= 30,000 rules, unique positive integer IDs, allowed DNR keys).
- `tests/clickbait.test.js`: runs the 60-video precision/recall fixture suite, 37-title holdout set, edge cases, learned feedback, and fail-open scoring tests.
- `tests/adblock.test.js`: tests `pruneAdFields()` (nested responses, clean object reference identity, circular/deep/60k-node inputs, frozen objects), verifies cosmetic selector safety and sync with `css/content.css`, and validates `rules/ads.json`.

---

## 2. Package Extension ZIPs

```bash
python scripts/package_extension.py   # -> dist/protube-vX.Y.Z-store.zip   (Chrome / Edge / Brave / Opera)
python scripts/package_firefox.py     # -> dist/protube-vX.Y.Z-firefox.zip (Firefox 140+)
```

What `package_firefox.py` adjusts automatically in the generated `manifest.json`:
- Converts `background.service_worker` into `background.scripts` (Firefox MV3 event page load order matching `importScripts()`).
- Adds `browser_specific_settings.gecko` with `id: "protube@chaitanya3306.github.io"`, `strict_min_version: "140.0"`, and `data_collection_permissions: { "required": ["none"] }`.
- Bundles `popup.html`, `options.html`, `js/`, `css/`, `icons/`, and `rules/`.

---

## 3. Publishing a GitHub Release

1. Update the version in `manifest.json` and add release notes to `CHANGELOG.md`.
2. Run all checks and verify both packages build cleanly.
3. Commit your changes and push a matching tag:

```bash
git tag v2.2.0
git push origin main --tags
```

Pushing a `v*` tag triggers [`.github/workflows/release.yml`](../.github/workflows/release.yml), which validates, packages both `-store.zip` and `-firefox.zip`, and publishes them to GitHub Releases.

---

## 4. Store Submission Notes

Ready-to-paste descriptions, permission justifications, Mozilla reviewer notes, and privacy answers live in [`STORE_LISTING.md`](../STORE_LISTING.md).
