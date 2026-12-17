import React, { useState } from 'react';
import { X, Send, Sparkles, Check, Lock } from 'lucide-react';
import {
  ENTITY_CODEX,
  EquipmentItem,
  EquipmentSlot,
  RELIC_CATALOG,
  RelicDef,
} from '../game/catalog';
import {
  AiQuotaRecord,
  DAILY_AI_LIMIT,
  getRemainingQuota,
  isConservingQuota,
} from '../game/aiQuota';
import { PlayerProgressState, getItemsBySlot } from '../game/rules';
import {
  EntityIconSvg,
  EquipmentPreviewSvg,
  LunarCoinSvg,
  RelicIconSvg,
} from './LunarIcons';

export interface RadioMessage {
  id: string;
  sender: 'player' | 'moon' | 'system';
  text: string;
  fromCache?: boolean;
}

/* ==================== Visual Stat Mini-Bar Helper ==================== */

const StatBarRow: React.FC<{ label: string; value: number; max: number; color: string }> = ({
  label,
  value,
  max,
  color,
}) => {
  if (value <= 0) return null;
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className="flex items-center gap-2 text-[11px]">
      <span className="w-7 text-[#94a3b8] shrink-0">{label}</span>
      <div className="flex-1 h-1.5 rounded-full bg-[#1a253d] overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
      <span className="w-9 text-right font-num text-[#e2e8f0] shrink-0">+{Math.round(value * 100)}%</span>
    </div>
  );
};

/* ==================== 1. 装备库 (Visual-First Equipment Drawer) ==================== */

interface GearDrawerProps {
  progress: PlayerProgressState;
  onSelectOrBuy: (itemId: string) => void;
  onClose: () => void;
}

