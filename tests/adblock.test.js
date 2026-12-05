#!/usr/bin/env node
"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");

const Constants = require("../js/constants.js");
const AdblockData = require("../js/adblock-data.js");
const { pruneAdFields } = require("../js/adblock-main.js");

const ROOT = path.resolve(__dirname, "..");

// 1. Constants & defaults check
const defaults = Constants.defaultSettings();
assert.strictEqual(defaults.adblock.enabled, true, "Adblock must be enabled by default");
assert.strictEqual(defaults.adblock.layers.cosmetic, true);
assert.strictEqual(defaults.adblock.layers.network, true);
assert.strictEqual(defaults.adblock.layers.pruning, true);
assert.strictEqual(defaults.adblock.layers.playback, true);
assert(Array.isArray(defaults.adblock.allowlistedChannels));

// 2. Pruning tests on realistic YouTube player / next / browse fixtures
const playerFixture = {
  responseContext: { serviceTrackingParams: [{ service: "GFEEDBACK", params: [] }] },
  playabilityStatus: { status: "OK", playableInEmbed: true },
  streamingData: {
    expiresInSeconds: "21540",
    formats: [{ itag: 18, url: "https://rr1---sn.googlevideo.com/videoplayback?id=123" }]
  },
  videoDetails: {
    videoId: "dQw4w9WgXcQ",
    title: "Distributed Systems Lecture 1",
    lengthSeconds: "1840",
    channelId: "UC_LECTURE_1"
  },
  adPlacements: [
    {
      adPlacementRenderer: {
        config: { adPlacementConfig: { kind: "AD_PLACEMENT_KIND_START" } },
        renderer: { instreamVideoAdRenderer: { trackingParams: "abc" } }
      }
    }
  ],
  playerAds: [
    {
      playerLegacyDesktopWatchAdsRenderer: {
        playerAdParams: { showContentThumbnail: true },
        gutParams: { tag: "yt_watch" }
      }
    }
  ],
  adSlots: [
    { adSlotRenderer: { adSlotMetadata: { slotId: "slot1" } } }
  ],
  adBreakHeartbeatParams: "heartbeat_token"
};

const stats1 = { prunedCount: 0, hadPlayerAd: false };
const prunedPlayer = pruneAdFields(playerFixture, stats1);
assert.strictEqual(prunedPlayer, playerFixture, "Mutates extensible object in-place and returns it");
assert.strictEqual(prunedPlayer.adPlacements, undefined, "adPlacements removed");
assert.strictEqual(prunedPlayer.playerAds, undefined, "playerAds removed");
assert.strictEqual(prunedPlayer.adSlots, undefined, "adSlots removed");
assert.strictEqual(prunedPlayer.adBreakHeartbeatParams, undefined, "adBreakHeartbeatParams removed");
assert.strictEqual(prunedPlayer.videoDetails.videoId, "dQw4w9WgXcQ", "videoDetails preserved");
assert.strictEqual(prunedPlayer.streamingData.formats.length, 1, "streamingData preserved");
assert.strictEqual(prunedPlayer.playabilityStatus.status, "OK", "playabilityStatus preserved");
assert(stats1.prunedCount >= 4, "prunedCount recorded");
assert.strictEqual(stats1.hadPlayerAd, true, "hadPlayerAd flagged");

// 3. Nested browse / next arrays: ad-only items removed, real video items preserved
const browseFixture = {
  contents: {
    twoColumnBrowseResultsRenderer: {
      tabs: [
        {
          tabRenderer: {
            content: {
              richGridRenderer: {
                contents: [
                  {
                    richItemRenderer: {
                      content: {
                        adSlotRenderer: { id: "feed-ad-1" }
                      }
                    }
                  },
                  {
                    richItemRenderer: {
                      content: {
                        videoRenderer: {
                          videoId: "realVid1",
                          title: { runs: [{ text: "Compilers Deep Dive" }] }
                        }
                      }
                    }
                  },
                  {
                    inFeedAdLayoutRenderer: {
                      adInfoRenderer: { title: "Buy now" }
                    }
                  },
                  {
                    richItemRenderer: {
                      content: {
                        videoRenderer: {
                          videoId: "realVid2",
                          title: { runs: [{ text: "Operating Systems Lecture" }] }
                        }
                      }
                    }
                  }
                ]
              }
            }
          }
        }
      ]
    }
  },
  onResponseReceivedActions: [
    {
      openPopupAction: {
        popup: {
          mealbarPromoRenderer: { messageTitle: { runs: [{ text: "Try YouTube Premium" }] } }
        }
      }
    }
  ]
};

