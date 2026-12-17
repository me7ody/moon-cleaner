import React from 'react';
import { BookOpen, Radio } from 'lucide-react';
import { TitleEmblemSvg } from './LunarIcons';

interface TitleOverlayProps {
  bestCleanPercent: number;
  discoveredCount: number;
  totalRelics: number;
  remainingAiQuota: number;
  onStart: () => void;
  onOpenCodex: () => void;
  onOpenRadio: () => void;
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({
  bestCleanPercent,
  discoveredCount,
  totalRelics,
  remainingAiQuota,
  onStart,
  onOpenCodex,
  onOpenRadio,
}) => {
  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-6 sm:p-10 md:p-14">
      {/* Main negative-space lockup anchored on left calm cosmos */}
      <div className="my-auto max-w-md pointer-events-auto">
        <TitleEmblemSvg />

        <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onStart();
            }}
            className="min-h-[48px] px-7 py-3 rounded-lg bg-[#5eead4] hover:bg-[#7ef3dc] active:scale-[0.98] text-[#05131a] font-bold text-base tracking-wide transition-transform cursor-pointer shadow-[0_10px_28px_rgba(94,234,212,0.28)] whitespace-nowrap"
          >
            开始刷月球
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenCodex();
            }}
            className="min-h-[48px] px-4 py-3 rounded-lg bg-[#0d1526]/92 hover:bg-[#16233d] text-[#e2e8f0] border border-[#334155] font-medium text-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 text-[#fde68a]" />
            <span className="font-num">
              图鉴 {discoveredCount}/{totalRelics}
            </span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenRadio();
            }}
            className="min-h-[48px] px-4 py-3 rounded-lg bg-[#0d1526]/92 hover:bg-[#16233d] text-[#cbd5e1] border border-[#334155] font-medium text-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Radio className="w-4 h-4 text-[#38bdf8]" />
            <span>电台</span>
          </button>
        </div>

        {/* Quiet inline numeric record line */}
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#cbd5e1] hud-text-stroke font-num">
          <span>最高 {Math.round(bestCleanPercent)}%</span>
          <span aria-hidden="true">·</span>
          <span>AI {remainingAiQuota}/100</span>
          <span aria-hidden="true">·</span>
          <span>85% 通关</span>
        </div>
      </div>

      {/* Minimal visual keycap hint strip */}
      <div className="w-full flex items-center justify-center gap-3 sm:gap-5 text-xs text-[#cbd5e1] hud-text-stroke">
        <span className="hidden sm:inline-flex items-center gap-1.5">
          <kbd className="px-1.5 py-0.5 rounded bg-[#0f172a]/90 border border-[#334155] font-num text-[11px]">WASD</kbd>
          移动
        </span>
        <span className="hidden sm:inline-flex items-center gap-1.5">
          <kbd className="px-1.5 py-0.5 rounded bg-[#0f172a]/90 border border-[#334155] font-num text-[11px]">Space</kbd>
          刷洗
        </span>
        <span className="hidden sm:inline-flex items-center gap-1.5">
          <kbd className="px-1.5 py-0.5 rounded bg-[#0f172a]/90 border border-[#334155] font-num text-[11px]">1-4</kbd>
          技能
        </span>
        <span className="sm:hidden">拖拽月面刷洗 · 触碰金色盲盒</span>
      </div>
    </div>
  );
};