export const GearDrawer: React.FC<GearDrawerProps> = ({ progress, onSelectOrBuy, onClose }) => {
  const [activeSlot, setActiveSlot] = useState<EquipmentSlot>('handle');
  const items: EquipmentItem[] = getItemsBySlot(activeSlot);

  const slotTabs: Array<{ id: EquipmentSlot; label: string }> = [
    { id: 'handle', label: '牙刷柄' },
    { id: 'bristle', label: '刷毛头' },
    { id: 'paste', label: '牙膏' },
  ];

  return (
    <div className="fixed inset-0 z-30 bg-[#04070f]/80 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="牙刷装备"
        className="w-full max-w-2xl max-h-[86vh] bg-[#0c1322] border border-[#334155] rounded-xl flex flex-col overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#1e293b]">
          <h2 className="text-lg font-bold text-[#f8fafc]">牙刷换装</h2>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 font-num text-sm font-bold text-[#fde68a]">
              <LunarCoinSvg className="w-4 h-4" />
              {Math.round(progress.coins)}
            </span>
            <button
              type="button"
              aria-label="关闭装备库"
              onClick={onClose}
              className="w-9 h-9 rounded-lg bg-[#162136] hover:bg-[#1e2d4a] text-[#cbd5e1] flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="px-5 pt-3.5">
          <div className="inline-flex items-center gap-1 p-1 bg-[#141e33] rounded-lg border border-[#24324f]">
            {slotTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSlot(tab.id)}
                className={`px-4 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  activeSlot === tab.id
                    ? 'bg-[#5eead4] text-[#05141a] font-bold'
                    : 'text-[#94a3b8] hover:text-[#f8fafc]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5 overflow-y-auto lunar-scroll grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {items.map((item) => {
            const owned = progress.ownedEquipmentIds.includes(item.id);
            const equipped = progress.equipped[item.slot] === item.id;
            const canAfford = progress.coins >= item.cost;

            return (
              <div
                key={item.id}
                className={`p-3.5 rounded-lg border flex flex-col justify-between gap-3 ${
                  equipped
                    ? 'bg-[#102430] border-[#5eead4]'
                    : 'bg-[#11192b] border-[#24324f]'
                }`}
              >
                <div>
                  <div className="flex items-center gap-3">
                    <EquipmentPreviewSvg item={item} className="w-16 h-11 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <h3 className="text-sm font-bold text-[#f8fafc] truncate">{item.name}</h3>
                        {equipped && <Check className="w-4 h-4 text-[#5eead4] shrink-0" />}
                      </div>
                      {item.cost === 0 && (
                        <span className="text-[11px] text-[#64748b]">初始标配</span>
                      )}
                    </div>
                  </div>

                  {/* Visual stat bars */}
                  <div className="mt-3 space-y-1.5">
                    <StatBarRow label="移速" value={item.speedBonus} max={0.45} color="#38bdf8" />
                    <StatBarRow label="刷幅" value={item.radiusBonus} max={0.45} color="#5eead4" />
                    <StatBarRow label="刷力" value={item.powerBonus} max={0.6} color="#fb923c" />
                    <StatBarRow label="金币" value={item.coinBonus} max={0.65} color="#fbbf24" />
                    <StatBarRow label="急速" value={item.cooldownReduction} max={0.35} color="#c084fc" />
                  </div>
                </div>

                <button
                  type="button"
                  disabled={equipped || (!owned && !canAfford)}
                  onClick={() => onSelectOrBuy(item.id)}
                  className={`min-h-[38px] w-full rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    equipped
                      ? 'bg-[#16343d] text-[#5eead4] cursor-default'
                      : owned
                      ? 'bg-[#1d2d4a] hover:bg-[#273d63] text-[#f8fafc]'
                      : canAfford
                      ? 'bg-[#fde68a] hover:bg-[#fef08a] text-[#1c1304]'
                      : 'bg-[#172033] text-[#64748b] cursor-not-allowed'
                  }`}
                >
                  {equipped ? (
                    '使用中'
                  ) : owned ? (
                    '换上'
                  ) : (
                    <>
                      <LunarCoinSvg className="w-3.5 h-3.5" />
                      <span className="font-num">{item.cost}</span> 解锁
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ==================== 2. 月面图鉴 (Visual 24-Icon Codex Grid) ==================== */

interface CodexDrawerProps {
  discoveredRelicIds: string[];
  quota: AiQuotaRecord;
  aiLoadingKey: string | null;
  aiError: string | null;
  onRequestRelicAppraisal: (relic: RelicDef) => void;
  onClose: () => void;
}

export const CodexDrawer: React.FC<CodexDrawerProps> = ({
  discoveredRelicIds,
  quota,
  aiLoadingKey,
  aiError,
  onRequestRelicAppraisal,
  onClose,
}) => {
  const [tab, setTab] = useState<'relics' | 'entities'>('relics');
  const [rarityFilter, setRarityFilter] = useState<'全部' | '传说' | '稀有' | '罕见' | '普通' | '已收集'>('全部');
  const [selectedRelicId, setSelectedRelicId] = useState<string>(
    discoveredRelicIds[0] ?? RELIC_CATALOG[0].id
  );
  const remaining = getRemainingQuota(quota);
  const selectedRelic = RELIC_CATALOG.find((r) => r.id === selectedRelicId) ?? RELIC_CATALOG[0];
  const selectedFound = discoveredRelicIds.includes(selectedRelic.id);
  const selectedCacheKey = `relic:${selectedRelic.id}`;
  const selectedNote = quota.cache[selectedCacheKey];
  const selectedLoading = aiLoadingKey === selectedCacheKey;

  const filteredRelics = RELIC_CATALOG.filter((relic) => {
    if (rarityFilter === '全部') return true;
    if (rarityFilter === '已收集') return discoveredRelicIds.includes(relic.id);
    return relic.rarity === rarityFilter;
  });

  const rarityTextColor = (rarity: RelicDef['rarity']) =>
    rarity === '传说'
      ? 'text-[#fbbf24]'
      : rarity === '稀有'
      ? 'text-[#c084fc]'
      : rarity === '罕见'
      ? 'text-[#38bdf8]'
      : 'text-[#94a3b8]';

  return (
    <div className="fixed inset-0 z-30 bg-[#04070f]/80 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="月面图鉴"
        className="w-full max-w-3xl max-h-[88vh] bg-[#0c1322] border border-[#334155] rounded-xl flex flex-col overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#1e293b]">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-[#f8fafc]">月面图鉴</h2>
            <span className="font-num text-xs text-[#fde68a]">
              {discoveredRelicIds.length}/{RELIC_CATALOG.length}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-num text-xs text-[#94a3b8]">AI {remaining}/{DAILY_AI_LIMIT}</span>
            <button
              type="button"
              aria-label="关闭月面图鉴"
              onClick={onClose}
              className="w-9 h-9 rounded-lg bg-[#162136] hover:bg-[#1e2d4a] text-[#cbd5e1] flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="px-5 pt-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1 p-1 bg-[#141e33] rounded-lg border border-[#24324f]">
            <button
              type="button"
              onClick={() => setTab('relics')}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md cursor-pointer whitespace-nowrap ${
                tab === 'relics' ? 'bg-[#fde68a] text-[#171104] font-bold' : 'text-[#94a3b8] hover:text-[#f8fafc]'
              }`}
            >
              月球宝物 ({discoveredRelicIds.length}/{RELIC_CATALOG.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('entities')}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md cursor-pointer whitespace-nowrap ${
                tab === 'entities' ? 'bg-[#fde68a] text-[#171104] font-bold' : 'text-[#94a3b8] hover:text-[#f8fafc]'
              }`}
            >
              月尘生物 ({ENTITY_CODEX.length})
            </button>
          </div>

          {tab === 'relics' && (
            <div className="flex flex-wrap items-center gap-1">
              {(['全部', '传说', '稀有', '罕见', '普通', '已收集'] as const).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setRarityFilter(filter)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors ${
                    rarityFilter === filter
                      ? 'bg-[#1c3252] text-[#5eead4] border border-[#5eead4]/60'
                      : 'bg-[#11192b] text-[#94a3b8] border border-[#22304a] hover:text-[#f8fafc]'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          )}
        </div>

        {aiError && (
          <div className="mx-5 mt-2.5 px-3 py-1.5 rounded-lg bg-[#271019] border border-[#fb7185]/60 text-xs text-[#fecdd3]">
            {aiError}
          </div>
        )}

        <div className="p-5 overflow-y-auto lunar-scroll space-y-4">
          {tab === 'relics' ? (
            <>
              {/* Visual Detail Showcase Strip for selected tile */}
              <div className="p-3.5 rounded-xl bg-[#101a2e] border border-[#283c61] flex flex-col sm:flex-row sm:items-center gap-3.5">
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <RelicIconSvg
                    kind={selectedRelic.iconKind}
                    accentHex={selectedRelic.accentHex}
                    locked={!selectedFound}
                    className="w-14 h-14 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-[#f8fafc] truncate">
                        {selectedFound ? selectedRelic.name : '未发掘月球宝物'}
                      </h3>
                      <span className={`text-[11px] font-bold shrink-0 ${rarityTextColor(selectedRelic.rarity)}`}>
                        {selectedRelic.rarity}
                      </span>
                      {selectedFound && (
                        <span className="font-num text-[11px] text-[#fde68a] shrink-0">
                          +{selectedRelic.coinReward} 🪙
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#cbd5e1] mt-1 leading-relaxed">
                      {selectedFound ? selectedRelic.localLore : '在月面找到对应光柱与土堆，按住刷洗即可解锁图鉴'}
                    </p>
                    {selectedFound && (
                      <p className="mt-1.5 text-[11px] text-[#5eead4] bg-[#091c22] border border-[#1d4e4f]/70 rounded-md px-2.5 py-1">
                        收集反馈：{selectedRelic.collectFeedback}
                      </p>
                    )}
                    {selectedFound && selectedNote && (
                      <p className="mt-2 text-xs text-[#99f6e4] bg-[#091c22] border border-[#1d4e4f] rounded-md px-2.5 py-1.5 leading-relaxed">
                        {selectedNote}
                      </p>
                    )}
                  </div>
                </div>

                {selectedFound && !selectedNote && (
                  <button
                    type="button"
                    disabled={selectedLoading || remaining <= 0}
                    onClick={() => onRequestRelicAppraisal(selectedRelic)}
                    className="min-h-[38px] px-3.5 rounded-lg bg-[#162a47] hover:bg-[#1f3a61] disabled:opacity-45 border border-[#2d4c7a] text-xs font-medium text-[#bae6fd] inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#5eead4]" />
                    {selectedLoading ? '鉴宝中…' : 'AI 鉴宝 (-1)'}
                  </button>
                )}
              </div>

              {/* 74-Item Visual Icon Grid */}
              {filteredRelics.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#64748b]">
                  当前筛选下暂无已收集的宝物，快去月面发掘吧！
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                  {filteredRelics.map((relic) => {
                    const found = discoveredRelicIds.includes(relic.id);
                    const isSelected = relic.id === selectedRelic.id;
                    const rarityRing =
                      relic.rarity === '传说'
                        ? 'border-[#fbbf24]/65'
                        : relic.rarity === '稀有'
                        ? 'border-[#c084fc]/60'
                        : relic.rarity === '罕见'
                        ? 'border-[#38bdf8]/55'
                        : 'border-[#283a5c]';

                    return (
                      <button
                        key={relic.id}
                        type="button"
                        onClick={() => setSelectedRelicId(relic.id)}
                        className={`p-2.5 rounded-lg border flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#172844] border-[#5eead4]'
                            : found
                            ? `bg-[#10182b] hover:bg-[#15223b] ${rarityRing}`
                            : 'bg-[#0a101d] hover:bg-[#101829] border-[#1a2438]'
                        }`}
                      >
                        <RelicIconSvg
                          kind={relic.iconKind}
                          accentHex={relic.accentHex}
                          locked={!found}
                          className="w-10 h-10"
                        />
                        <span className="text-[11px] font-medium text-[#e2e8f0] truncate max-w-full">
                          {found ? relic.name : '???'}
                        </span>
                        <span className={`text-[10px] font-semibold ${rarityTextColor(relic.rarity)}`}>
                          {relic.rarity}
                        </span>
                        {!found && <Lock className="w-3 h-3 text-[#475569]" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {ENTITY_CODEX.map((entity) => (
                <div
                  key={entity.id}
                  className="p-4 rounded-xl bg-[#10192b] border border-[#24324f] flex flex-col items-center text-center gap-2"
                >
                  <EntityIconSvg id={entity.id} className="w-14 h-14" />
                  <h3 className="text-sm font-bold text-[#f8fafc]">{entity.name}</h3>
                  <span className="text-[11px] text-[#94a3b8]">{entity.tag}</span>
                  <div className="mt-1 px-2.5 py-1 rounded-md bg-[#0a1a22] border border-[#1d4e4f] text-[11px] text-[#5eead4]">
                    {entity.counterShort}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ==================== 3. 月球电台 (Compact AI Moon Radio) ==================== */

interface RadioDrawerProps {
  quota: AiQuotaRecord;
  messages: RadioMessage[];
  loading: boolean;
  error: string | null;
  onSendMessage: (text: string) => void;
  onToggleAutoEnhance: (enabled: boolean) => void;
  onClose: () => void;
}

const QUICK_PROMPTS = [
  '夸夸我的刷法',
  '哪块月面最脏？',
  '讲个月球冷笑话',
  '点评我的牙刷',
];

export const RadioDrawer: React.FC<RadioDrawerProps> = ({
  quota,
  messages,
  loading,
  error,
  onSendMessage,
  onToggleAutoEnhance,
  onClose,
}) => {
  const [draft, setDraft] = useState('');
  const remaining = getRemainingQuota(quota);
  const conserving = isConservingQuota(quota);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || loading || remaining <= 0) return;
    setDraft('');
    onSendMessage(text);
  };

  return (
    <div className="fixed inset-0 z-30 bg-[#04070f]/80 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="月球电台"
        className="w-full max-w-lg max-h-[85vh] bg-[#0c1322] border border-[#334155] rounded-xl flex flex-col overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#1e293b]">
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg font-bold text-[#f8fafc]">月球电台</h2>
            <span className="font-num text-xs text-[#5eead4]">
              {remaining}/{DAILY_AI_LIMIT}
            </span>
          </div>
          <button
            type="button"
            aria-label="关闭月球电台"
            onClick={onClose}
            className="w-9 h-9 rounded-lg bg-[#162136] hover:bg-[#1e2d4a] text-[#cbd5e1] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Visual Quota Bar */}
        <div className="px-5 py-2.5 bg-[#090f1c] border-b border-[#1e293b]">
          <div className="flex items-center justify-between gap-2 text-xs">
            <div className="flex-1 h-1.5 rounded-full bg-[#1e293b] overflow-hidden">
              <div
                className={`h-full rounded-full ${conserving ? 'bg-[#fbbf24]' : 'bg-[#38bdf8]'}`}
                style={{ width: `${(remaining / DAILY_AI_LIMIT) * 100}%` }}
              />
            </div>
            <label className="flex items-center gap-1.5 text-[11px] text-[#94a3b8] cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={quota.autoEnhance}
                onChange={(e) => onToggleAutoEnhance(e.target.checked)}
                className="accent-[#5eead4]"
              />
              <span>奇遇自动吐槽</span>
            </label>
          </div>
        </div>

        <div className="flex-1 min-h-[200px] p-4 overflow-y-auto lunar-scroll space-y-2.5">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.sender === 'player' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] px-3.5 py-2 rounded-lg text-xs sm:text-sm leading-relaxed ${
                  msg.sender === 'player'
                    ? 'bg-[#16343d] text-[#e6fffa] border border-[#2b6a72]'
                    : 'bg-[#131d33] text-[#f1f5f9] border border-[#293a5c]'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {loading && <div className="text-xs text-[#38bdf8]">电波接收中…</div>}
          {error && (
            <div className="px-3 py-1.5 rounded-lg bg-[#271019] border border-[#fb7185]/60 text-xs text-[#fecdd3]">
              {error}
            </div>
          )}
        </div>

        <div className="p-3.5 border-t border-[#1e293b] bg-[#0a101d] space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={loading || remaining <= 0}
                onClick={() => onSendMessage(q)}
                className="px-2.5 py-1 rounded-md bg-[#142038] hover:bg-[#1c2d4d] disabled:opacity-45 border border-[#243554] text-[11px] text-[#cbd5e1] cursor-pointer transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={100}
              disabled={loading || remaining <= 0}
              placeholder={remaining > 0 ? '发条消息给月球…' : '今日额度已用完'}
              aria-label="输入对月球说的话"
              className="flex-1 min-h-[40px] px-3 rounded-lg bg-[#11192b] border border-[#2a3b5c] text-sm text-[#f8fafc] placeholder-[#64748b] focus:outline-none focus:border-[#5eead4]"
            />
            <button
              type="submit"
              disabled={loading || remaining <= 0 || !draft.trim()}
              aria-label="发送电波"
              className="min-h-[40px] px-3.5 rounded-lg bg-[#5eead4] hover:bg-[#7ef3dc] disabled:opacity-45 text-[#05141a] font-bold text-sm flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
