import { EQUIPMENT_CATALOG, EquipmentItem, EquipmentSlot } from './catalog';

export const VICTORY_CLEAN_TARGET = 85;
export const MAX_INTEGRITY = 5;

export type TutorialStep = 'move' | 'scrub' | 'skill' | 'done';

export interface EquippedLoadout {
  handle: string;
  bristle: string;
  paste: string;
}

export interface ActiveBuff {
  type: 'speed' | 'power' | 'coins';
  remaining: number;
  label: string;
}

export interface PlayerProgressState {
  coins: number;
  ownedEquipmentIds: string[];
  equipped: EquippedLoadout;
  discoveredRelicIds: string[];
  bestCleanPercent: number;
  bestClearSeconds: number | null;
  tutorialDone: boolean;
}

export interface EffectiveStats {
  moveSpeed: number;
  scrubRadius: number;
  scrubPower: number;
  coinMultiplier: number;
  cooldownMultiplier: number;
  handleItem: EquipmentItem;
  bristleItem: EquipmentItem;
  pasteItem: EquipmentItem;
}

export function createInitialProgress(): PlayerProgressState {
  return {
    coins: 60,
    ownedEquipmentIds: ['handle-apollo', 'bristle-soft', 'paste-mint'],
    equipped: {
      handle: 'handle-apollo',
      bristle: 'bristle-soft',
      paste: 'paste-mint',
    },
    discoveredRelicIds: [],
    bestCleanPercent: 0,
    bestClearSeconds: null,
    tutorialDone: false,
  };
}

export function advanceTutorialStep(
  current: TutorialStep,
  action: 'moved' | 'scrubbed' | 'usedSkill' | 'skip'
): TutorialStep {
  if (action === 'skip' || current === 'done') return 'done';
  if (current === 'move' && action === 'moved') return 'scrub';
  if (current === 'scrub' && action === 'scrubbed') return 'skill';
  if (current === 'skill' && action === 'usedSkill') return 'done';
  return current;
}

export function findEquipment(id: string): EquipmentItem {
  return EQUIPMENT_CATALOG.find((item) => item.id === id) ?? EQUIPMENT_CATALOG[0];
}

export function computeEffectiveStats(
  equipped: EquippedLoadout,
  activeBuff: ActiveBuff | null,
  sonicActive: boolean
): EffectiveStats {
  const handleItem = findEquipment(equipped.handle);
  const bristleItem = findEquipment(equipped.bristle);
  const pasteItem = findEquipment(equipped.paste);

  const items = [handleItem, bristleItem, pasteItem];
  let speedMult = 1 + items.reduce((sum, item) => sum + item.speedBonus, 0);
  let radiusMult = 1 + items.reduce((sum, item) => sum + item.radiusBonus, 0);
  let powerMult = 1 + items.reduce((sum, item) => sum + item.powerBonus, 0);
  let coinMult = 1 + items.reduce((sum, item) => sum + item.coinBonus, 0);
  const cdRed = Math.min(0.5, items.reduce((sum, item) => sum + item.cooldownReduction, 0));

  if (sonicActive) {
    speedMult *= 1.32;
    powerMult *= 2.2;
    radiusMult *= 1.25;
  }

  if (activeBuff && activeBuff.remaining > 0) {
    if (activeBuff.type === 'speed') speedMult *= 1.38;
    if (activeBuff.type === 'power') powerMult *= 1.75;
    if (activeBuff.type === 'coins') coinMult *= 2.0;
  }

  return {
    moveSpeed: 3.1 * speedMult,
    scrubRadius: 1.0 * radiusMult,
    scrubPower: 1.0 * powerMult,
    coinMultiplier: coinMult,
    cooldownMultiplier: 1 - cdRed,
    handleItem,
    bristleItem,
    pasteItem,
  };
}

export interface PurchaseResult {
  ok: boolean;
  reason?: string;
  nextProgress: PlayerProgressState;
}

export function purchaseOrEquipItem(
  progress: PlayerProgressState,
  itemId: string
): PurchaseResult {
  const item = EQUIPMENT_CATALOG.find((e) => e.id === itemId);
  if (!item) {
    return { ok: false, reason: '未找到该装备', nextProgress: progress };
  }

  const alreadyOwned = progress.ownedEquipmentIds.includes(item.id);
  if (alreadyOwned) {
    return {
      ok: true,
      nextProgress: {
        ...progress,
        equipped: {
          ...progress.equipped,
          [item.slot]: item.id,
        },
      },
    };
  }

  if (progress.coins < item.cost) {
    return {
      ok: false,
      reason: `月尘币不足，还差 ${item.cost - progress.coins} 枚`,
      nextProgress: progress,
    };
  }

  return {
    ok: true,
    nextProgress: {
      ...progress,
      coins: progress.coins - item.cost,
      ownedEquipmentIds: [...progress.ownedEquipmentIds, item.id],
      equipped: {
        ...progress.equipped,
        [item.slot]: item.id,
      },
    },
  };
}

export function unlockRelic(
  progress: PlayerProgressState,
  relicId: string,
  coinReward: number
): { newlyDiscovered: boolean; nextProgress: PlayerProgressState } {
  const already = progress.discoveredRelicIds.includes(relicId);
  const bonus = already ? Math.round(coinReward * 0.4) : coinReward;
  return {
    newlyDiscovered: !already,
    nextProgress: {
      ...progress,
      coins: progress.coins + bonus,
      discoveredRelicIds: already
        ? progress.discoveredRelicIds
        : [...progress.discoveredRelicIds, relicId],
    },
  };
}

export function applyIntegrityDelta(current: number, delta: number): number {
  return Math.max(0, Math.min(MAX_INTEGRITY, Math.round(current + delta)));
}

export function computeScrubCoinReward(
  cellsCleaned: number,
  combo: number,
  coinMultiplier: number
): number {
  if (cellsCleaned <= 0) return 0;
  const comboFactor = 1 + Math.min(2.0, combo * 0.04);
  return Math.max(1, Math.round(cellsCleaned * 1.6 * comboFactor * coinMultiplier));
}

export function checkVictoryReached(cleanPercent: number, alreadyWonRun: boolean): boolean {
  return !alreadyWonRun && cleanPercent >= VICTORY_CLEAN_TARGET;
}

export function checkDefeatReached(integrity: number): boolean {
  return integrity <= 0;
}

export function formatClockTime(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getItemsBySlot(slot: EquipmentSlot): EquipmentItem[] {
  return EQUIPMENT_CATALOG.filter((item) => item.slot === slot);
}