const stats2 = { prunedCount: 0, hadPlayerAd: false };
pruneAdFields(browseFixture, stats2);
const gridItems = browseFixture.contents.twoColumnBrowseResultsRenderer.tabs[0].tabRenderer.content.richGridRenderer.contents;
assert.strictEqual(gridItems.length, 2, "Only the 2 real video items remain in grid contents");
assert.strictEqual(gridItems[0].richItemRenderer.content.videoRenderer.videoId, "realVid1");
assert.strictEqual(gridItems[1].richItemRenderer.content.videoRenderer.videoId, "realVid2");
assert.strictEqual(browseFixture.onResponseReceivedActions.length, 0, "Empty mealbar popup action wrapper removed");
assert(stats2.prunedCount >= 3);

// 4. No ad keys -> untouched, exact same reference & structure
const cleanFixture = {
  playabilityStatus: { status: "OK" },
  videoDetails: { videoId: "clean123", title: "Advanced Algorithms" },
  contents: [
    { videoRenderer: { videoId: "v1" } },
    { videoRenderer: { videoId: "v2" } },
    { continuationItemRenderer: {} }
  ]
};
const cleanSnapshot = JSON.stringify(cleanFixture);
const statsClean = { prunedCount: 0, hadPlayerAd: false };
const cleanOut = pruneAdFields(cleanFixture, statsClean);
assert.strictEqual(cleanOut, cleanFixture, "Clean object must return exact same reference");
assert.strictEqual(statsClean.prunedCount, 0, "No ad keys pruned on clean object");
assert.strictEqual(JSON.stringify(cleanOut), cleanSnapshot, "Clean object must be completely untouched");

// 5. Malformed, null, primitive, circular, and huge inputs
assert.strictEqual(pruneAdFields(null), null);
assert.strictEqual(pruneAdFields(undefined), undefined);
assert.strictEqual(pruneAdFields("hello"), "hello");
assert.strictEqual(pruneAdFields(42), 42);
assert.deepStrictEqual(pruneAdFields([]), []);

const circular = { videoDetails: { videoId: "circ" }, adSlots: [1] };
circular.self = circular;
assert.doesNotThrow(() => pruneAdFields(circular), "Circular reference must not throw");
assert.strictEqual(circular.adSlots, undefined, "adSlots still pruned on circular object");

// Deeply nested object beyond MAX_PRUNE_DEPTH
let deep = { adSlots: [1] };
let cursor = deep;
for (let i = 0; i < 60; i++) {
  cursor.next = { level: i };
  cursor = cursor.next;
}
cursor.adPlacements = [{ shouldNotCrash: true }];
assert.doesNotThrow(() => pruneAdFields(deep), "Deep object must not overflow stack");

// Huge flat/wide object beyond MAX_PRUNE_NODES
const huge = { items: [] };
for (let i = 0; i < 60000; i++) {
  huge.items.push({ id: i });
}
const tStart = performance.now();
assert.doesNotThrow(() => pruneAdFields(huge), "Huge input must not crash");
const hugeMs = performance.now() - tStart;
assert(hugeMs < 500, `Huge input pruning bounded by node cap (took ${hugeMs.toFixed(1)}ms)`);

// 6. Frozen objects (shallow and deep)
function deepFreeze(obj) {
  Object.freeze(obj);
  Object.keys(obj).forEach((k) => {
    if (obj[k] && typeof obj[k] === "object" && !Object.isFrozen(obj[k])) {
      deepFreeze(obj[k]);
    }
  });
  return obj;
}

const frozenWithAds = deepFreeze({
  videoDetails: { videoId: "f1" },
  adPlacements: [{ id: 1 }],
  nested: [{ adSlotRenderer: { id: 2 } }]
});
const frozenOut = pruneAdFields(frozenWithAds);
assert.strictEqual(frozenOut, frozenWithAds, "Frozen object with ads returns safely without throwing");
assert.strictEqual(frozenOut.adPlacements.length, 1, "Frozen object is not mutated");

const frozenClean = deepFreeze({ videoDetails: { videoId: "f2" } });
assert.strictEqual(pruneAdFields(frozenClean), frozenClean);

