import React from 'react';
import { AbilityDef, EntityCodexDef, EquipmentItem, EventSceneKind, RelicDef } from '../game/catalog';

export const TitleEmblemSvg: React.FC = () => (
  <svg
    viewBox="0 0 380 120"
    className="w-[290px] sm:w-[360px] h-auto overflow-visible"
    aria-label="月面洁癖计划"
    role="img"
  >
    <defs>
      <filter id="lunarGlow" x="-15%" y="-15%" width="130%" height="130%">
        <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#020617" floodOpacity="0.85" />
      </filter>
    </defs>
    <g filter="url(#lunarGlow)">
      <path
        d="M 18 32 A 24 24 0 1 0 42 56 A 18 18 0 1 1 18 32 Z"
        fill="#fde68a"
        stroke="#0f172a"
        strokeWidth="2"
      />
      {/* Simple classic toothbrush crossing crescent */}
      <g transform="translate(27, 35) rotate(-28)">
        <rect x="-12" y="8" width="38" height="6" rx="3" fill="#f1f5f9" stroke="#0f172a" strokeWidth="1.8" />
        <rect x="20" y="3" width="12" height="5.5" rx="1.5" fill="#5eead4" stroke="#0f172a" strokeWidth="1.4" />
        <line x1="22" y1="3" x2="22" y2="8.5" stroke="#0f172a" strokeWidth="1" />
        <line x1="26" y1="3" x2="26" y2="8.5" stroke="#0f172a" strokeWidth="1" />
        <line x1="30" y1="3" x2="30" y2="8.5" stroke="#0f172a" strokeWidth="1" />
      </g>

      <text
        x="72"
        y="60"
        fill="#f8fafc"
        stroke="#081020"
        strokeWidth="6"
        paintOrder="stroke fill"
        fontSize="44"
        fontWeight="900"
        letterSpacing="4"
        fontFamily="Noto Sans SC, sans-serif"
      >
        月面洁癖计划
      </text>

      <line x1="74" y1="78" x2="210" y2="78" stroke="#5eead4" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="220" cy="78" r="3" fill="#fde68a" />
      <text
        x="74"
        y="102"
        fill="#cbd5e1"
        stroke="#081020"
        strokeWidth="3.5"
        paintOrder="stroke fill"
        fontSize="15"
        fontWeight="500"
        letterSpacing="2"
        fontFamily="Noto Sans SC, sans-serif"
      >
        一把牙刷 · 刷亮月球
      </text>
    </g>
  </svg>
);

