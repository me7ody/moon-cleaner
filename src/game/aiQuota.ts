export const DAILY_AI_LIMIT = 100;
export const LOW_QUOTA_CONSERVE_THRESHOLD = 20;

export interface AiQuotaRecord {
  dateKey: string;
  used: number;
  autoEnhance: boolean;
  cache: Record<string, string>;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const STORAGE_KEY = 'lunar_toothbrush_ai_quota_v1';

export function getLocalDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createFreshQuotaRecord(dateKey: string, prevCache?: Record<string, string>, prevAuto?: boolean): AiQuotaRecord {
  return {
    dateKey,
    used: 0,
    autoEnhance: prevAuto ?? true,
    cache: prevCache ?? {},
  };
}

export function loadQuotaRecord(storage: StorageLike | null, now: Date = new Date()): AiQuotaRecord {
  const today = getLocalDateKey(now);
  if (!storage) {
    return createFreshQuotaRecord(today);
  }
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createFreshQuotaRecord(today);
    const parsed = JSON.parse(raw) as Partial<AiQuotaRecord>;
    const safeCache =
      parsed.cache && typeof parsed.cache === 'object' ? (parsed.cache as Record<string, string>) : {};
    const autoEnhance = typeof parsed.autoEnhance === 'boolean' ? parsed.autoEnhance : true;

    if (parsed.dateKey !== today) {
      const fresh = createFreshQuotaRecord(today, safeCache, autoEnhance);
      storage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }

    const used = Math.max(0, Math.min(DAILY_AI_LIMIT, Math.floor(Number(parsed.used) || 0)));
    return {
      dateKey: today,
      used,
      autoEnhance,
      cache: safeCache,
    };
  } catch {
    return createFreshQuotaRecord(today);
  }
}

export function saveQuotaRecord(storage: StorageLike | null, record: AiQuotaRecord): void {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

export function getRemainingQuota(record: AiQuotaRecord): number {
  return Math.max(0, DAILY_AI_LIMIT - record.used);
}

export function isConservingQuota(record: AiQuotaRecord): boolean {
  return getRemainingQuota(record) <= LOW_QUOTA_CONSERVE_THRESHOLD;
}

export function shouldAllowAutoAi(record: AiQuotaRecord): boolean {
  return record.autoEnhance && getRemainingQuota(record) > LOW_QUOTA_CONSERVE_THRESHOLD;
}

export interface ConsumeResult {
  allowed: boolean;
  fromCache: boolean;
  cachedText?: string;
  nextRecord: AiQuotaRecord;
  reason?: string;
}

export function checkAndReserveQuota(
  record: AiQuotaRecord,
  cacheKey?: string,
  now: Date = new Date()
): ConsumeResult {
  const today = getLocalDateKey(now);
  const activeRecord =
    record.dateKey === today
      ? record
      : createFreshQuotaRecord(today, record.cache, record.autoEnhance);

  if (cacheKey && activeRecord.cache[cacheKey]) {
    return {
      allowed: true,
      fromCache: true,
      cachedText: activeRecord.cache[cacheKey],
      nextRecord: activeRecord,
    };
  }

  if (activeRecord.used >= DAILY_AI_LIMIT) {
    return {
      allowed: false,
      fromCache: false,
      nextRecord: activeRecord,
      reason: '今日 100 次月球电波额度已用完，明日 0 点自动刷新（已生成的鉴宝手记与本地奇遇仍可无限查看）。',
    };
  }

  return {
    allowed: true,
    fromCache: false,
    nextRecord: {
      ...activeRecord,
      used: activeRecord.used + 1,
    },
  };
}

export function refundReservedQuota(record: AiQuotaRecord): AiQuotaRecord {
  return {
    ...record,
    used: Math.max(0, record.used - 1),
  };
}

export function storeCachedResponse(
  record: AiQuotaRecord,
  cacheKey: string,
  text: string
): AiQuotaRecord {
  const entries = Object.entries(record.cache);
  const trimmedEntries = entries.length >= 60 ? entries.slice(entries.length - 59) : entries;
  return {
    ...record,
    cache: {
      ...Object.fromEntries(trimmedEntries),
      [cacheKey]: text,
    },
  };
}
