# Clickbait & Value Detection

ProTube includes a deterministic, local-first **Clickbait & Value Detection** engine ([`js/clickbait.js`](../js/clickbait.js)) that evaluates videos in under 1 ms per item and **fails open** when unsure so valuable content is not dropped.

---

## The 5 Detection Layers

1. **Layer 1 — Title Heuristics**
   - Checks ALL-CAPS word ratio while exempting `acronymWhitelist` (e.g., `AI`, `SQL`, `API`, `CPU`) and tokens from the user's own enabled topics.
   - Flags shouted emphasis words (`SHOCKING`, `INSANE`, etc.), excessive `!!` / `??` punctuation, hype emoji spam, `hypePhrases`, `vagueHooks` regexes, and lightweight number-bait.
   - Subtracts penalties for `valueSignals` (`from scratch`, `step by step`, `paper review`, `lecture`, `deep dive`, chapter timestamps like `0:00`).
   - Skips English-specific ALL-CAPS and coherence heuristics on non-Latin titles (`isMostlyAsciiLatin`).
2. **Layer 2 — Metadata Signals**
   - Uses available engagement ratios (like-to-view, comment-to-view), high-velocity spikes with weak engagement, RSS `starRatingAverage`, and duration sanity—skipping missing fields gracefully in Starter RSS mode.
   - Channels in `trustedChannels` (or curated starter channels when `trustStarterChannels` is enabled) receive a value bonus and skip hard rejection.
3. **Layer 3 — Title-vs-Description Coherence**
   - Lightly penalizes hype-heavy titles paired with empty or promotional-only descriptions (`genericDescriptionPatterns`).
4. **Layer 4 — Local Feedback Loop**
   - Clicking **Good** or **Clickbait** on a feed card updates per-channel and bigram/phrase weights in `chrome.storage.local` (`ytCustomFeedLearned`).
   - Users can export/import learned weights or reset them via **Reset learned data** in Settings.
5. **Layer 5 — Optional AI Judge (Off by default)**
   - Disabled unless the user enables it in Settings, grants runtime host permission for `https://api.openai.com/*`, and provides their own OpenAI API key.
   - Runs **only** on `borderline` videos under a strict `dailyCap` (1–100, default `20`), sending only title, channel name, duration, and a 250-character description excerpt. Results are cached locally.

---

## Sensitivity Thresholds

Configured in `CLICKBAIT_DATA.sensitivityThresholds` inside [`js/constants.js`](../js/constants.js):

| Sensitivity | `rejectAt` | `borderlineAt` |
| --- | :---: | :---: |
| `strict` | `42` | `22` |
| `balanced` *(default)* | `58` | `32` |
| `lenient` | `74` | `45` |

In [`js/scoring.js`](../js/scoring.js), `selectFeedBatch()` also applies a fail-open backfill (`minFeedSize: 6`) so a narrow topic feed does not render empty if candidates are scarce.

---

## Tuning & Testing

- Edit phrase lists, `acronymWhitelist`, `emphasisCapsWords`, `vagueHooks`, `valueSignals`, and thresholds in `CLICKBAIT_DATA` inside [`js/constants.js`](../js/constants.js).
- Run the regression & holdout evaluation suite:

```bash
node tests/clickbait.test.js
```

---

## Known Limitations

- In Starter (RSS) mode, YouTube Atom feeds omit video duration and comment counts, so duration and comment-ratio checks are skipped.
- Video transcripts are not fetched to avoid unstable undocumented endpoints and extra permissions.
- Non-Latin titles fail open on English-specific heuristics.