export const BristlePipSvg: React.FC<{ state: 'full' | 'low' | 'empty' }> = ({ state }) => {
  const fill = state === 'full' ? '#5eead4' : state === 'low' ? '#fbbf24' : 'transparent';
  const stroke = state === 'empty' ? '#475569' : '#0b1324';
  return (
    <svg viewBox="0 0 20 22" className="w-4 h-4.5 shrink-0" aria-hidden="true">
      <path
        d="M4 17V7C4 4.8 5.6 3 7.8 3H12.2C14.4 3 16 4.8 16 7V17C16 18.1 15.1 19 14 19H6C4.9 19 4 18.1 4 17Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="2"
      />
      {state !== 'empty' && (
        <>
          <line x1="8" y1="5.5" x2="8" y2="12" stroke="#0f172a" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="12" y1="5.5" x2="12" y2="12" stroke="#0f172a" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M6.5 15.5H13.5" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="1.4" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
};

export const LunarCoinSvg: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="9.5" fill="#fbbf24" stroke="#0f172a" strokeWidth="2.2" />
    <circle cx="12" cy="12" r="6.5" fill="#fde68a" />
    <path d="M13.8 8.3A4.1 4.1 0 1 0 13.8 15.7A3.2 3.2 0 1 1 13.8 8.3Z" fill="#b45309" />
  </svg>
);

export const AbilityIconSvg: React.FC<{ id: AbilityDef['id']; className?: string }> = ({
  id,
  className = 'w-5 h-5',
}) => {
  if (id === 'foamWave') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <circle cx="9" cy="14" r="5" fill="#5eead4" stroke="#0f172a" strokeWidth="1.8" />
        <circle cx="16.5" cy="10.5" r="3.8" fill="#99f6e4" stroke="#0f172a" strokeWidth="1.8" />
        <circle cx="14.5" cy="17.5" r="2.5" fill="#ccfbf1" stroke="#0f172a" strokeWidth="1.5" />
      </svg>
    );
  }
  if (id === 'sonicPulse') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path
          d="M4 12H7L9.5 6L13 18L16 9.5L18 12H20"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="12" r="9.5" fill="none" stroke="#bae6fd" strokeOpacity="0.35" strokeWidth="1.5" />
      </svg>
    );
  }
  if (id === 'lowGDash') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path
          d="M4 17L10 11M7 19L15 11M13 6L20 5L18.5 12L13 6Z"
          fill="#fbbf24"
          stroke="#fde68a"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 3L14.4 9.2L21 11.5L14.4 13.8L12 20L9.6 13.8L3 11.5L9.6 9.2L12 3Z"
        fill="#fde68a"
        stroke="#0f172a"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const EquipmentPreviewSvg: React.FC<{ item: EquipmentItem; className?: string }> = ({
  item,
  className = 'w-16 h-11',
}) => {
  const { primaryHex, accentHex, foamHex } = item.visual;
  if (item.slot === 'handle') {
    return (
      <svg viewBox="0 0 72 44" className={className} aria-hidden="true">
        <rect x="4" y="4" width="64" height="36" rx="8" fill="#091120" stroke="#1e293b" strokeWidth="1.2" />
        {/* Clean classic toothbrush silhouette */}
        <g transform="translate(8, 20) rotate(-10)">
          <rect x="0" y="3" width="32" height="7" rx="3.5" fill={primaryHex} stroke="#0f172a" strokeWidth="1.4" />
          <rect x="6" y="4.5" width="14" height="4" rx="2" fill={accentHex} />
          <rect x="30" y="4.5" width="14" height="4" rx="2" fill={primaryHex} />
          <rect x="42" y="3.2" width="14" height="5.2" rx="2.6" fill={primaryHex} stroke="#0f172a" strokeWidth="1.2" />
          <rect x="44" y="-2.5" width="10" height="6" rx="1.4" fill="#e0f2fe" />
          <path d="M45 -2.5 Q49 -5.5 53 -2.5" stroke="#5eead4" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </g>
      </svg>
    );
  }
  if (item.slot === 'bristle') {
    return (
      <svg viewBox="0 0 72 44" className={className} aria-hidden="true">
        <rect x="4" y="4" width="64" height="36" rx="8" fill="#091120" stroke="#1e293b" strokeWidth="1.2" />
        {/* Close-up bristle head */}
        <rect x="16" y="25" width="40" height="7" rx="3.5" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.4" />
        {[20, 26, 32, 38, 44, 50].map((x) => (
          <rect
            key={x}
            x={x - 1.8}
            y="12"
            width="3.6"
            height="13.5"
            rx="1.5"
            fill={primaryHex}
            stroke="#0f172a"
            strokeWidth="0.9"
          />
        ))}
        <circle cx="52" cy="11" r="2.2" fill={accentHex} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 72 44" className={className} aria-hidden="true">
      <rect x="4" y="4" width="64" height="36" rx="8" fill="#091120" stroke="#1e293b" strokeWidth="1.2" />
      {/* Toothpaste swirl & floating foam bubbles */}
      <path
        d="M16 26 C22 14, 30 30, 38 20 C44 13, 50 24, 56 22"
        fill="none"
        stroke={primaryHex}
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <path
        d="M18 25 C24 16, 30 28, 38 20"
        fill="none"
        stroke={accentHex}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="24" cy="13" r="3" fill={foamHex ?? accentHex} fillOpacity="0.85" />
      <circle cx="48" cy="12" r="2.2" fill={foamHex ?? accentHex} fillOpacity="0.8" />
      <circle cx="55" cy="29" r="2.6" fill={foamHex ?? accentHex} fillOpacity="0.7" />
    </svg>
  );
};

export const EntityIconSvg: React.FC<{ id: EntityCodexDef['id']; className?: string }> = ({
  id,
  className = 'w-12 h-12',
}) => {
  if (id === 'bunny') {
    return (
      <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
        <circle cx="24" cy="24" r="21" fill="#0f172a" stroke="#a8a29e" strokeWidth="1.8" />
        <ellipse cx="18" cy="15" rx="3" ry="7.5" transform="rotate(-14 18 15)" fill="#78716c" />
        <ellipse cx="30" cy="15" rx="3" ry="7.5" transform="rotate(14 30 15)" fill="#78716c" />
        <circle cx="24" cy="27" r="10.5" fill="#78716c" />
        <circle cx="20.5" cy="25.5" r="1.8" fill="#fef08a" />
        <circle cx="27.5" cy="25.5" r="1.8" fill="#fef08a" />
      </svg>
    );
  }
  if (id === 'urchin') {
    return (
      <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
        <circle cx="24" cy="24" r="21" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.8" />
        <circle cx="24" cy="24" r="14" fill="none" stroke="#fbbf24" strokeDasharray="3 3" strokeWidth="1.4" />
        <path
          d="M24 9L27 17L35 14L31 22L39 24L31 26L35 34L27 31L24 39L21 31L13 34L17 26L9 24L17 22L13 14L21 17Z"
          fill="#fbbf24"
        />
        <circle cx="24" cy="24" r="6" fill="#312e81" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="21" fill="#0f172a" stroke="#fb7185" strokeWidth="1.8" />
      <path d="M12 34L17 23H31L36 34Z" fill="#52525b" />
      <ellipse cx="24" cy="23" rx="7" ry="2.6" fill="#fb7185" />
      <circle cx="21" cy="16" r="2.2" fill="#fda4af" />
      <circle cx="26" cy="12" r="2.8" fill="#fb7185" />
      <circle cx="29" cy="17" r="1.6" fill="#fecdd3" />
    </svg>
  );
};

export const EventSceneSvg: React.FC<{ kind: EventSceneKind; className?: string }> = ({
  kind,
  className = 'w-20 h-14 shrink-0',
}) => {
  return (
    <svg viewBox="0 0 84 58" className={className} aria-hidden="true">
      <rect x="1" y="1" width="82" height="56" rx="10" fill="#081224" stroke="#284066" strokeWidth="1.5" />
      <circle cx="14" cy="13" r="1.2" fill="#fef08a" />
      <circle cx="68" cy="11" r="1.4" fill="#bae6fd" />
      <circle cx="72" cy="24" r="1" fill="#ffffff" fillOpacity="0.6" />
      {/* Moon horizon arc */}
      <path d="M2 52 Q42 36 82 52 L82 56 L2 56 Z" fill="#1e293b" />

      {kind === 'telescope' && (
        <>
          <circle cx="24" cy="20" r="9" fill="#38bdf8" />
          <path d="M20 15 Q26 17 28 24" stroke="#34d399" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <line x1="34" y1="24" x2="62" y2="34" stroke="#fde68a" strokeWidth="1.6" strokeDasharray="3 2" />
          <rect x="52" y="30" width="16" height="6" rx="2" transform="rotate(18 52 30)" fill="#e2e8f0" />
        </>
      )}
      {kind === 'rabbit' && (
        <>
          <ellipse cx="38" cy="17" rx="3.2" ry="9" transform="rotate(-12 38 17)" fill="#f8fafc" />
          <ellipse cx="46" cy="17" rx="3.2" ry="9" transform="rotate(12 46 17)" fill="#f8fafc" />
          <circle cx="42" cy="30" r="9.5" fill="#f8fafc" />
          <circle cx="39" cy="29" r="1.4" fill="#fb7185" />
          <circle cx="45" cy="29" r="1.4" fill="#fb7185" />
          <rect x="53" y="28" width="7" height="10" rx="2" fill="#5eead4" />
        </>
      )}
      {kind === 'solar' && (
        <>
          <circle cx="18" cy="18" r="10" fill="#fbbf24" />
          <path d="M32 18 Q48 12 66 20" stroke="#fde68a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M30 28 Q50 22 70 30" stroke="#fbbf24" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M34 37 Q52 33 68 38" stroke="#5eead4" strokeWidth="2" fill="none" strokeLinecap="round" />
        </>
      )}
      {kind === 'rover' && (
        <>
          <rect x="28" y="26" width="26" height="11" rx="2.5" fill="#cbd5e1" />
          <rect x="33" y="18" width="14" height="6" rx="1" fill="#38bdf8" />
          <line x1="48" y1="26" x2="54" y2="15" stroke="#fde68a" strokeWidth="1.8" />
          <circle cx="54" cy="14" r="2.2" fill="#fbbf24" />
          <circle cx="32" cy="39" r="4" fill="#475569" stroke="#e2e8f0" strokeWidth="1.2" />
          <circle cx="50" cy="39" r="4" fill="#475569" stroke="#e2e8f0" strokeWidth="1.2" />
        </>
      )}
      {kind === 'meteor' && (
        <>
          <path d="M18 12 L48 34" stroke="#5eead4" strokeWidth="5" strokeLinecap="round" strokeOpacity="0.45" />
          <path d="M24 16 L48 34" stroke="#ccfbf1" strokeWidth="2.2" strokeLinecap="round" />
          <polygon points="48,26 57,33 52,42 42,39 41,30" fill="#5eead4" stroke="#e0f2fe" strokeWidth="1.4" />
        </>
      )}
      {kind === 'ufo' && (
        <>
          <polygon points="33,31 51,31 58,48 26,48" fill="#5eead4" fillOpacity="0.22" />
          <ellipse cx="42" cy="24" rx="9" ry="6" fill="#bae6fd" />
          <ellipse cx="42" cy="27" rx="18" ry="5.5" fill="#94a3b8" stroke="#e2e8f0" strokeWidth="1.2" />
          <circle cx="32" cy="27" r="1.8" fill="#fde047" />
          <circle cx="42" cy="28" r="1.8" fill="#5eead4" />
          <circle cx="52" cy="27" r="1.8" fill="#fde047" />
        </>
      )}
      {kind === 'cat' && (
        <>
          <circle cx="42" cy="27" r="14" fill="#38bdf8" fillOpacity="0.18" stroke="#bae6fd" strokeWidth="1.5" />
          <polygon points="34,21 37,15 40,20" fill="#fb923c" />
          <polygon points="50,21 47,15 44,20" fill="#fb923c" />
          <circle cx="42" cy="28" r="8.5" fill="#fb923c" />
          <circle cx="39" cy="27" r="1.3" fill="#0f172a" />
          <circle cx="45" cy="27" r="1.3" fill="#0f172a" />
          <circle cx="62" cy="20" r="3.2" fill="#5eead4" fillOpacity="0.85" />
        </>
      )}
      {kind === 'balloon' && (
        <>
          <ellipse cx="42" cy="21" rx="9.5" ry="11.5" fill="#fb7185" stroke="#fecdd3" strokeWidth="1.2" />
          <path d="M42 33 Q38 40 43 47" stroke="#e2e8f0" strokeWidth="1.4" fill="none" />
          <rect x="44" y="38" width="9" height="6" rx="1" fill="#fef08a" />
        </>
      )}
      {kind === 'rainbow' && (
        <>
          <path d="M16 44 A26 26 0 0 1 68 44" fill="none" stroke="#fb7185" strokeWidth="3.5" />
          <path d="M20 44 A22 22 0 0 1 64 44" fill="none" stroke="#fde047" strokeWidth="3.5" />
          <path d="M24 44 A18 18 0 0 1 60 44" fill="none" stroke="#5eead4" strokeWidth="3.5" />
          <path d="M28 44 A14 14 0 0 1 56 44" fill="none" stroke="#38bdf8" strokeWidth="3.5" />
        </>
      )}
      {kind === 'capsule' && (
        <>
          <g transform="translate(42 29) rotate(-25)">
            <rect x="-15" y="-7" width="30" height="14" rx="7" fill="#cbd5e1" stroke="#38bdf8" strokeWidth="1.5" />
            <rect x="-3" y="-7" width="6" height="14" fill="#fbbf24" />
          </g>
          <circle cx="58" cy="18" r="2.2" fill="#fde047" />
        </>
      )}
      {kind === 'comet' && (
        <>
          <path d="M12 20 Q36 16 58 28" stroke="#7dd3fc" strokeWidth="6" strokeLinecap="round" strokeOpacity="0.45" />
          <path d="M18 22 Q40 20 58 28" stroke="#e0f2fe" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="58" cy="28" r="6" fill="#bae6fd" />
        </>
      )}
      {kind === 'eclipse' && (
        <>
          <circle cx="42" cy="26" r="13" fill="#fde68a" />
          <circle cx="47" cy="25" r="11.5" fill="#0b1324" />
          <circle cx="24" cy="36" r="2.5" fill="#5eead4" />
          <circle cx="62" cy="34" r="2.5" fill="#fbbf24" />
        </>
      )}
      {kind === 'aurora' && (
        <>
          <path d="M10 30 Q28 12 48 24 T74 16" fill="none" stroke="#34d399" strokeWidth="6" strokeOpacity="0.45" strokeLinecap="round" />
          <path d="M12 27 Q30 10 50 22 T72 14" fill="none" stroke="#5eead4" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M14 34 Q36 20 64 28" fill="none" stroke="#a78bfa" strokeWidth="2.5" strokeOpacity="0.7" strokeLinecap="round" />
        </>
      )}
      {kind === 'treasure' && (
        <>
          <rect x="28" y="25" width="28" height="17" rx="3" fill="#f59e0b" stroke="#fde68a" strokeWidth="1.5" />
          <rect x="27" y="22" width="30" height="6" rx="2" fill="#fbbf24" stroke="#fef08a" strokeWidth="1.2" />
          <rect x="39" y="22" width="6" height="20" fill="#5eead4" />
          <circle cx="20" cy="18" r="2.2" fill="#fde047" />
          <circle cx="64" cy="17" r="2" fill="#5eead4" />
        </>
      )}
      {kind === 'astronaut' && (
        <>
          <circle cx="42" cy="24" r="10" fill="#e2e8f0" />
          <rect x="36" y="19" width="12" height="8" rx="3.5" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.2" />
          <rect x="34" y="33" width="16" height="12" rx="4" fill="#f1f5f9" />
          <circle cx="58" cy="26" r="4" fill="#fde047" />
        </>
      )}
      {kind === 'music' && (
        <>
          <circle cx="28" cy="34" r="4.5" fill="#5eead4" />
          <circle cx="50" cy="30" r="4.5" fill="#fbbf24" />
          <path d="M32.5 34 V17 L54.5 13 V30" fill="none" stroke="#e2e8f0" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M32.5 21 L54.5 17" stroke="#e2e8f0" strokeWidth="2.2" />
        </>
      )}
      {kind === 'crater' && (
        <>
          <ellipse cx="42" cy="36" rx="24" ry="8" fill="#0f172a" stroke="#64748b" strokeWidth="1.6" />
          <ellipse cx="42" cy="36" rx="16" ry="4.8" fill="#5eead4" fillOpacity="0.45" />
          <circle cx="34" cy="24" r="3" fill="#99f6e4" fillOpacity="0.8" />
          <circle cx="48" cy="20" r="4" fill="#5eead4" fillOpacity="0.7" />
        </>
      )}
      {kind === 'satellite' && (
        <>
          <rect x="14" y="21" width="16" height="8" rx="1.5" fill="#38bdf8" stroke="#bae6fd" strokeWidth="1" />
          <rect x="54" y="21" width="16" height="8" rx="1.5" fill="#38bdf8" stroke="#bae6fd" strokeWidth="1" />
          <rect x="35" y="19" width="14" height="12" rx="2" fill="#cbd5e1" />
          <line x1="42" y1="31" x2="42" y2="45" stroke="#c084fc" strokeWidth="2" strokeDasharray="3 2" />
        </>
      )}
      {kind === 'lanterns' && (
        <>
          <ellipse cx="26" cy="26" rx="6" ry="7.5" fill="#fb7185" stroke="#fde68a" strokeWidth="1.2" />
          <ellipse cx="44" cy="20" rx="7" ry="8.5" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.2" />
          <ellipse cx="62" cy="28" rx="5.5" ry="7" fill="#fb7185" stroke="#fde68a" strokeWidth="1.2" />
        </>
      )}
      {kind === 'crystal' && (
        <>
          <polygon points="42,10 50,24 46,42 38,42 34,24" fill="#67e8f9" stroke="#e0f2fe" strokeWidth="1.3" />
          <polygon points="29,22 35,28 34,42 26,42" fill="#38bdf8" stroke="#bae6fd" strokeWidth="1.1" />
          <polygon points="55,22 58,42 50,42 49,28" fill="#a855f7" stroke="#e9d5ff" strokeWidth="1.1" />
        </>
      )}
    </svg>
  );
};

export const RelicIconSvg: React.FC<{
  kind: RelicDef['iconKind'];
  accentHex?: string;
  locked?: boolean;
  className?: string;
}> = ({ kind, accentHex, locked = false, className = 'w-10 h-10' }) => {
  if (locked) {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <circle cx="18" cy="18" r="14" fill="#131c30" stroke="#283652" strokeWidth="1.6" />
        <text x="18" y="23" textAnchor="middle" fill="#475569" fontSize="15" fontWeight="700">
          ?
        </text>
      </svg>
    );
  }

  const palette: Record<RelicDef['iconKind'], [string, string]> = {
    cookie: ['#d97706', '#fde68a'],
    pestle: ['#34d399', '#d1fae5'],
    mint: ['#14b8a6', '#ccfbf1'],
    stool: ['#60a5fa', '#dbeafe'],
    boba: ['#f59e0b', '#fef3c7'],
    branch: ['#eab308', '#fef08a'],
    paw: ['#fb923c', '#ffedd5'],
    cassette: ['#818cf8', '#e0e7ff'],
    golf: ['#e2e8f0', '#ffffff'],
    lantern: ['#f43f5e', '#fde68a'],
    rubberduck: ['#facc15', '#fef9c3'],
    ticket: ['#38bdf8', '#e0f2fe'],
    compass: ['#f59e0b', '#bae6fd'],
    umbrella: ['#f472b6', '#fce7f3'],
    teacup: ['#2dd4bf', '#ccfbf1'],
    key: ['#fbbf24', '#fef3c7'],
    camera: ['#60a5fa', '#f1f5f9'],
    hourglass: ['#c084fc', '#fde68a'],
    musicbox: ['#a78bfa', '#ede9fe'],
    bottle: ['#38bdf8', '#e0f2fe'],
    stamp: ['#fb7185', '#ffe4e6'],
    feather: ['#e2e8f0', '#bae6fd'],
    crown: ['#facc15', '#fef08a'],
    slipper: ['#fda4af', '#fff1f2'],
    crystal: ['#22d3ee', '#cffafe'],
    meteorite: ['#94a3b8', '#f1f5f9'],
    moonstone: ['#f472b6', '#fce7f3'],
    astrolabe: ['#fbbf24', '#fef3c7'],
    prism: ['#c084fc', '#f3e8ff'],
    scroll: ['#7dd3fc', '#e0f2fe'],
    chalice: ['#f59e0b', '#fef08a'],
    bell: ['#818cf8', '#fef08a'],
    coinpouch: ['#f59e0b', '#fde68a'],
    telescope: ['#38bdf8', '#fef08a'],
    orb: ['#34d399', '#d1fae5'],
    potion: ['#e879f9', '#fae8ff'],
    ribbon: ['#fb7185', '#ffe4e6'],
    medal: ['#fbbf24', '#fef9c3'],
    mirror: ['#cbd5e1', '#f8fafc'],
    bonsai: ['#4ade80', '#dcfce7'],
    capsule: ['#60a5fa', '#dbeafe'],
  };
  const [basePrimary, light] = palette[kind];
  const primary = accentHex ?? basePrimary;

  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <circle cx="18" cy="18" r="15" fill="#0d1629" stroke={primary} strokeWidth="2" />
      <circle cx="18" cy="18" r="9.8" fill={primary} fillOpacity="0.2" />

      {kind === 'cookie' && (
        <>
          <path d="M11 18A7 7 0 1 1 24 21L18 18Z" fill={primary} stroke={light} strokeWidth="1.2" />
          <circle cx="16" cy="14" r="1.2" fill="#451a03" />
          <circle cx="20" cy="16" r="1.2" fill="#451a03" />
        </>
      )}
      {kind === 'pestle' && (
        <path d="M12 24L24 12M21 10L26 15" stroke={light} strokeWidth="3.2" strokeLinecap="round" />
      )}
      {kind === 'mint' && (
        <>
          <rect x="10" y="13" width="16" height="10" rx="3" fill={primary} stroke={light} strokeWidth="1.4" />
          <circle cx="18" cy="18" r="2.2" fill={light} />
        </>
      )}
      {kind === 'stool' && (
        <path d="M11 14H25M14 14L12 24M22 14L24 24" stroke={light} strokeWidth="2.4" strokeLinecap="round" />
      )}
      {kind === 'boba' && (
        <>
          <path d="M13 13H23L21.5 25H14.5L13 13Z" fill={light} stroke={primary} strokeWidth="1.5" />
          <line x1="18" y1="8" x2="18" y2="15" stroke={primary} strokeWidth="2" strokeLinecap="round" />
          <circle cx="16.5" cy="16" r="1.2" fill="#451a03" />
          <circle cx="19.5" cy="17" r="1.2" fill="#451a03" />
        </>
      )}
      {kind === 'branch' && (
        <>
          <path d="M11 24C14 19 19 16 25 12" stroke={primary} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="16" cy="17" r="2" fill={light} />
          <circle cx="21" cy="14" r="2" fill={light} />
          <circle cx="23" cy="18" r="1.8" fill={light} />
        </>
      )}
      {kind === 'paw' && (
        <>
          <circle cx="18" cy="21" r="3.4" fill={primary} />
          <circle cx="13.5" cy="16" r="1.8" fill={light} />
          <circle cx="18" cy="14" r="1.8" fill={light} />
          <circle cx="22.5" cy="16" r="1.8" fill={light} />
        </>
      )}
      {kind === 'cassette' && (
        <>
          <rect x="9.5" y="13" width="17" height="11" rx="2" fill={primary} stroke={light} strokeWidth="1.3" />
          <circle cx="14.5" cy="18.5" r="2" fill="#0f172a" />
          <circle cx="21.5" cy="18.5" r="2" fill="#0f172a" />
        </>
      )}
      {kind === 'golf' && (
        <>
          <circle cx="18" cy="18" r="6.5" fill={light} />
          <circle cx="16" cy="16" r="0.9" fill="#94a3b8" />
          <circle cx="19.5" cy="16.5" r="0.9" fill="#94a3b8" />
          <circle cx="17.5" cy="19.5" r="0.9" fill="#94a3b8" />
        </>
      )}
      {kind === 'lantern' && (
        <>
          <ellipse cx="18" cy="18" rx="6" ry="7.2" fill={primary} stroke={light} strokeWidth="1.4" />
          <line x1="18" y1="8.5" x2="18" y2="11" stroke={light} strokeWidth="1.8" />
          <line x1="18" y1="25" x2="18" y2="28" stroke={light} strokeWidth="1.8" />
        </>
      )}
      {kind === 'rubberduck' && (
        <>
          <circle cx="20" cy="14" r="3.2" fill={primary} />
          <ellipse cx="16.5" cy="20.5" rx="6" ry="4" fill={primary} />
          <path d="M23 14L26 15L23 16Z" fill="#fb923c" />
        </>
      )}
      {kind === 'ticket' && (
        <>
          <rect x="9.5" y="13.5" width="17" height="9" rx="1.8" fill={primary} stroke={light} strokeWidth="1.3" />
          <line x1="15" y1="14" x2="15" y2="22" stroke="#0f172a" strokeDasharray="2 1.5" strokeWidth="1.3" />
        </>
      )}
      {kind === 'compass' && (
        <>
          <circle cx="18" cy="18" r="7" fill="none" stroke={primary} strokeWidth="1.8" />
          <polygon points="18,12 20.5,18 18,24 15.5,18" fill={light} />
          <polygon points="18,12 20.5,18 15.5,18" fill="#fb7185" />
        </>
      )}
      {kind === 'umbrella' && (
        <>
          <path d="M10 19 A8 8 0 0 1 26 19 Z" fill={primary} stroke={light} strokeWidth="1.2" />
          <path d="M18 19 V25 A2 2 0 0 1 14 25" fill="none" stroke={light} strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
      {kind === 'teacup' && (
        <>
          <path d="M11 16 H23 V20 A5 5 0 0 1 13 20 Z" fill={primary} stroke={light} strokeWidth="1.3" />
          <path d="M23 17 H25.5 A1.5 1.5 0 0 1 25.5 20 H23" fill="none" stroke={light} strokeWidth="1.4" />
          <line x1="12" y1="25" x2="24" y2="25" stroke={light} strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}
      {kind === 'key' && (
        <>
          <circle cx="14" cy="18" r="3.6" fill="none" stroke={primary} strokeWidth="2.2" />
          <path d="M17.5 18 H26 M23 18 V21.5 M26 18 V21" stroke={light} strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}
      {kind === 'camera' && (
        <>
          <rect x="10" y="13" width="16" height="12" rx="2.5" fill={primary} stroke={light} strokeWidth="1.3" />
          <circle cx="18" cy="19" r="3.5" fill="#0f172a" stroke={light} strokeWidth="1.4" />
          <rect x="21" y="15" width="2.5" height="1.8" rx="0.6" fill="#fde047" />
        </>
      )}
      {kind === 'hourglass' && (
        <>
          <line x1="12" y1="11" x2="24" y2="11" stroke={light} strokeWidth="1.8" strokeLinecap="round" />
          <line x1="12" y1="25" x2="24" y2="25" stroke={light} strokeWidth="1.8" strokeLinecap="round" />
          <polygon points="13,11 23,11 18,18 23,25 13,25 18,18" fill={primary} fillOpacity="0.65" stroke={light} strokeWidth="1.1" />
        </>
      )}
      {kind === 'musicbox' && (
        <>
          <rect x="11" y="16" width="14" height="9" rx="2" fill={primary} stroke={light} strokeWidth="1.3" />
          <path d="M18 11 L19.4 13.8 L22.2 14.2 L20.1 16 L20.6 18.6 L18 17.2 L15.4 18.6 L15.9 16 L13.8 14.2 L16.6 13.8 Z" fill="#fde047" />
        </>
      )}
      {kind === 'bottle' && (
        <>
          <rect x="15.5" y="10" width="5" height="3.5" rx="1" fill="#d97706" />
          <path d="M15 14 H21 L23 18 V24.5 A2 2 0 0 1 21 26.5 H15 A2 2 0 0 1 13 24.5 V18 Z" fill={primary} fillOpacity="0.7" stroke={light} strokeWidth="1.3" />
          <line x1="16" y1="21" x2="20" y2="19" stroke="#fef08a" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
      {kind === 'stamp' && (
        <>
          <rect x="11" y="12" width="14" height="12" rx="1.5" fill={primary} stroke={light} strokeWidth="1.5" strokeDasharray="2 1.5" />
          <circle cx="18" cy="18" r="3" fill={light} />
        </>
      )}
      {kind === 'feather' && (
        <>
          <path d="M12 24 C14 14 20 11 25 11 C24 17 20 22 12 24 Z" fill={light} stroke={primary} strokeWidth="1.2" />
          <line x1="11" y1="25" x2="22" y2="14" stroke="#38bdf8" strokeWidth="1.4" strokeLinecap="round" />
        </>
      )}
      {kind === 'crown' && (
        <polygon points="10,23 11,14 15,18 18,12 21,18 25,14 26,23" fill={primary} stroke={light} strokeWidth="1.3" strokeLinejoin="round" />
      )}
      {kind === 'slipper' && (
        <>
          <ellipse cx="18" cy="21" rx="7" ry="4.5" fill={primary} stroke={light} strokeWidth="1.3" />
          <ellipse cx="15.5" cy="13.5" rx="1.8" ry="4.5" transform="rotate(-12 15.5 13.5)" fill={light} />
          <ellipse cx="20.5" cy="13.5" rx="1.8" ry="4.5" transform="rotate(12 20.5 13.5)" fill={light} />
        </>
      )}
      {kind === 'crystal' && (
        <>
          <polygon points="18,8 23,16 21,26 15,26 13,16" fill={primary} stroke={light} strokeWidth="1.3" />
          <polygon points="11,17 15,20 14,26 10,26" fill={light} fillOpacity="0.85" />
          <polygon points="25,17 26,26 22,26 21,20" fill={light} fillOpacity="0.7" />
        </>
      )}
      {kind === 'meteorite' && (
        <>
          <polygon points="12,13 21,10 26,17 22,25 13,24 10,18" fill={primary} stroke={light} strokeWidth="1.3" />
          <circle cx="16" cy="16" r="1.8" fill="#0f172a" fillOpacity="0.45" />
          <circle cx="20" cy="21" r="1.4" fill="#0f172a" fillOpacity="0.45" />
        </>
      )}
      {kind === 'moonstone' && (
        <>
          <path d="M18 26 C11 21 10 14 14 12 C16.5 11 18 13.5 18 13.5 C18 13.5 19.5 11 22 12 C26 14 25 21 18 26 Z" fill={primary} stroke={light} strokeWidth="1.3" />
          <circle cx="15.5" cy="15.5" r="1.5" fill={light} />
        </>
      )}
      {kind === 'astrolabe' && (
        <>
          <circle cx="18" cy="18" r="7.5" fill="none" stroke={primary} strokeWidth="1.8" />
          <ellipse cx="18" cy="18" rx="7.5" ry="3.2" transform="rotate(-30 18 18)" fill="none" stroke={light} strokeWidth="1.3" />
          <circle cx="18" cy="18" r="2.2" fill={light} />
        </>
      )}
      {kind === 'prism' && (
        <>
          <polygon points="18,9 26,24 10,24" fill={primary} fillOpacity="0.8" stroke={light} strokeWidth="1.5" strokeLinejoin="round" />
          <polygon points="18,14 21.5,21.5 14.5,21.5" fill={light} fillOpacity="0.75" />
        </>
      )}
      {kind === 'scroll' && (
        <>
          <rect x="12" y="11" width="12" height="14" rx="2" fill={light} stroke={primary} strokeWidth="1.4" />
          <line x1="10" y1="12" x2="26" y2="12" stroke={primary} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="10" y1="24" x2="26" y2="24" stroke={primary} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="15" y1="16" x2="21" y2="16" stroke="#0f172a" strokeWidth="1.3" />
          <line x1="15" y1="19" x2="20" y2="19" stroke="#0f172a" strokeWidth="1.3" />
        </>
      )}
      {kind === 'chalice' && (
        <>
          <path d="M12 11 H24 L21.5 18.5 H14.5 Z" fill={primary} stroke={light} strokeWidth="1.3" />
          <line x1="18" y1="18.5" x2="18" y2="24" stroke={light} strokeWidth="2" />
          <line x1="13.5" y1="25" x2="22.5" y2="25" stroke={light} strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {kind === 'bell' && (
        <>
          <path d="M18 10 C13.5 10 12 15 11.5 22 H24.5 C24 15 22.5 10 18 10 Z" fill={primary} stroke={light} strokeWidth="1.3" />
          <circle cx="18" cy="24.5" r="2" fill={light} />
        </>
      )}
      {kind === 'coinpouch' && (
        <>
          <path d="M14 14 H22 L25 22 C25 25 22 26.5 18 26.5 C14 26.5 11 25 11 22 Z" fill={primary} stroke={light} strokeWidth="1.3" />
          <path d="M15 11 L18 14 L21 11" fill="none" stroke={light} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="18" cy="20.5" r="2.2" fill={light} />
        </>
      )}
      {kind === 'telescope' && (
        <>
          <g transform="translate(18 18) rotate(-25)">
            <rect x="-8" y="-3" width="16" height="6" rx="1.8" fill={primary} stroke={light} strokeWidth="1.2" />
            <line x1="-2" y1="3" x2="-5" y2="9" stroke={light} strokeWidth="1.5" />
            <line x1="-2" y1="3" x2="2" y2="9" stroke={light} strokeWidth="1.5" />
          </g>
        </>
      )}
      {kind === 'orb' && (
        <>
          <circle cx="18" cy="18" r="6" fill={primary} stroke={light} strokeWidth="1.3" />
          <ellipse cx="18" cy="18" rx="10" ry="3.2" transform="rotate(-24 18 18)" fill="none" stroke={light} strokeWidth="1.5" />
        </>
      )}
      {kind === 'potion' && (
        <>
          <rect x="16" y="9.5" width="4" height="3.5" rx="1" fill={light} />
          <circle cx="18" cy="20" r="6.2" fill={primary} stroke={light} strokeWidth="1.3" />
          <circle cx="16" cy="18.5" r="1.4" fill="#ffffff" fillOpacity="0.7" />
        </>
      )}
      {kind === 'ribbon' && (
        <>
          <path d="M11 25 L16 14 L21 19 L25 11" fill="none" stroke={primary} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="25" cy="11" r="2.2" fill={light} />
        </>
      )}
      {kind === 'medal' && (
        <>
          <path d="M14 9 L17 15 H19 L22 9" fill="none" stroke="#fb7185" strokeWidth="2.4" />
          <circle cx="18" cy="20.5" r="5.5" fill={primary} stroke={light} strokeWidth="1.4" />
          <polygon points="18,17 19,19.5 21.5,19.8 19.6,21.4 20.1,23.8 18,22.5 15.9,23.8 16.4,21.4 14.5,19.8 17,19.5" fill={light} />
        </>
      )}
      {kind === 'mirror' && (
        <>
          <ellipse cx="18" cy="15.5" rx="5.5" ry="6.5" fill={light} stroke={primary} strokeWidth="1.8" />
          <line x1="18" y1="22" x2="18" y2="27.5" stroke={primary} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="15.5" y1="13" x2="19" y2="16.5" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
        </>
      )}
      {kind === 'bonsai' && (
        <>
          <rect x="13" y="23" width="10" height="3.5" rx="1" fill="#d97706" />
          <path d="M18 23 C18 19 15 17 18 13" fill="none" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" />
          <circle cx="15" cy="15" r="3" fill={primary} />
          <circle cx="20" cy="13.5" r="3.4" fill={light} />
          <circle cx="22" cy="17.5" r="2.6" fill={primary} />
        </>
      )}
      {kind === 'capsule' && (
        <>
          <g transform="translate(18 18) rotate(-25)">
            <rect x="-8" y="-4" width="16" height="8" rx="4" fill={light} stroke={primary} strokeWidth="1.4" />
            <rect x="-2" y="-4" width="4" height="8" fill={primary} />
          </g>
        </>
      )}
    </svg>
  );
};
