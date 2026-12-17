import React from 'react';
import { X } from 'lucide-react';
import { TutorialStep } from '../game/rules';

interface OnboardingGuideProps {
  step: TutorialStep;
  onSkip: () => void;
}

const STEPS: TutorialStep[] = ['move', 'scrub', 'skill'];

export const OnboardingGuide: React.FC<OnboardingGuideProps> = ({ step, onSkip }) => {
  if (step === 'done') return null;

  const activeIdx = STEPS.indexOf(step);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[86px] sm:bottom-[94px] left-1/2 -translate-x-1/2 z-15 pointer-events-none"
    >
      <div className="pointer-events-auto flex items-center gap-3 px-3.5 py-2 rounded-xl bg-[#0a1222]/94 border border-[#5eead4]/65 shadow-[0_10px_28px_rgba(2,6,23,0.75)]">
        {/* Visual Gesture / Key Graphic */}
        <div className="shrink-0 flex items-center justify-center">
          {step === 'move' && (
            <svg viewBox="0 0 56 38" className="w-14 h-9" aria-hidden="true">
              <rect x="20" y="2" width="16" height="14" rx="3" fill="#162540" stroke="#5eead4" strokeWidth="1.4" />
              <text x="28" y="12.5" textAnchor="middle" fill="#f8fafc" fontSize="9" fontWeight="700">W</text>
              <rect x="2" y="20" width="16" height="14" rx="3" fill="#162540" stroke="#334155" strokeWidth="1.2" />
              <text x="10" y="30.5" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontWeight="700">A</text>
              <rect x="20" y="20" width="16" height="14" rx="3" fill="#162540" stroke="#334155" strokeWidth="1.2" />
              <text x="28" y="30.5" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontWeight="700">S</text>
              <rect x="38" y="20" width="16" height="14" rx="3" fill="#162540" stroke="#334155" strokeWidth="1.2" />
              <text x="46" y="30.5" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontWeight="700">D</text>
            </svg>
          )}
          {step === 'scrub' && (
            <svg viewBox="0 0 56 38" className="w-14 h-9" aria-hidden="true">
              <rect x="4" y="18" width="48" height="15" rx="4" fill="#162540" stroke="#5eead4" strokeWidth="1.5" />
              <text x="28" y="28.5" textAnchor="middle" fill="#f8fafc" fontSize="8.5" fontWeight="700">SPACE</text>
              <circle cx="16" cy="9" r="3.5" fill="#5eead4" />
              <circle cx="28" cy="7" r="4.5" fill="#99f6e4" />
              <circle cx="40" cy="10" r="3" fill="#ccfbf1" />
            </svg>
          )}
          {step === 'skill' && (
            <svg viewBox="0 0 56 38" className="w-14 h-9" aria-hidden="true">
              <rect x="3" y="10" width="18" height="18" rx="4" fill="#162540" stroke="#5eead4" strokeWidth="1.5" />
              <text x="12" y="22.5" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="700">1</text>
              <path d="M25 19 H32" stroke="#64748b" strokeWidth="1.6" strokeLinecap="round" />
              {/* Mini golden treasure box */}
              <rect x="36" y="11" width="16" height="15" rx="2.5" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.2" />
              <line x1="44" y1="11" x2="44" y2="26" stroke="#5eead4" strokeWidth="2.5" />
              <line x1="36" y1="18.5" x2="52" y2="18.5" stroke="#5eead4" strokeWidth="2.5" />
            </svg>
          )}
        </div>

        {/* Crisp short label + 3 step progress dots */}
        <div className="flex flex-col gap-1">
          <div className="text-xs sm:text-sm font-bold text-[#f8fafc] whitespace-nowrap">
            {step === 'move' && '移动牙刷 / 拖拽月面'}
            {step === 'scrub' && '按住刷洗出泡泡'}
            {step === 'skill' && '释放技能 · 碰金色盲盒'}
          </div>
          <div className="flex items-center gap-1.5">
            {STEPS.map((s, idx) => (
              <span
                key={s}
                className={`h-1.5 rounded-full transition-all ${
                  idx < activeIdx
                    ? 'w-4 bg-[#5eead4]'
                    : idx === activeIdx
                    ? 'w-6 bg-[#fde68a]'
                    : 'w-2 bg-[#334155]'
                }`}
              />
            ))}
            <span className="ml-1 font-num text-[10px] text-[#94a3b8]">
              {activeIdx + 1}/3
            </span>
          </div>
        </div>

        {/* Skip button */}
        <button
          type="button"
          tabIndex={-1}
          aria-label="跳过新手指引"
          onClick={(e) => {
            e.currentTarget.blur();
            onSkip();
          }}
          className="ml-1 w-7 h-7 rounded-md bg-[#162136] hover:bg-[#1e2d4a] text-[#94a3b8] hover:text-[#f8fafc] flex items-center justify-center cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
