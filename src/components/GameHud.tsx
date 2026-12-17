import React from 'react';
import { BookOpen, Pause, Radio, Volume2, VolumeX, Wrench } from 'lucide-react';
import { ABILITIES, AbilityDef } from '../game/catalog';
import { HudSnapshot } from '../game/lunarEngine';
import { MAX_INTEGRITY, VICTORY_CLEAN_TARGET, formatClockTime } from '../game/rules';
import { AbilityIconSvg, BristlePipSvg, LunarCoinSvg } from './LunarIcons';

interface GameHudProps {
  hud: HudSnapshot;
  coins: number;
  discoveredCount: number;
  totalRelics: number;
  remainingAiQuota: number;
  muted: boolean;
  toast: { message: string; accent: 'mint' | 'gold' | 'rose' } | null;
  onTriggerAbility: (id: AbilityDef['id']) => void;
  onOpenGear: () => void;
  onOpenCodex: () => void;
  onOpenRadio: () => void;
  onToggleMute: () => void;
  onPause: () => void;
  onVirtualScrubChange: (active: boolean) => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  coins,
  discoveredCount,
  totalRelics,
  remainingAiQuota,
  muted,
  toast,
  onTriggerAbility,
  onOpenGear,
  onOpenCodex,
  onOpenRadio,
  onToggleMute,
  onPause,
  onVirtualScrubChange,
}) => {
  const cleanRounded = Math.round(hud.cleanPercent);
  const progressWidth = Math.min(100, Math.max(0, hud.cleanPercent));
  const targetMarkerLeft = VICTORY_CLEAN_TARGET;
  const isCriticalHp = hud.integrity <= 1;

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-3 sm:p-5">
      {/* Subtle critical low-integrity peripheral vignette */}
      {isCriticalHp && (
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            boxShadow: 'inset 0 0 90px rgba(244, 63, 94, 0.42)',
          }}
        />
      )}

      {/* TOP BAR: Compact left & right perimeter clusters (>=85% center unobstructed) */}
      <div className="flex items-start justify-between gap-2">
        {/* Top-Left: Cleanliness + Integrity Pips + Coins */}
        <div className="pointer-events-auto bg-[#0a101d]/92 border border-[#334155]/75 rounded-lg px-2.5 py-2 sm:px-3.5 sm:py-2.5 min-w-[154px] sm:min-w-[238px] shadow-[0_8px_24px_rgba(2,6,23,0.6)]">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[11px] font-medium text-[#94a3b8] tracking-wide whitespace-nowrap">月面洁净度</span>
            <div className="flex items-baseline gap-1">
              <span className="font-num text-xl sm:text-3xl font-bold leading-none text-[#f8fafc] hud-text-stroke">
                {cleanRounded}%
              </span>
              <span className="font-num text-[10px] sm:text-[11px] text-[#5eead4]">/ {VICTORY_CLEAN_TARGET}%</span>
            </div>
          </div>

          {/* Progress track with 85% victory threshold tick */}
          <div className="relative mt-1.5 sm:mt-2 h-2 w-full rounded-full bg-[#1e293b] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#5eead4] transition-transform duration-150 origin-left"
              style={{ transform: `scaleX(${progressWidth / 100})` }}
            />
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-[#fde68a]"
              style={{ left: `${targetMarkerLeft}%` }}
              title="85% 通关验收线"
            />
          </div>

          {/* Second compact row: Bristle Integrity Pips + Coins + Clock */}
          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-0.5" aria-label={`刷毛完整度 ${hud.integrity} / ${MAX_INTEGRITY}`}>
              {Array.from({ length: MAX_INTEGRITY }).map((_, idx) => {
                const state =
                  idx < hud.integrity ? (hud.integrity <= 2 ? 'low' : 'full') : 'empty';
                return <BristlePipSvg key={idx} state={state} />;
              })}
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="flex items-center gap-1 font-num font-bold text-[#fde68a]" aria-label={`月尘币 ${coins}`}>
                <LunarCoinSvg className="w-3.5 h-3.5" />
                {Math.round(coins)}
              </span>
              <span className="hidden sm:inline font-num text-[#94a3b8]">
                {formatClockTime(hud.elapsedSeconds)}
              </span>
            </div>
          </div>

          {/* Active Combo or Buff quiet line */}
          {(hud.combo >= 3 || hud.activeBuff || hud.sonicRemaining > 0) && (
            <div className="mt-1.5 pt-1.5 border-t border-[#1e293b] flex items-center justify-between gap-2 text-[11px]">
              {hud.combo >= 3 ? (
                <span className="font-num font-bold text-[#5eead4]">连刷 ×{Math.round(hud.combo)}</span>
              ) : (
                <span className="text-[#64748b]">清扫进行中</span>
              )}
              {hud.sonicRemaining > 0 ? (
                <span className="font-num text-[#38bdf8]">
                  声波超频 {hud.sonicRemaining.toFixed(1)}s
                </span>
              ) : hud.activeBuff ? (
                <span className="font-num text-[#fde68a]">
                  {hud.activeBuff.label} {hud.activeBuff.remaining.toFixed(0)}s
                </span>
              ) : null}
            </div>
          )}
        </div>

        {/* Top-Right: Compact Utility Icon Buttons (wraps cleanly into 2 tidy rows on narrow mobile with >=44px hit targets) */}
        <div className="pointer-events-auto flex flex-wrap justify-end items-center gap-1.5 sm:gap-2 max-w-[152px] sm:max-w-none">
          <button
            type="button"
            tabIndex={-1}
            aria-label={`打开装备库`}
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenGear();
            }}
            className="min-w-[44px] min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#0a101d]/92 hover:bg-[#162238] border border-[#334155]/80 text-[#e2e8f0] flex items-center justify-center gap-1.5 text-xs font-medium cursor-pointer transition-colors"
          >
            <Wrench className="w-4 h-4 text-[#5eead4]" />
            <span className="hidden md:inline whitespace-nowrap">装备</span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label={`打开月面图鉴，已发现 ${discoveredCount} 件`}
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenCodex();
            }}
            className="min-w-[44px] min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#0a101d]/92 hover:bg-[#162238] border border-[#334155]/80 text-[#e2e8f0] flex items-center justify-center gap-1.5 text-xs font-medium cursor-pointer transition-colors"
          >
            <BookOpen className="w-4 h-4 text-[#fde68a]" />
            <span className="hidden md:inline whitespace-nowrap font-num">
              图鉴 {discoveredCount}/{totalRelics}
            </span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label={`打开月球电台 AI，剩余 ${remainingAiQuota} 次`}
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenRadio();
            }}
            className="min-w-[44px] min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#0a101d]/92 hover:bg-[#162238] border border-[#334155]/80 text-[#e2e8f0] flex items-center justify-center gap-1.5 text-xs font-medium cursor-pointer transition-colors"
          >
            <Radio className="w-4 h-4 text-[#38bdf8]" />
            <span className="hidden md:inline whitespace-nowrap font-num">
              电台 {remainingAiQuota}
            </span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label={muted ? '取消静音' : '静音'}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            className="w-[44px] h-[44px] rounded-lg bg-[#0a101d]/92 hover:bg-[#162238] border border-[#334155]/80 text-[#e2e8f0] flex items-center justify-center cursor-pointer transition-colors"
          >
            {muted ? <VolumeX className="w-4 h-4 text-[#94a3b8]" /> : <Volume2 className="w-4 h-4 text-[#e2e8f0]" />}
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label="暂停游戏"
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            className="w-[44px] h-[44px] rounded-lg bg-[#0a101d]/92 hover:bg-[#162238] border border-[#334155]/80 text-[#e2e8f0] flex items-center justify-center cursor-pointer transition-colors"
          >
            <Pause className="w-4 h-4 text-[#e2e8f0]" />
          </button>
        </div>
      </div>

      {/* Transient Upper-Center Notification / Nearby World Cue (keeps central playfield 100% clear) */}
      <div className="pointer-events-none fixed top-32 sm:top-5 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 max-w-[90vw]">
        {toast && (
          <div
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium border shadow-[0_6px_20px_rgba(2,6,23,0.75)] whitespace-nowrap ${
              toast.accent === 'gold'
                ? 'bg-[#1a160a]/95 border-[#f59e0b]/70 text-[#fef08a]'
                : toast.accent === 'rose'
                ? 'bg-[#220b12]/95 border-[#fb7185]/70 text-[#fecdd3]'
                : 'bg-[#081a1a]/95 border-[#5eead4]/70 text-[#ccfbf1]'
            }`}
          >
            {toast.message}
          </div>
        )}
        {!toast && hud.nearbyHint && (
          <div className="px-3.5 py-1.5 rounded-md bg-[#0a101d]/92 border border-[#334155]/80 text-xs text-[#e2e8f0] hud-text-stroke whitespace-nowrap">
            {hud.nearbyHint}
          </div>
        )}
      </div>

      {/* BOTTOM DOCK: 4 Special Abilities + Mobile Scrub Hold */}
      <div className="flex items-end justify-center gap-2 sm:gap-3">
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 bg-[#0a101d]/90 border border-[#334155]/80 rounded-xl p-1.5 shadow-[0_10px_28px_rgba(2,6,23,0.7)]">
          {ABILITIES.map((ability) => {
            const cd = hud.cooldowns[ability.id] ?? 0;
            const ready = cd <= 0.05;
            const isActive = ability.id === 'sonicPulse' && hud.sonicRemaining > 0;
            return (
              <button
                key={ability.id}
                type="button"
                tabIndex={-1}
                aria-label={`${ability.name}，快捷键 ${ability.key}`}
                disabled={!ready}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onTriggerAbility(ability.id);
                }}
                className={`relative min-w-[66px] sm:min-w-[88px] min-h-[52px] px-2 sm:px-3 py-1.5 rounded-lg border flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#0e2d3d] border-[#38bdf8] text-[#f8fafc]'
                    : ready
                    ? 'bg-[#111b2e] hover:bg-[#192844] border-[#334155] text-[#f8fafc]'
                    : 'bg-[#0b111e] border-[#1e293b] text-[#64748b] cursor-not-allowed'
                }`}
              >
                <span className="hidden sm:block absolute top-1 left-1.5 font-num text-[10px] text-[#94a3b8]">
                  {ability.key}
                </span>
                <AbilityIconSvg id={ability.id} className="w-5 h-5" />
                <span className="text-[11px] font-medium whitespace-nowrap">
                  {ready ? ability.shortName : `${cd.toFixed(1)}s`}
                </span>
              </button>
            );
          })}

          {/* Mobile-only Hold-to-Scrub toggle button for effortless touch play */}
          <button
            type="button"
            tabIndex={-1}
            aria-label="按住强力刷洗"
            onPointerDown={() => onVirtualScrubChange(true)}
            onPointerUp={() => onVirtualScrubChange(false)}
            onPointerLeave={() => onVirtualScrubChange(false)}
            onPointerCancel={() => onVirtualScrubChange(false)}
            className={`sm:hidden min-w-[62px] min-h-[52px] px-2.5 py-1.5 rounded-lg border font-bold text-xs flex items-center justify-center whitespace-nowrap ${
              hud.scrubbing
                ? 'bg-[#5eead4] border-[#99f6e4] text-[#041418]'
                : 'bg-[#132a2c] border-[#5eead4]/60 text-[#99f6e4]'
            }`}
          >
            刷洗
          </button>
        </div>
      </div>
    </div>
  );
};
