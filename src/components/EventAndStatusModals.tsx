import React from 'react';
import { Sparkles } from 'lucide-react';
import { RandomEventChoice, RandomEventDef } from '../game/catalog';
import { HudSnapshot } from '../game/lunarEngine';
import { formatClockTime } from '../game/rules';
import { EventSceneSvg } from './LunarIcons';

/* ==================== 1. 随机奇遇弹窗 (Visual-First Event Modal) ==================== */

interface RandomEventModalProps {
  event: RandomEventDef;
  milestoneTag?: string;
  aiCommentary: string | null;
  aiLoading: boolean;
  aiError: string | null;
  remainingQuota: number;
  onRequestAiTwist: () => void;
  onChoose: (choice: RandomEventChoice) => void;
}

export const RandomEventModal: React.FC<RandomEventModalProps> = ({
  event,
  milestoneTag,
  aiCommentary,
  aiLoading,
  aiError,
  remainingQuota,
  onRequestAiTwist,
  onChoose,
}) => {
  return (
    <div className="fixed inset-0 z-30 bg-[#04070f]/78 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={event.title}
        className="w-full max-w-md bg-[#0c1322] border border-[#38bdf8]/60 rounded-xl p-5 shadow-[0_24px_60px_rgba(0,0,0,0.8)]"
      >
        <div className="flex items-center justify-between gap-2 text-xs text-[#38bdf8]">
          <span>奇遇{milestoneTag ? ` · ${milestoneTag}` : ''}</span>
          <span className="font-num text-[#94a3b8]">AI {remainingQuota}/100</span>
        </div>

        {/* Visual Scene Graphic + Title */}
        <div className="mt-3 flex items-center gap-3.5">
          <EventSceneSvg kind={event.sceneKind} className="w-20 h-14 shrink-0" />
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold text-[#f8fafc] leading-snug">{event.title}</h2>
            <p className="mt-1 text-xs text-[#cbd5e1] leading-relaxed">{event.scene}</p>
          </div>
        </div>

        {/* Optional compact AI live reaction */}
        <div className="mt-3.5">
          {aiCommentary ? (
            <div className="px-3 py-2 rounded-lg bg-[#0a1d24] border border-[#235d67] text-xs text-[#ccfbf1] leading-relaxed">
              {aiCommentary}
            </div>
          ) : (
            <button
              type="button"
              disabled={aiLoading || remainingQuota <= 0}
              onClick={onRequestAiTwist}
              className="min-h-[34px] px-3 py-1 rounded-lg bg-[#14223a] hover:bg-[#1c3052] disabled:opacity-45 border border-[#2a4269] text-xs font-medium text-[#bae6fd] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#5eead4]" />
              {aiLoading ? '接收月球吐槽…' : 'AI 听月球吐槽 (-1)'}
            </button>
          )}
          {aiError && <p className="mt-1 text-xs text-[#fecdd3]">{aiError}</p>}
        </div>

        {/* Crisp Choice Cards with compact reward tags */}
        <div className="mt-4 space-y-2.5">
          {event.choices.map((choice) => (
            <button
              key={choice.id}
              type="button"
              onClick={() => onChoose(choice)}
              className="w-full text-left p-3 rounded-lg bg-[#111b30] hover:bg-[#182745] border border-[#2b3d61] hover:border-[#5eead4] transition-colors cursor-pointer"
            >
              <div className="text-sm font-bold text-[#f8fafc]">{choice.label}</div>
              <div className="mt-1.5 flex flex-wrap gap-2 text-xs font-num text-[#5eead4]">
                {choice.badges.map((badge) => (
                  <span key={badge}>{badge}</span>
                ))}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ==================== 2. 暂停弹窗 (Pause Modal) ==================== */

interface PauseModalProps {
  cleanPercent: number;
  elapsedSeconds: number;
  onResume: () => void;
  onRestart: () => void;
  onReplayGuide: () => void;
  onReturnTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  cleanPercent,
  elapsedSeconds,
  onResume,
  onRestart,
  onReplayGuide,
  onReturnTitle,
}) => (
  <div className="fixed inset-0 z-30 bg-[#04070f]/80 flex items-center justify-center p-4">
    <div
      role="dialog"
      aria-modal="true"
      aria-label="游戏已暂停"
      className="w-full max-w-sm bg-[#0c1322] border border-[#334155] rounded-xl p-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.8)]"
    >
      <h2 className="text-xl font-bold text-[#f8fafc]">暂停</h2>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="p-3 rounded-lg bg-[#111a2c] border border-[#24324f]">
          <div className="text-[11px] text-[#94a3b8]">洁净度</div>
          <div className="font-num text-xl font-bold text-[#5eead4] mt-0.5">{Math.round(cleanPercent)}%</div>
        </div>
        <div className="p-3 rounded-lg bg-[#111a2c] border border-[#24324f]">
          <div className="text-[11px] text-[#94a3b8]">用时</div>
          <div className="font-num text-xl font-bold text-[#f8fafc] mt-0.5">{formatClockTime(elapsedSeconds)}</div>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-2">
        <button
          type="button"
          onClick={onResume}
          className="min-h-[44px] w-full rounded-lg bg-[#5eead4] hover:bg-[#7ef3dc] text-[#05141a] font-bold text-sm cursor-pointer"
        >
          继续
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="min-h-[42px] w-full rounded-lg bg-[#162238] hover:bg-[#1f304f] text-[#e2e8f0] border border-[#334155] font-medium text-sm cursor-pointer"
        >
          重新开始
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onReplayGuide}
            className="min-h-[38px] rounded-lg bg-[#10192b] hover:bg-[#17243d] text-[#cbd5e1] border border-[#24324f] text-xs font-medium cursor-pointer"
          >
            新手指引
          </button>
          <button
            type="button"
            onClick={onReturnTitle}
            className="min-h-[38px] rounded-lg bg-[#10192b] hover:bg-[#17243d] text-[#94a3b8] hover:text-[#f8fafc] border border-[#24324f] text-xs font-medium cursor-pointer"
          >
            回主界面
          </button>
        </div>
      </div>
    </div>
  </div>
);

/* ==================== 3. 胜利 / 失败 结算弹窗 (Outcome Modal) ==================== */

interface OutcomeModalProps {
  outcome: 'victory' | 'defeat';
  snapshot: HudSnapshot;
  discoveredCount: number;
  totalRelics: number;
  aiReport: string | null;
  aiReportLoading: boolean;
  aiReportError: string | null;
  remainingQuota: number;
  onGenerateAiReport: () => void;
  onContinueEndless?: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
}

export const OutcomeModal: React.FC<OutcomeModalProps> = ({
  outcome,
  snapshot,
  discoveredCount,
  totalRelics,
  aiReport,
  aiReportLoading,
  aiReportError,
  remainingQuota,
  onGenerateAiReport,
  onContinueEndless,
  onRestart,
  onReturnTitle,
}) => {
  const isVictory = outcome === 'victory';

  return (
    <div className="fixed inset-0 z-30 bg-[#04070f]/82 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isVictory ? '月球验收通关' : '刷毛耗尽'}
        className={`w-full max-w-md bg-[#0c1322] border rounded-xl p-6 shadow-[0_24px_64px_rgba(0,0,0,0.85)] ${
          isVictory ? 'border-[#5eead4]/70' : 'border-[#fb7185]/70'
        }`}
      >
        <h2 className={`text-2xl font-bold text-center ${isVictory ? 'text-[#5eead4]' : 'text-[#fda4af]'}`}>
          {isVictory ? '月球焕然一新！' : '刷毛糊住了'}
        </h2>

        <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
          <div className="p-3 rounded-lg bg-[#111a2c] border border-[#24324f]">
            <div className="text-[11px] text-[#94a3b8]">洁净度</div>
            <div className="font-num text-lg font-bold text-[#f8fafc] mt-0.5">
              {Math.round(snapshot.cleanPercent)}%
            </div>
          </div>
          <div className="p-3 rounded-lg bg-[#111a2c] border border-[#24324f]">
            <div className="text-[11px] text-[#94a3b8]">用时</div>
            <div className="font-num text-lg font-bold text-[#f8fafc] mt-0.5">
              {formatClockTime(snapshot.elapsedSeconds)}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-[#111a2c] border border-[#24324f]">
            <div className="text-[11px] text-[#94a3b8]">图鉴</div>
            <div className="font-num text-lg font-bold text-[#fde68a] mt-0.5">
              {discoveredCount}/{totalRelics}
            </div>
          </div>
        </div>

        {isVictory && (
          <div className="mt-4">
            {aiReport ? (
              <div className="p-3 rounded-lg bg-[#091c22] border border-[#25626b] text-xs sm:text-sm text-[#e6fffa] leading-relaxed">
                {aiReport}
              </div>
            ) : (
              <button
                type="button"
                disabled={aiReportLoading || remainingQuota <= 0}
                onClick={onGenerateAiReport}
                className="min-h-[40px] w-full rounded-lg bg-[#152540] hover:bg-[#1d3257] disabled:opacity-45 border border-[#2f4975] text-xs font-medium text-[#bae6fd] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#fde68a]" />
                {aiReportLoading ? '生成月球感谢信…' : `AI 月球感谢信 (-1 · 剩${remainingQuota})`}
              </button>
            )}
            {aiReportError && <p className="mt-1 text-xs text-[#fecdd3]">{aiReportError}</p>}
          </div>
        )}

        <div className="mt-5 flex flex-col gap-2">
          {isVictory && onContinueEndless && snapshot.cleanPercent < 99.5 && (
            <button
              type="button"
              onClick={onContinueEndless}
              className="min-h-[44px] w-full rounded-lg bg-[#5eead4] hover:bg-[#7ef3dc] text-[#05141a] font-bold text-sm cursor-pointer"
            >
              继续刷满 100%
            </button>
          )}
          <button
            type="button"
            data-start="true"
            onClick={onRestart}
            className={`min-h-[44px] w-full rounded-lg font-bold text-sm cursor-pointer ${
              isVictory
                ? 'bg-[#162238] hover:bg-[#1f304f] text-[#e2e8f0] border border-[#334155]'
                : 'bg-[#5eead4] hover:bg-[#7ef3dc] text-[#05141a]'
            }`}
          >
            {isVictory ? '再来一局' : '换新牙刷重来'}
          </button>
          <button
            type="button"
            onClick={onReturnTitle}
            className="min-h-[38px] w-full rounded-lg text-[#94a3b8] hover:text-[#f8fafc] text-xs font-medium cursor-pointer"
          >
            返回主界面
          </button>
        </div>
      </div>
    </div>
  );
};