// 7. Selector safety tests (no overly broad patterns, synced with css/content.css)
const BROAD_SELECTOR_DENYLIST = [
  /\[\s*class\s*\*=\s*["']?ad/i,
  /\[\s*id\s*\*=\s*["']?ad/i,
  /\[\s*class\s*\*=\s*["']?sponsor/i,
  /\[\s*class\s*\*=\s*["']?promo/i,
  /^\s*\*\s*$/,
  /^\s*(div|span|a|section|article)\s*$/i
];

const allSelectors = AdblockData.COSMETIC_SELECTORS.concat(AdblockData.SHOPPING_SELECTORS);
assert(allSelectors.length >= 20, "Must have comprehensive ad/shopping selectors");
for (const sel of allSelectors) {
  assert.strictEqual(typeof sel, "string");
  assert(sel.trim().length > 2, `Selector too short/broad: ${sel}`);
  for (const bad of BROAD_SELECTOR_DENYLIST) {
    assert(!bad.test(sel), `Overly broad selector denied (${bad}): ${sel}`);
  }
}

const cssText = fs.readFileSync(path.join(ROOT, "css", "content.css"), "utf8");
for (const sel of AdblockData.COSMETIC_SELECTORS) {
  assert(
    cssText.includes(`html.ytcf-block-ads ${sel}`),
    `Cosmetic selector missing or ungated in css/content.css: ${sel}`
  );
}
for (const sel of AdblockData.SHOPPING_SELECTORS) {
  assert(
    cssText.includes(`html.ytcf-block-ads.ytcf-hide-shopping ${sel}`),
    `Shopping selector missing or ungated in css/content.css: ${sel}`
  );
}

// 8. Ruleset validation (rules/ads.json)
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "manifest.json"), "utf8"));
const rulesRaw = fs.readFileSync(path.join(ROOT, "rules", "ads.json"), "utf8");
const rules = JSON.parse(rulesRaw);

assert(Array.isArray(rules) && rules.length >= 10, "rules/ads.json must define rules");
assert(rules.length <= 30000, "Must fit Chrome static ruleset limit (30,000)");
assert(manifest.permissions.includes("declarativeNetRequest"), "declarativeNetRequest permission present");
assert(
  manifest.declarative_net_request &&
  Array.isArray(manifest.declarative_net_request.rule_resources) &&
  manifest.declarative_net_request.rule_resources.some((r) => r.id === "ads_rules" && r.path === "rules/ads.json"),
  "manifest.json declares ads_rules resource"
);

const seenIds = new Set();
const SAFE_PLAYBACK_HOSTS_AND_PATHS = [
  "googlevideo.com/videoplayback",
  "youtube.com/youtubei/v1/player",
  "youtube.com/youtubei/v1/next",
  "youtube.com/youtubei/v1/browse",
  "youtube.com/youtubei/v1/search",
  "youtube.com/api/stats/watchtime",
  "youtube.com/api/stats/playback",
  "youtube.com/api/stats/qoe",
  "youtube.com/api/timedtext",
  "i.ytimg.com/vi/"
];

for (const rule of rules) {
  assert(Number.isInteger(rule.id) && rule.id >= 1, `Rule id must be positive int: ${rule.id}`);
  assert(!seenIds.has(rule.id), `Duplicate rule id: ${rule.id}`);
  seenIds.add(rule.id);
  assert(AdblockData.DNR_RULES_DOC[rule.id], `Rule id ${rule.id} must be documented in DNR_RULES_DOC`);
  assert.strictEqual(rule.action && rule.action.type, "block");
  const cond = rule.condition;
  assert(cond && typeof cond === "object");
  assert(Array.isArray(cond.initiatorDomains) && cond.initiatorDomains.includes("youtube.com"), `Rule ${rule.id} must scope initiatorDomains to youtube.com`);
  assert(!cond.resourceTypes || !cond.resourceTypes.includes("main_frame"), `Rule ${rule.id} must not block main_frame`);

  if (cond.urlFilter) {
    assert(/^[\x20-\x7E]+$/.test(cond.urlFilter), `Rule ${rule.id} urlFilter must be ASCII`);
    assert(cond.urlFilter.startsWith("||"), `Rule ${rule.id} urlFilter should anchor domain with ||`);
    const stripped = cond.urlFilter.replace(/^\|\|/, "").replace(/\^$/, "");
    for (const safeTarget of SAFE_PLAYBACK_HOSTS_AND_PATHS) {
      assert(!safeTarget.startsWith(stripped), `Rule ${rule.id} (${cond.urlFilter}) would block safe URL ${safeTarget}`);
    }
  }
  if (cond.regexFilter) {
    assert(/^[\x20-\x7E]+$/.test(cond.regexFilter), `Rule ${rule.id} regexFilter must be ASCII`);
    new RegExp(cond.regexFilter);
  }
}

console.log(
  `All adblock tests passed! (${rules.length} DNR rules, ${allSelectors.length} cosmetic/shopping selectors, pruning & safety invariants verified)`
);
