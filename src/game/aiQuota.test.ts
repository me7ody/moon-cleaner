import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DAILY_AI_LIMIT,
  LOW_QUOTA_CONSERVE_THRESHOLD,
  checkAndReserveQuota,
  createFreshQuotaRecord,
  getRemainingQuota,
  isConservingQuota,
  loadQuotaRecord,
  refundReservedQuota,
  saveQuotaRecord,
  shouldAllowAutoAi,
  storeCachedResponse,
  type StorageLike,
} from './aiQuota';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
  };
}

test('enforces daily 100-call limit and rejects when exhausted', () => {
  const now = new Date(2026, 10, 25, 10, 0, 0);
  let record = createFreshQuotaRecord('2026-11-25');
  record.used = DAILY_AI_LIMIT - 1;

  const first = checkAndReserveQuota(record, undefined, now);
  assert.equal(first.allowed, true);
  assert.equal(first.fromCache, false);
  assert.equal(getRemainingQuota(first.nextRecord), 0);

  const second = checkAndReserveQuota(first.nextRecord, undefined, now);
  assert.equal(second.allowed, false);
  assert.ok(second.reason && second.reason.includes('100'));
});

test('cache hit costs zero quota even when daily quota is exhausted', () => {
  const now = new Date(2026, 10, 25, 10, 0, 0);
  let record = createFreshQuotaRecord('2026-11-25');
  record.used = DAILY_AI_LIMIT;
  record = storeCachedResponse(record, 'relic:relic-cookie', '一块酥脆的1969曲奇');

  const hit = checkAndReserveQuota(record, 'relic:relic-cookie', now);
  assert.equal(hit.allowed, true);
  assert.equal(hit.fromCache, true);
  assert.equal(hit.cachedText, '一块酥脆的1969曲奇');
  assert.equal(hit.nextRecord.used, DAILY_AI_LIMIT);
});

test('resets daily counter at midnight while preserving cached appraisals', () => {
  const storage = createMemoryStorage();
  const day1 = new Date(2026, 10, 25, 23, 55, 0);
  let record = loadQuotaRecord(storage, day1);
  record = { ...record, used: 95 };
  record = storeCachedResponse(record, 'relic:relic-pestle', '玉兔备用捣药杵手记');
  saveQuotaRecord(storage, record);

  const day2 = new Date(2026, 10, 26, 0, 5, 0);
  const reloaded = loadQuotaRecord(storage, day2);
  assert.equal(reloaded.used, 0);
  assert.equal(reloaded.dateKey, '2026-11-26');
  assert.equal(reloaded.cache['relic:relic-pestle'], '玉兔备用捣药杵手记');
});

test('conserves optional auto-AI calls when remaining quota drops to threshold or below', () => {
  const record = createFreshQuotaRecord('2026-11-25');
  record.used = DAILY_AI_LIMIT - (LOW_QUOTA_CONSERVE_THRESHOLD + 1);
  assert.equal(isConservingQuota(record), false);
  assert.equal(shouldAllowAutoAi(record), true);

  record.used = DAILY_AI_LIMIT - LOW_QUOTA_CONSERVE_THRESHOLD;
  assert.equal(isConservingQuota(record), true);
  assert.equal(shouldAllowAutoAi(record), false);
});

test('refunds reserved quota on upstream failure without going negative', () => {
  const record = createFreshQuotaRecord('2026-11-25');
  record.used = 3;
  assert.equal(refundReservedQuota(record).used, 2);

  record.used = 0;
  assert.equal(refundReservedQuota(record).used, 0);
});
