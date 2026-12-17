import {
  AiQuotaRecord,
  checkAndReserveQuota,
  loadQuotaRecord,
  refundReservedQuota,
  saveQuotaRecord,
  storeCachedResponse,
} from '../game/aiQuota';

export type AiGenerateMode = 'radio' | 'relic' | 'event' | 'report';

export interface AiGameContext {
  cleanPercent: number;
  coins: number;
  relicsFound: number;
  totalRelics: number;
  brushName: string;
  bristleName: string;
  pasteName: string;
  maxCombo: number;
  elapsedSeconds: number;
  relicName?: string;
  relicHint?: string;
  eventTitle?: string;
}

export interface AiCallResult {
  ok: boolean;
  text?: string;
  error?: string;
  fromCache: boolean;
  provider: 'xhs' | 'gemini' | 'cache' | 'none';
  quota: AiQuotaRecord;
}

interface XhsAiNamespace {
  generateText?: (opts: { prompt: string; systemPrompt?: string }) => Promise<{ text?: string; content?: string } | string>;
  chat?: (opts: { messages: Array<{ role: string; content: string }> }) => Promise<{ text?: string; content?: string } | string>;
}

declare global {
  interface Window {
    xhs?: {
      AI?: XhsAiNamespace;
    };
  }
}

function getSafeStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function readCurrentAiQuota(): AiQuotaRecord {
  return loadQuotaRecord(getSafeStorage());
}

export function setAutoAiEnhance(enabled: boolean): AiQuotaRecord {
  const storage = getSafeStorage();
  const current = loadQuotaRecord(storage);
  const next: AiQuotaRecord = { ...current, autoEnhance: enabled };
  saveQuotaRecord(storage, next);
  return next;
}

async function tryXhsNativeAi(prompt: string, systemPrompt: string): Promise<string | null> {
  if (typeof window === 'undefined' || !window.xhs?.AI) {
    return null;
  }
  const xhsAi = window.xhs.AI;
  try {
    if (typeof xhsAi.generateText === 'function') {
      const res = await xhsAi.generateText({ prompt, systemPrompt });
      const text = typeof res === 'string' ? res : res?.text ?? res?.content ?? '';
      return text.trim() || null;
    }
    if (typeof xhsAi.chat === 'function') {
      const res = await xhsAi.chat({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt },
        ],
      });
      const text = typeof res === 'string' ? res : res?.text ?? res?.content ?? '';
      return text.trim() || null;
    }
  } catch {
    return null;
  }
  return null;
}

export async function generateLunarAiText(params: {
  mode: AiGenerateMode;
  prompt: string;
  context: AiGameContext;
  cacheKey?: string;
}): Promise<AiCallResult> {
  const storage = getSafeStorage();
  const currentQuota = loadQuotaRecord(storage);
  const check = checkAndReserveQuota(currentQuota, params.cacheKey);

  if (!check.allowed) {
    saveQuotaRecord(storage, check.nextRecord);
    return {
      ok: false,
      error: check.reason ?? '今日 AI 对话次数已达 100 次上限。',
      fromCache: false,
      provider: 'none',
      quota: check.nextRecord,
    };
  }

  if (check.fromCache && check.cachedText) {
    return {
      ok: true,
      text: check.cachedText,
      fromCache: true,
      provider: 'cache',
      quota: check.nextRecord,
    };
  }

  // Reserve quota immediately and persist so parallel clicks cannot exceed 100/day
  let reservedRecord = check.nextRecord;
  saveQuotaRecord(storage, reservedRecord);

  const systemHint =
    '你是《月面洁癖计划》里的月球本人，请用幽默治愈的纯中文回复（60-100字，无英文无Markdown）。';

  // 1. Prefer Xiaohongshu Mini-Tool native AI container when running inside XHS
  const xhsText = await tryXhsNativeAi(params.prompt, systemHint);
  if (xhsText) {
    if (params.cacheKey) {
      reservedRecord = storeCachedResponse(reservedRecord, params.cacheKey, xhsText);
      saveQuotaRecord(storage, reservedRecord);
    }
    return {
      ok: true,
      text: xhsText,
      fromCache: false,
      provider: 'xhs',
      quota: reservedRecord,
    };
  }

  // 2. Standard web server-side Gemini proxy (/api/ai/generate)
  try {
    const response = await fetch('/api/ai/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: params.mode,
        prompt: params.prompt,
        context: params.context,
      }),
    });

    const data = (await response.json().catch(() => ({}))) as { text?: string; error?: string };

    if (!response.ok || !data.text) {
      const refunded = refundReservedQuota(reservedRecord);
      saveQuotaRecord(storage, refunded);
      return {
        ok: false,
        error: data.error ?? '月球电波暂时连接失败，本次未扣除额度。',
        fromCache: false,
        provider: 'none',
        quota: refunded,
      };
    }

    const cleanText = data.text.trim();
    if (params.cacheKey) {
      reservedRecord = storeCachedResponse(reservedRecord, params.cacheKey, cleanText);
      saveQuotaRecord(storage, reservedRecord);
    }

    return {
      ok: true,
      text: cleanText,
      fromCache: false,
      provider: 'gemini',
      quota: reservedRecord,
    };
  } catch {
    const refunded = refundReservedQuota(reservedRecord);
    saveQuotaRecord(storage, refunded);
    return {
      ok: false,
      error: '网络信号中断，月球电波未送达（已自动退还本次额度）。',
      fromCache: false,
      provider: 'none',
      quota: refunded,
    };
  }
}
