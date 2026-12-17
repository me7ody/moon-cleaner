import test from 'node:test';
import assert from 'node:assert/strict';
import { RANDOM_EVENTS, RELIC_CATALOG } from './catalog';
import {
  MAX_INTEGRITY,
  VICTORY_CLEAN_TARGET,
  advanceTutorialStep,
  applyIntegrityDelta,
  checkDefeatReached,
  checkVictoryReached,
  computeEffectiveStats,
  computeScrubCoinReward,
  createInitialProgress,
  formatClockTime,
  purchaseOrEquipItem,
  unlockRelic,
} from './rules';

test('computes combined equipment stats with sonic pulse and buffs', () => {
  const base = computeEffectiveStats(
    { handle: 'handle-apollo', bristle: 'bristle-soft', paste: 'paste-mint' },
    null,
    false
  );
  const upgraded = computeEffectiveStats(
    { handle: 'handle-quantum', bristle: 'bristle-carbon', paste: 'paste-osmanthus' },
    { type: 'coins', remaining: 10, label: '双倍月尘币' },
    true
  );

  assert.ok(upgraded.moveSpeed > base.moveSpeed * 1.5);
  assert.ok(upgraded.scrubPower > base.scrubPower * 3.5);
  assert.ok(upgraded.coinMultiplier >= 3.5);
  assert.ok(upgraded.cooldownMultiplier < base.cooldownMultiplier);
});

test('validates equipment purchase coins and equips owned items for free', () => {
  let progress = createInitialProgress();
  progress.coins = 100;

  const failBuy = purchaseOrEquipItem(progress, 'handle-titanium');
  assert.equal(failBuy.ok, false);
  assert.equal(failBuy.nextProgress.coins, 100);

  progress.coins = 200;
  const buy = purchaseOrEquipItem(progress, 'handle-titanium');
  assert.equal(buy.ok, true);
  assert.equal(buy.nextProgress.coins, 40);
  assert.equal(buy.nextProgress.equipped.handle, 'handle-titanium');

  const reEquipDefault = purchaseOrEquipItem(buy.nextProgress, 'handle-apollo');
  assert.equal(reEquipDefault.ok, true);
  assert.equal(reEquipDefault.nextProgress.coins, 40);
  assert.equal(reEquipDefault.nextProgress.equipped.handle, 'handle-apollo');
});

test('clamps integrity pips and checks reachable win and defeat conditions', () => {
  assert.equal(applyIntegrityDelta(3, 10), MAX_INTEGRITY);
  assert.equal(applyIntegrityDelta(1, -5), 0);
  assert.equal(checkDefeatReached(0), true);
  assert.equal(checkDefeatReached(1), false);

  assert.equal(checkVictoryReached(VICTORY_CLEAN_TARGET - 0.1, false), false);
  assert.equal(checkVictoryReached(VICTORY_CLEAN_TARGET, false), true);
  assert.equal(checkVictoryReached(99, true), false);
});

test('unlocks relics once and validates expanded 74+ treasures & 32+ random events catalog', () => {
  assert.ok(RELIC_CATALOG.length >= 74, `Expected >= 74 relics, got ${RELIC_CATALOG.length}`);
  assert.ok(RANDOM_EVENTS.length >= 32, `Expected >= 32 random events, got ${RANDOM_EVENTS.length}`);

  const rarePlusCount = RELIC_CATALOG.filter((r) => r.rarity !== '普通').length;
  assert.ok(rarePlusCount >= 50, `Expected >= 50 rare+ lunar treasures, got ${rarePlusCount}`);

  // Unique IDs, unique names, dedicated lore & collectFeedback on every treasure
  const relicIds = new Set<string>();
  const relicNames = new Set<string>();
  const toVec = (lat: number, lon: number): [number, number, number] => {
    const cl = Math.cos(lat);
    return [cl * Math.sin(lon), Math.sin(lat), cl * Math.cos(lon)];
  };
  const vectors = RELIC_CATALOG.map((r) => toVec(r.lat, r.lon));

  for (const relic of RELIC_CATALOG) {
    assert.ok(!relicIds.has(relic.id), `Duplicate relic id: ${relic.id}`);
    assert.ok(!relicNames.has(relic.name), `Duplicate relic name: ${relic.name}`);
    relicIds.add(relic.id);
    relicNames.add(relic.name);
    assert.ok(relic.localLore.trim().length >= 8, `Missing localLore on ${relic.id}`);
    assert.ok(relic.collectFeedback.trim().length >= 8, `Missing collectFeedback on ${relic.id}`);
    assert.match(relic.accentHex, /^#[0-9a-fA-F]{6}$/);
    assert.ok(relic.coinReward > 0);
  }

  for (let i = 0; i < vectors.length; i++) {
    for (let j = i + 1; j < vectors.length; j++) {
      const a = vectors[i];
      const b = vectors[j];
      const dot = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
      const angle = Math.acos(dot);
      assert.ok(
        angle >= 0.24,
        `Relics ${RELIC_CATALOG[i].id} and ${RELIC_CATALOG[j].id} overlap (angle=${angle.toFixed(3)})`
      );
    }
  }

  const eventIds = new Set<string>();
  for (const evt of RANDOM_EVENTS) {
    assert.ok(!eventIds.has(evt.id), `Duplicate event id: ${evt.id}`);
    eventIds.add(evt.id);
    assert.ok(evt.title.trim().length > 0);
    assert.ok(evt.scene.trim().length > 0);
    assert.ok(evt.choices.length >= 2);
    for (const ch of evt.choices) {
      assert.ok(ch.label.trim().length > 0);
      assert.ok(ch.badges.length >= 1);
      assert.ok(Object.keys(ch.effect).length >= 1);
    }
  }

  const initial = createInitialProgress();
  const first = unlockRelic(initial, 'relic-cookie', 50);
  assert.equal(first.newlyDiscovered, true);
  assert.equal(first.nextProgress.discoveredRelicIds.length, 1);
  assert.equal(first.nextProgress.coins, initial.coins + 50);

  const duplicate = unlockRelic(first.nextProgress, 'relic-cookie', 50);
  assert.equal(duplicate.newlyDiscovered, false);
  assert.equal(duplicate.nextProgress.discoveredRelicIds.length, 1);
  assert.equal(duplicate.nextProgress.coins, first.nextProgress.coins + 20);

  const lowCombo = computeScrubCoinReward(4, 0, 1);
  const highCombo = computeScrubCoinReward(4, 25, 1.5);
  assert.ok(highCombo > lowCombo * 2);
  assert.equal(formatClockTime(125), '02:05');
});

test('advances onboarding tutorial steps cleanly and supports skipping', () => {
  assert.equal(advanceTutorialStep('move', 'scrubbed'), 'move');
  assert.equal(advanceTutorialStep('move', 'moved'), 'scrub');
  assert.equal(advanceTutorialStep('scrub', 'scrubbed'), 'skill');
  assert.equal(advanceTutorialStep('skill', 'usedSkill'), 'done');
  assert.equal(advanceTutorialStep('move', 'skip'), 'done');
});
