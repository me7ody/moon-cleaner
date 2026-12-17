/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AbilityDef,
  RANDOM_EVENTS,
  RELIC_CATALOG,
  RandomEventChoice,
  RandomEventDef,
  RelicDef,
} from './game/catalog';
import {
  AiQuotaRecord,
  getRemainingQuota,
  shouldAllowAutoAi,
} from './game/aiQuota';
import {
  GameModeState,
  HudSnapshot,
  LunarGameEngine,
} from './game/lunarEngine';
import {
  MAX_INTEGRITY,
  PlayerProgressState,
  TutorialStep,
  advanceTutorialStep,
  createInitialProgress,
  findEquipment,
  purchaseOrEquipItem,
  unlockRelic,
} from './game/rules';
import {
  AiGameContext,
  generateLunarAiText,
  readCurrentAiQuota,
  setAutoAiEnhance,
} from './services/aiService';
import { TitleOverlay } from './components/TitleOverlay';
import { GameHud } from './components/GameHud';
import { OnboardingGuide } from './components/OnboardingGuide';
import { CodexDrawer, GearDrawer, RadioDrawer, RadioMessage } from './components/GameDrawers';
import {
  OutcomeModal,
  PauseModal,
  RandomEventModal,
} from './components/EventAndStatusModals';

const PROGRESS_STORAGE_KEY = 'lunar_toothbrush_progress_v1';

function loadSavedProgress(): PlayerProgressState {
  const fallback = createInitialProgress();
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PlayerProgressState>;
    return {
      coins: typeof parsed.coins === 'number' && Number.isFinite(parsed.coins) ? Math.max(0, parsed.coins) : fallback.coins,
      ownedEquipmentIds: Array.isArray(parsed.ownedEquipmentIds) && parsed.ownedEquipmentIds.length > 0
        ? parsed.ownedEquipmentIds
        : fallback.ownedEquipmentIds,
      equipped: parsed.equipped?.handle && parsed.equipped?.bristle && parsed.equipped?.paste
        ? parsed.equipped
        : fallback.equipped,
      discoveredRelicIds: Array.isArray(parsed.discoveredRelicIds) ? parsed.discoveredRelicIds : [],
      bestCleanPercent: typeof parsed.bestCleanPercent === 'number' ? parsed.bestCleanPercent : 0,
      bestClearSeconds: typeof parsed.bestClearSeconds === 'number' ? parsed.bestClearSeconds : null,
      tutorialDone: typeof parsed.tutorialDone === 'boolean' ? parsed.tutorialDone : false,
    };
  } catch {
    return fallback;
  }
}

function saveProgress(progress: PlayerProgressState): void {
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore restricted storage
  }
}

const INITIAL_HUD: HudSnapshot = {
  cleanPercent: 0,
  integrity: MAX_INTEGRITY,
  combo: 0,
  maxCombo: 0,
  elapsedSeconds: 0,
  cooldowns: {
    foamWave: 0,
    sonicPulse: 0,
    lowGDash: 0,
    starlightBeam: 0,
  },
  sonicRemaining: 0,
  activeBuff: null,
  scrubbing: false,
  nearbyHint: null,
};

type ActivePanel = 'none' | 'gear' | 'codex' | 'radio' | 'event';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<LunarGameEngine | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [gameMode, setGameMode] = useState<GameModeState>('title');
  const [activePanel, setActivePanel] = useState<ActivePanel>('none');
  const [returnModeAfterPanel, setReturnModeAfterPanel] = useState<GameModeState>('title');

  const [progress, setProgress] = useState<PlayerProgressState>(() => loadSavedProgress());
  const [tutorialStep, setTutorialStep] = useState<TutorialStep>(() =>
    loadSavedProgress().tutorialDone ? 'done' : 'move'
  );
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [muted, setMuted] = useState(false);
  const [toast, setToast] = useState<{ message: string; accent: 'mint' | 'gold' | 'rose' } | null>(null);

  // AI Quota & Radio / Appraisal / Event / Report state
  const [quota, setQuota] = useState<AiQuotaRecord>(() => readCurrentAiQuota());
  const [radioMessages, setRadioMessages] = useState<RadioMessage[]>([
    {
      id: 'welcome-moon',
      sender: 'moon',
      text: '静海电台接通！你真要拿一把牙刷把我刷亮吗？快试试看～',
    },
  ]);
  const [radioLoading, setRadioLoading] = useState(false);
  const [radioError, setRadioError] = useState<string | null>(null);

  const [codexLoadingKey, setCodexLoadingKey] = useState<string | null>(null);
  const [codexError, setCodexError] = useState<string | null>(null);

  const [activeEvent, setActiveEvent] = useState<{ def: RandomEventDef; milestoneTag?: string } | null>(null);
  const [eventAiText, setEventAiText] = useState<string | null>(null);
  const [eventAiLoading, setEventAiLoading] = useState(false);
  const [eventAiError, setEventAiError] = useState<string | null>(null);

  const [outcome, setOutcome] = useState<{ kind: 'victory' | 'defeat'; snapshot: HudSnapshot } | null>(null);
  const [victoryAiReport, setVictoryAiReport] = useState<string | null>(null);
  const [victoryAiLoading, setVictoryAiLoading] = useState(false);
  const [victoryAiError, setVictoryAiError] = useState<string | null>(null);

  // Refs for latest values inside engine callbacks
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const hudRef = useRef(hud);
  hudRef.current = hud;
  const quotaRef = useRef(quota);
  quotaRef.current = quota;
  const gameModeRef = useRef(gameMode);
  gameModeRef.current = gameMode;
  const activePanelRef = useRef(activePanel);
  activePanelRef.current = activePanel;
  const lastEventIndexRef = useRef(-1);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const showToast = useCallback((message: string, accent: 'mint' | 'gold' | 'rose' = 'mint') => {
    setToast({ message, accent });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  const buildAiContext = useCallback(
    (extra?: Partial<AiGameContext>): AiGameContext => {
      const p = progressRef.current;
      const h = hudRef.current;
      return {
        cleanPercent: h.cleanPercent,
        coins: p.coins,
        relicsFound: p.discoveredRelicIds.length,
        totalRelics: RELIC_CATALOG.length,
        brushName: findEquipment(p.equipped.handle).name,
        bristleName: findEquipment(p.equipped.bristle).name,
        pasteName: findEquipment(p.equipped.paste).name,
        maxCombo: h.maxCombo,
        elapsedSeconds: h.elapsedSeconds,
        ...extra,
      };
    },
    []
  );

  const triggerEventAiCommentary = useCallback(
    async (evt: RandomEventDef) => {
      setEventAiLoading(true);
      setEventAiError(null);
      const res = await generateLunarAiText({
        mode: 'event',
        prompt: `事件场景：${evt.scene}。请给出一句有趣的月球现场吐槽。`,
        context: buildAiContext({ eventTitle: evt.title }),
      });
      setQuota(res.quota);
      setEventAiLoading(false);
      if (res.ok && res.text) {
        setEventAiText(res.text);
      } else {
        setEventAiError(res.error ?? '电波连接失败');
      }
    },
    [buildAiContext]
  );

  const openRandomEvent = useCallback(
    (milestoneTag?: string) => {
      if (activePanelRef.current !== 'none' || gameModeRef.current !== 'playing') return;
      let nextIdx = Math.floor(Math.random() * RANDOM_EVENTS.length);
      if (nextIdx === lastEventIndexRef.current) {
        nextIdx = (nextIdx + 1) % RANDOM_EVENTS.length;
      }
      lastEventIndexRef.current = nextIdx;
      const def = RANDOM_EVENTS[nextIdx];

      engineRef.current?.setMode('paused');
      setGameMode('paused');
      setReturnModeAfterPanel('playing');
      setActiveEvent({ def, milestoneTag });
      setEventAiText(null);
      setEventAiError(null);
      setActivePanel('event');

      // Respect the 100/day conservation threshold before auto-calling AI
      if (shouldAllowAutoAi(quotaRef.current)) {
        void triggerEventAiCommentary(def);
      }
    },
    [triggerEventAiCommentary]
  );

  // Mount Three.js engine strictly ONCE
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const engine = new LunarGameEngine(
      mount,
      progressRef.current.equipped,
      progressRef.current.discoveredRelicIds,
      {
        onHudUpdate: (snapshot) => {
          setHud(snapshot);
          if (snapshot.cleanPercent > progressRef.current.bestCleanPercent) {
            setProgress((prev) =>
              snapshot.cleanPercent > prev.bestCleanPercent
                ? { ...prev, bestCleanPercent: Math.round(snapshot.cleanPercent * 10) / 10 }
                : prev
            );
          }
        },
        onCoinsEarned: (amount) => {
          if (amount <= 0) return;
          setProgress((prev) => ({ ...prev, coins: prev.coins + amount }));
        },
        onRelicDiscovered: (relic) => {
          setProgress((prev) => {
            const res = unlockRelic(prev, relic.id, relic.coinReward);
            const isRare = relic.rarity === '传说' || relic.rarity === '稀有';
            showToast(
              res.newlyDiscovered
                ? `【${relic.rarity}】「${relic.name}」${relic.collectFeedback} (+${relic.coinReward}🪙)`
                : `擦亮「${relic.name}」：${relic.collectFeedback} (+${Math.round(relic.coinReward * 0.4)}🪙)`,
              isRare ? 'gold' : 'mint'
            );
            return res.nextProgress;
          });
        },
        onToast: (msg, accent) => showToast(msg, accent),
        onTriggerRandomEvent: (tag) => openRandomEvent(tag),
        onTutorialAction: (action) => {
          setTutorialStep((prev) => {
            const next = advanceTutorialStep(prev, action);
            if (prev !== 'done' && next === 'done') {
              setProgress((p) => (p.tutorialDone ? p : { ...p, tutorialDone: true }));
              showToast('✨ 指引完成！去刷亮整颗月球吧', 'mint');
            }
            return next;
          });
        },
        onVictory: (snapshot) => {
          setHud(snapshot);
          setGameMode('gameover');
          setOutcome({ kind: 'victory', snapshot });
          setVictoryAiReport(null);
          setVictoryAiError(null);
          setProgress((prev) => ({
            ...prev,
            bestCleanPercent: Math.max(prev.bestCleanPercent, Math.round(snapshot.cleanPercent)),
            bestClearSeconds:
              prev.bestClearSeconds === null
                ? Math.round(snapshot.elapsedSeconds)
                : Math.min(prev.bestClearSeconds, Math.round(snapshot.elapsedSeconds)),
          }));
        },
        onDefeat: (snapshot) => {
          setHud(snapshot);
          setGameMode('gameover');
          setOutcome({ kind: 'defeat', snapshot });
        },
      }
    );

    engineRef.current = engine;

    // Support ?autostart=1 for instant launch
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      engine.startNewRun(progressRef.current.discoveredRelicIds);
      setGameMode('playing');
    } else {
      document.body.dataset.state = 'title';
    }

    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      engine.dispose();
      engineRef.current = null;
    };
  }, [openRandomEvent, showToast]);

  const handleStartNewRun = useCallback(() => {
    setOutcome(null);
    setActivePanel('none');
    setActiveEvent(null);
    setVictoryAiReport(null);
    setVictoryAiError(null);
    engineRef.current?.startNewRun(progressRef.current.discoveredRelicIds);
    setGameMode('playing');
  }, []);

  const openPanel = useCallback((panel: ActivePanel) => {
    const current = gameModeRef.current;
    if (activePanelRef.current === 'none') {
      setReturnModeAfterPanel(current);
    }
    if (current === 'playing') {
      engineRef.current?.setMode('paused');
      setGameMode('paused');
    }
    setActivePanel(panel);
  }, []);

  const closePanel = useCallback(() => {
    setActivePanel('none');
    setActiveEvent(null);
    if (returnModeAfterPanel === 'playing') {
      engineRef.current?.setMode('playing');
      setGameMode('playing');
    }
  }, [returnModeAfterPanel]);

  const handlePauseToggle = useCallback(() => {
    if (activePanelRef.current !== 'none') {
      if (activePanelRef.current !== 'event') {
        closePanel();
      }
      return;
    }
    if (gameModeRef.current === 'playing') {
      engineRef.current?.setMode('paused');
      setGameMode('paused');
    } else if (gameModeRef.current === 'paused') {
      engineRef.current?.setMode('playing');
      setGameMode('playing');
    }
  }, [closePanel]);

  const handleReturnTitle = useCallback(() => {
    setOutcome(null);
    setActivePanel('none');
    setActiveEvent(null);
    engineRef.current?.setMode('title');
    setGameMode('title');
  }, []);

  const handleToggleMute = useCallback(() => {
    if (!engineRef.current) return;
    const nextMuted = engineRef.current.audio.toggleMute();
    setMuted(nextMuted);
  }, []);

  // Global keyboard shortcuts (Title Enter/Space, Esc/P Pause, B Codex, E Gear, T Radio, M Mute)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        if (e.code === 'Escape' && activePanelRef.current === 'radio') {
          closePanel();
        }
        return;
      }

      if (gameModeRef.current === 'title' && activePanelRef.current === 'none') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          handleStartNewRun();
        }
        return;
      }

      if (e.repeat) return;

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (gameModeRef.current === 'playing' || gameModeRef.current === 'paused') {
          e.preventDefault();
          handlePauseToggle();
        }
      } else if (e.code === 'KeyM') {
        handleToggleMute();
      } else if (e.code === 'KeyB' && (gameModeRef.current === 'playing' || activePanelRef.current === 'codex')) {
        e.preventDefault();
        if (activePanelRef.current === 'codex') closePanel();
        else openPanel('codex');
      } else if (e.code === 'KeyE' && (gameModeRef.current === 'playing' || activePanelRef.current === 'gear')) {
        e.preventDefault();
        if (activePanelRef.current === 'gear') closePanel();
        else openPanel('gear');
      } else if (e.code === 'KeyT' && (gameModeRef.current === 'playing' || activePanelRef.current === 'radio')) {
        e.preventDefault();
        if (activePanelRef.current === 'radio') closePanel();
        else openPanel('radio');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closePanel, handlePauseToggle, handleStartNewRun, handleToggleMute, openPanel]);

  const handleSelectOrBuyGear = useCallback(
    (itemId: string) => {
      const result = purchaseOrEquipItem(progressRef.current, itemId);
      if (!result.ok) {
        showToast(result.reason ?? '月尘币不足', 'rose');
        return;
      }
      setProgress(result.nextProgress);
      engineRef.current?.updateEquipment(result.nextProgress.equipped);
      const item = findEquipment(itemId);
      showToast(`已装备「${item.name}」`, 'mint');
    },
    [showToast]
  );

  const handleRequestRelicAppraisal = useCallback(
    async (relic: RelicDef) => {
      const cacheKey = `relic:${relic.id}`;
      setCodexLoadingKey(cacheKey);
      setCodexError(null);
      const res = await generateLunarAiText({
        mode: 'relic',
        prompt: `请为遗物「${relic.name}」写一段月球本人的私密鉴宝手记。`,
        context: buildAiContext({ relicName: relic.name, relicHint: relic.localLore }),
        cacheKey,
      });
      setQuota(res.quota);
      setCodexLoadingKey(null);
      if (!res.ok) {
        setCodexError(res.error ?? '鉴宝信号连接失败');
      }
    },
    [buildAiContext]
  );

  const handleSendRadioMessage = useCallback(
    async (text: string) => {
      const playerMsg: RadioMessage = {
        id: `p-${Date.now()}`,
        sender: 'player',
        text,
      };
      setRadioMessages((prev) => [...prev, playerMsg]);
      setRadioLoading(true);
      setRadioError(null);

      const res = await generateLunarAiText({
        mode: 'radio',
        prompt: text,
        context: buildAiContext(),
      });

      setQuota(res.quota);
      setRadioLoading(false);

      if (res.ok && res.text) {
        setRadioMessages((prev) => [
          ...prev,
          {
            id: `m-${Date.now()}`,
            sender: 'moon',
            text: res.text!,
            fromCache: res.fromCache,
          },
        ]);
      } else {
        setRadioError(res.error ?? '月球电波连接失败');
      }
    },
    [buildAiContext]
  );

  const handleGenerateVictoryReport = useCallback(async () => {
    if (!outcome) return;
    setVictoryAiLoading(true);
    setVictoryAiError(null);
    const res = await generateLunarAiText({
      mode: 'report',
      prompt: '请根据我的本局清扫表现写一封月球感谢信并颁一个称号。',
      context: buildAiContext({
        cleanPercent: outcome.snapshot.cleanPercent,
        maxCombo: outcome.snapshot.maxCombo,
        elapsedSeconds: outcome.snapshot.elapsedSeconds,
      }),
    });
    setQuota(res.quota);
    setVictoryAiLoading(false);
    if (res.ok && res.text) {
      setVictoryAiReport(res.text);
    } else {
      setVictoryAiError(res.error ?? '月球电波暂时连接失败');
    }
  }, [buildAiContext, outcome]);

  const handleChooseEvent = useCallback(
    (choice: RandomEventChoice) => {
      setActivePanel('none');
      setActiveEvent(null);
      engineRef.current?.setMode('playing');
      setGameMode('playing');
      engineRef.current?.applyRandomEventEffect(choice.effect);
      showToast(`奇遇：${choice.badges.join(' · ')}`, 'mint');
    },
    [showToast]
  );

  const handleSkipTutorial = useCallback(() => {
    setTutorialStep('done');
    setProgress((p) => (p.tutorialDone ? p : { ...p, tutorialDone: true }));
  }, []);

  const handleReplayGuide = useCallback(() => {
    setTutorialStep('move');
    engineRef.current?.setMode('playing');
    setGameMode('playing');
  }, []);

  const remainingAiQuota = getRemainingQuota(quota);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#060911]">
      {/* Isolated Three.js WebGL Mount Container */}
      <div
        ref={canvasMountRef}
        data-testid="lunar-canvas-mount"
        className="fixed inset-0 w-full h-full"
      />

      {/* Title Screen Overlay */}
      {gameMode === 'title' && activePanel === 'none' && (
        <TitleOverlay
          bestCleanPercent={progress.bestCleanPercent}
          discoveredCount={progress.discoveredRelicIds.length}
          totalRelics={RELIC_CATALOG.length}
          remainingAiQuota={remainingAiQuota}
          onStart={handleStartNewRun}
          onOpenCodex={() => openPanel('codex')}
          onOpenRadio={() => openPanel('radio')}
        />
      )}

      {/* Active Gameplay Low-Occlusion HUD */}
      {(gameMode === 'playing' || (gameMode === 'paused' && activePanel === 'none')) && (
        <GameHud
          hud={hud}
          coins={progress.coins}
          discoveredCount={progress.discoveredRelicIds.length}
          totalRelics={RELIC_CATALOG.length}
          remainingAiQuota={remainingAiQuota}
          muted={muted}
          toast={toast}
          onTriggerAbility={(id: AbilityDef['id']) => engineRef.current?.triggerAbility(id)}
          onOpenGear={() => openPanel('gear')}
          onOpenCodex={() => openPanel('codex')}
          onOpenRadio={() => openPanel('radio')}
          onToggleMute={handleToggleMute}
          onPause={handlePauseToggle}
          onVirtualScrubChange={(active) => engineRef.current?.setVirtualScrub(active)}
        />
      )}

      {/* Visual Interactive Onboarding Guide */}
      {gameMode === 'playing' && activePanel === 'none' && (
        <OnboardingGuide step={tutorialStep} onSkip={handleSkipTutorial} />
      )}

      {/* In-Game Modals & Drawers */}
      {activePanel === 'gear' && (
        <GearDrawer
          progress={progress}
          onSelectOrBuy={handleSelectOrBuyGear}
          onClose={closePanel}
        />
      )}

      {activePanel === 'codex' && (
        <CodexDrawer
          discoveredRelicIds={progress.discoveredRelicIds}
          quota={quota}
          aiLoadingKey={codexLoadingKey}
          aiError={codexError}
          onRequestRelicAppraisal={handleRequestRelicAppraisal}
          onClose={closePanel}
        />
      )}

      {activePanel === 'radio' && (
        <RadioDrawer
          quota={quota}
          messages={radioMessages}
          loading={radioLoading}
          error={radioError}
          onSendMessage={handleSendRadioMessage}
          onToggleAutoEnhance={(enabled) => setQuota(setAutoAiEnhance(enabled))}
          onClose={closePanel}
        />
      )}

      {activePanel === 'event' && activeEvent && (
        <RandomEventModal
          event={activeEvent.def}
          milestoneTag={activeEvent.milestoneTag}
          aiCommentary={eventAiText}
          aiLoading={eventAiLoading}
          aiError={eventAiError}
          remainingQuota={remainingAiQuota}
          onRequestAiTwist={() => triggerEventAiCommentary(activeEvent.def)}
          onChoose={handleChooseEvent}
        />
      )}

      {gameMode === 'paused' && activePanel === 'none' && (
        <PauseModal
          cleanPercent={hud.cleanPercent}
          elapsedSeconds={hud.elapsedSeconds}
          onResume={() => {
            engineRef.current?.setMode('playing');
            setGameMode('playing');
          }}
          onRestart={handleStartNewRun}
          onReplayGuide={handleReplayGuide}
          onReturnTitle={handleReturnTitle}
        />
      )}

      {gameMode === 'gameover' && outcome && (
        <OutcomeModal
          outcome={outcome.kind}
          snapshot={outcome.snapshot}
          discoveredCount={progress.discoveredRelicIds.length}
          totalRelics={RELIC_CATALOG.length}
          aiReport={victoryAiReport}
          aiReportLoading={victoryAiLoading}
          aiReportError={victoryAiError}
          remainingQuota={remainingAiQuota}
          onGenerateAiReport={handleGenerateVictoryReport}
          onContinueEndless={
            outcome.kind === 'victory'
              ? () => {
                  setOutcome(null);
                  engineRef.current?.continueAfterVictory();
                  setGameMode('playing');
                }
              : undefined
          }
          onRestart={handleStartNewRun}
          onReturnTitle={handleReturnTitle}
        />
      )}
    </main>
  );
}
