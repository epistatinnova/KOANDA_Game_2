import { useCallback, useEffect, useRef, useState } from 'react';
import { soundFx, triggerHaptic } from './audio/soundFx';
import { CampaignModal } from './components/CampaignModal';
import { GameView } from './components/GameView';
import { HowToPlayModal } from './components/HowToPlayModal';
import { PauseModal } from './components/PauseModal';
import { SettingsModal } from './components/SettingsModal';
import { StatsModal } from './components/StatsModal';
import { TitleScreen } from './components/TitleScreen';
import { VictoryModal } from './components/VictoryModal';
import { getStageById } from './engine/campaign';
import { selectDifficulty } from './engine/difficulty';
import { generateLevel } from './engine/generator';
import { computeHint } from './engine/hints';
import {
  applyMove,
  checkVictory,
  getNumberAtCoord,
  getValidatedNumbersCount,
  isAtFinalPointIncomplete,
  rewindPathToCoord,
  undoLastMove,
  validateStartMove,
} from './engine/rules';
import { calculateScore } from './engine/scoring';
import type { Coord, Difficulty, LevelData, ScoreBreakdown } from './engine/types';
import {
  clearSavedState,
  loadSavedState,
  persistSavedState,
  recordCompletedLevel,
  type ActiveRunState,
  type GameSettings,
  type SavedGameState,
} from './storage/persistence';

type ScreenState = 'title' | 'playing' | 'paused' | 'gameover';

interface VictorySnapshot {
  levelNumber: number;
  completedLevel: LevelData;
  mode: 'FREE' | 'CAMPAIGN';
  campaignStageId?: string;
  difficulty: Difficulty;
  elapsedSeconds: number;
  movesCount: number;
  hintsUsed: number;
  bestTimeSeconds: number | null;
  isPersonalBest: boolean;
  scoreBreakdown: ScoreBreakdown;
  newlyUnlockedAchievements: string[];
  newlyCompletedStageId: string | null;
  newlyUnlockedStageId: string | null;
}

export default function App() {
  const [savedState, setSavedState] = useState<SavedGameState>(() => loadSavedState());
  const [screenState, setScreenState] = useState<ScreenState>('title');
  const [victorySnapshot, setVictorySnapshot] = useState<VictorySnapshot | null>(null);

  const [showCampaign, setShowCampaign] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const [errorCell, setErrorCell] = useState<Coord | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastValidatedNum, setLastValidatedNum] = useState<number | null>(null);

  const errorTimeoutRef = useRef<number | null>(null);
  const pulseTimeoutRef = useRef<number | null>(null);

  // Sync body dataset state for state-machine visibility & testing
  useEffect(() => {
    document.body.dataset.state = screenState;
  }, [screenState]);

  // Sync sound setting
  useEffect(() => {
    soundFx.setEnabled(savedState.settings.soundEnabled);
  }, [savedState.settings.soundEnabled]);

  const showTransientError = useCallback(
    (coord: Coord | null, msg: string) => {
      if (errorTimeoutRef.current) window.clearTimeout(errorTimeoutRef.current);
      setErrorCell(coord);
      setErrorMessage(msg);
      soundFx.playError();
      triggerHaptic(savedState.settings.hapticsEnabled, 20);
      errorTimeoutRef.current = window.setTimeout(() => {
        setErrorCell(null);
        setErrorMessage(null);
      }, 1500);
    },
    [savedState.settings.hapticsEnabled]
  );

  const triggerNodePulse = useCallback((num: number) => {
    if (pulseTimeoutRef.current) window.clearTimeout(pulseTimeoutRef.current);
    setLastValidatedNum(num);
    pulseTimeoutRef.current = window.setTimeout(() => {
      setLastValidatedNum(null);
    }, 320);
  }, []);

  const buildFreshLevel = useCallback(
    (
      state: SavedGameState,
      mode: 'FREE' | 'CAMPAIGN',
      campaignStageId?: string
    ): LevelData => {
      const recentRuns = state.stats.recentRuns;
      const recentHintsAvg =
        recentRuns.length > 0
          ? recentRuns.reduce((acc, r) => acc + r.hintsUsed, 0) / recentRuns.length
          : 0;
      const recentAvgSeconds =
        recentRuns.length > 0
          ? recentRuns.reduce((acc, r) => acc + r.elapsedSeconds, 0) / recentRuns.length
          : 0;

      const stage = campaignStageId ? getStageById(campaignStageId) : undefined;
      const difficulty = selectDifficulty(
        mode === 'CAMPAIGN' ? 'ADAPTIVE' : state.settings.difficultyMode,
        {
          totalCompleted: state.stats.totalCompleted,
          recentHintsAvg,
          recentAvgSeconds,
          winStreak: state.stats.currentWinStreak,
        },
        stage?.weights
      );

      return generateLevel({
        difficulty,
        recentSignatures: state.stats.recentSignatures,
        excludePaletteId: state.activeRun?.level.palette.id,
        paletteSeed: state.stats.totalCompleted + Math.floor(Math.random() * 100),
      });
    },
    []
  );

  const startNewLevel = useCallback(
    (mode: 'FREE' | 'CAMPAIGN' = 'FREE', campaignStageId?: string) => {
      const level = buildFreshLevel(savedState, mode, campaignStageId);
      const newRun: ActiveRunState = {
        level,
        path: [],
        elapsedSeconds: 0,
        timerStarted: false,
        movesCount: 0,
        undosCount: 0,
        hintsUsed: 0,
        errorsCount: 0,
        revealedHintCells: [],
        mode,
        campaignStageId,
      };
      const nextState: SavedGameState = {
        ...savedState,
        activeRun: newRun,
      };
      persistSavedState(nextState);
      setSavedState(nextState);
      setVictorySnapshot(null);
      setErrorCell(null);
      setErrorMessage(null);
      setShowCampaign(false);
      setScreenState('playing');
    },
    [buildFreshLevel, savedState]
  );

  // ?autostart=1 support
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      if (savedState.activeRun) {
        setScreenState('playing');
      } else {
        startNewLevel('FREE');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Timer tick every 1 second when actively playing and first move was made
  useEffect(() => {
    if (screenState !== 'playing' || !savedState.activeRun?.timerStarted) {
      return;
    }

    const timerId = window.setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      setSavedState((prev) => {
        if (!prev.activeRun || !prev.activeRun.timerStarted) return prev;
        const updated: SavedGameState = {
          ...prev,
          activeRun: {
            ...prev.activeRun,
            elapsedSeconds: prev.activeRun.elapsedSeconds + 1,
          },
        };
        persistSavedState(updated);
        return updated;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [screenState, savedState.activeRun?.timerStarted]);

  const completeLevelVictory = useCallback(
    (run: ActiveRunState, stateSnapshot: SavedGameState) => {
      soundFx.playVictory();
      triggerHaptic(stateSnapshot.settings.hapticsEnabled, [18, 40, 28]);

      const breakdown = calculateScore({
        difficulty: run.level.difficulty,
        elapsedSeconds: run.elapsedSeconds,
        movesCount: run.movesCount,
        optimalMoves: run.level.solution.length - 1,
        hintsUsed: run.hintsUsed,
        errorsCount: run.errorsCount,
        undosCount: run.undosCount,
      });

      const recorded = recordCompletedLevel(stateSnapshot, {
        level: run.level,
        elapsedSeconds: run.elapsedSeconds,
        score: breakdown.finalScore,
        hintsUsed: run.hintsUsed,
        errorsCount: run.errorsCount,
        mode: run.mode,
        campaignStageId: run.campaignStageId,
      });

      setSavedState(recorded.nextState);
      setVictorySnapshot({
        levelNumber: recorded.nextState.stats.totalCompleted,
        completedLevel: run.level,
        mode: run.mode,
        campaignStageId: run.campaignStageId,
        difficulty: run.level.difficulty,
        elapsedSeconds: run.elapsedSeconds,
        movesCount: run.movesCount,
        hintsUsed: run.hintsUsed,
        bestTimeSeconds:
          recorded.nextState.stats.byDifficulty[run.level.difficulty].bestTimeSeconds,
        isPersonalBest: recorded.isPersonalBest,
        scoreBreakdown: breakdown,
        newlyUnlockedAchievements: recorded.newlyUnlockedAchievements,
        newlyCompletedStageId: recorded.newlyCompletedStageId,
        newlyUnlockedStageId: recorded.newlyUnlockedStageId,
      });
      setScreenState('gameover');
    },
    []
  );

  const handleStartAt = useCallback(
    (coord: Coord): boolean => {
      const run = savedState.activeRun;
      if (!run || screenState !== 'playing') return false;
      const check = validateStartMove(run.level, coord);
      if (!check.allowed) {
        showTransientError(coord, check.message ?? 'Commencez au point 1');
        return false;
      }

      soundFx.playCheckpoint();
      triggerHaptic(savedState.settings.hapticsEnabled, 10);
      triggerNodePulse(1);
      setErrorCell(null);
      setErrorMessage(null);

      const updatedRun: ActiveRunState = {
        ...run,
        path: [coord],
        timerStarted: true,
        revealedHintCells: run.revealedHintCells.filter(
          (hc) => !(hc.r === coord.r && hc.c === coord.c)
        ),
      };
      const nextState: SavedGameState = { ...savedState, activeRun: updatedRun };
      persistSavedState(nextState);
      setSavedState(nextState);
      return true;
    },
    [savedState, screenState, showTransientError, triggerNodePulse]
  );

  const handleAttemptMove = useCallback(
    (coord: Coord): boolean => {
      const run = savedState.activeRun;
      if (!run || screenState !== 'playing') return false;

      const prevValidated = getValidatedNumbersCount(run.level, run.path);
      const { path: nextPath, validation } = applyMove(run.level, run.path, coord);

      if (!validation.allowed) {
        // Record error on deliberate non-adjacent/blocked/wrong-order attempts (ignore dragging back onto the exact previous cell lightly without penalizing endlessly, though still refused)
        const isImmediateBack =
          run.path.length >= 2 &&
          run.path[run.path.length - 2].r === coord.r &&
          run.path[run.path.length - 2].c === coord.c;

        if (!isImmediateBack) {
          showTransientError(coord, validation.message ?? 'Déplacement impossible');
          const nextState: SavedGameState = {
            ...savedState,
            activeRun: {
              ...run,
              errorsCount: run.errorsCount + 1,
            },
          };
          persistSavedState(nextState);
          setSavedState(nextState);
        } else {
          showTransientError(
            coord,
            'Utilisez le bouton Annuler pour revenir en arrière'
          );
        }
        return false;
      }

      setErrorCell(null);
      setErrorMessage(null);

      const newValidated = getValidatedNumbersCount(run.level, nextPath);
      const hitNum = getNumberAtCoord(run.level, coord);
      if (hitNum !== null && newValidated > prevValidated) {
        soundFx.playCheckpoint();
        triggerNodePulse(hitNum);
        triggerHaptic(savedState.settings.hapticsEnabled, 14);
      } else {
        soundFx.playStep(nextPath.length / run.level.metrics.accessibleCount);
        triggerHaptic(savedState.settings.hapticsEnabled, 6);
      }

      const remainingIfFinal = isAtFinalPointIncomplete(run.level, nextPath);
      if (remainingIfFinal > 0) {
        setErrorMessage(
          `Il reste ${remainingIfFinal} ${remainingIfFinal === 1 ? 'case à remplir' : 'cases à remplir'} avant de valider`
        );
      }

      const updatedRun: ActiveRunState = {
        ...run,
        path: nextPath,
        timerStarted: true,
        movesCount: run.movesCount + 1,
        revealedHintCells: run.revealedHintCells.filter(
          (hc) => !(hc.r === coord.r && hc.c === coord.c)
        ),
      };
      const nextState: SavedGameState = { ...savedState, activeRun: updatedRun };

      if (checkVictory(run.level, nextPath)) {
        completeLevelVictory(updatedRun, nextState);
        return true;
      }

      persistSavedState(nextState);
      setSavedState(nextState);
      return true;
    },
    [
      completeLevelVictory,
      savedState,
      screenState,
      showTransientError,
      triggerNodePulse,
    ]
  );

  const handleUndo = useCallback(() => {
    const run = savedState.activeRun;
    if (!run || run.path.length <= 1) return;
    soundFx.playUndo();
    setErrorCell(null);
    setErrorMessage(null);
    const updatedRun: ActiveRunState = {
      ...run,
      path: undoLastMove(run.path),
      undosCount: run.undosCount + 1,
      revealedHintCells: [],
    };
    const nextState: SavedGameState = { ...savedState, activeRun: updatedRun };
    persistSavedState(nextState);
    setSavedState(nextState);
  }, [savedState]);

  const handleRewindToCoord = useCallback(
    (coord: Coord): boolean => {
      const run = savedState.activeRun;
      if (!run || screenState !== 'playing') return false;
      const { path: nextPath, rewound } = rewindPathToCoord(run.path, coord);
      if (!rewound) return false;

      soundFx.playUndo();
      triggerHaptic(savedState.settings.hapticsEnabled, 8);
      setErrorCell(null);
      setErrorMessage(null);

      const updatedRun: ActiveRunState = {
        ...run,
        path: nextPath,
        undosCount: run.undosCount + 1,
        revealedHintCells: [],
      };
      const nextState: SavedGameState = { ...savedState, activeRun: updatedRun };
      persistSavedState(nextState);
      setSavedState(nextState);
      return true;
    },
    [savedState, screenState]
  );

  const handleHint = useCallback(
    (tier: 1 | 2 | 3) => {
      const run = savedState.activeRun;
      if (!run || screenState !== 'playing') return;
      const result = computeHint(run.level, run.path, tier);
      soundFx.playHint();
      triggerHaptic(savedState.settings.hapticsEnabled, 12);
      setErrorCell(null);
      setErrorMessage(
        result.didRewind
          ? 'Tracé ramené au dernier embranchement valide'
          : null
      );

      const updatedRun: ActiveRunState = {
        ...run,
        path: result.rewoundPath,
        timerStarted: true,
        hintsUsed: run.hintsUsed + 1,
        revealedHintCells: result.revealedCells,
      };
      const nextState: SavedGameState = { ...savedState, activeRun: updatedRun };
      persistSavedState(nextState);
      setSavedState(nextState);
    },
    [savedState, screenState]
  );

  const handleResetLevel = useCallback(() => {
    const run = savedState.activeRun;
    if (!run) return;
    setErrorCell(null);
    setErrorMessage(null);
    const updatedRun: ActiveRunState = {
      ...run,
      path: [],
      revealedHintCells: [],
    };
    const nextState: SavedGameState = { ...savedState, activeRun: updatedRun };
    persistSavedState(nextState);
    setSavedState(nextState);
    setScreenState('playing');
  }, [savedState]);

  const handleReplaySameBoard = useCallback(() => {
    if (!victorySnapshot) return;
    const replayRun: ActiveRunState = {
      level: victorySnapshot.completedLevel,
      path: [],
      elapsedSeconds: 0,
      timerStarted: false,
      movesCount: 0,
      undosCount: 0,
      hintsUsed: 0,
      errorsCount: 0,
      revealedHintCells: [],
      mode: victorySnapshot.mode,
      campaignStageId: victorySnapshot.campaignStageId,
    };
    const nextState: SavedGameState = {
      ...savedState,
      activeRun: replayRun,
    };
    persistSavedState(nextState);
    setSavedState(nextState);
    setVictorySnapshot(null);
    setErrorCell(null);
    setErrorMessage(null);
    setScreenState('playing');
  }, [savedState, victorySnapshot]);

  // Keyboard shortcuts during gameplay (Pause, Undo, Arrow/WASD navigation)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showHowToPlay || showCampaign || showStats || showSettings) {
        if (e.key === 'Escape') {
          setShowHowToPlay(false);
          setShowCampaign(false);
          setShowStats(false);
          setShowSettings(false);
        }
        return;
      }

      if (screenState === 'playing') {
        if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          setScreenState('paused');
          return;
        }
        if ((e.key === 'z' && (e.ctrlKey || e.metaKey)) || e.key === 'Backspace') {
          e.preventDefault();
          handleUndo();
          return;
        }
        const run = savedState.activeRun;
        if (!run) return;

        let dr = 0;
        let dc = 0;
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') dr = -1;
        else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') dr = 1;
        else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') dc = -1;
        else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') dc = 1;

        if (dr !== 0 || dc !== 0) {
          e.preventDefault();
          if (run.path.length === 0) {
            const p1 = run.level.numberedPoints.find((p) => p.num === 1);
            if (p1) handleStartAt({ r: p1.r, c: p1.c });
          } else {
            const head = run.path[run.path.length - 1];
            handleAttemptMove({ r: head.r + dr, c: head.c + dc });
          }
        }
      } else if (screenState === 'paused') {
        if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          setScreenState('playing');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleAttemptMove,
    handleStartAt,
    handleUndo,
    savedState.activeRun,
    screenState,
    showCampaign,
    showHowToPlay,
    showSettings,
    showStats,
  ]);

  const handleUpdateSettings = (partial: Partial<GameSettings>) => {
    setSavedState((prev) => {
      const next: SavedGameState = {
        ...prev,
        settings: { ...prev.settings, ...partial },
      };
      persistSavedState(next);
      return next;
    });
  };

  const handleClearAllData = () => {
    const fresh = clearSavedState();
    setSavedState(fresh);
    setVictorySnapshot(null);
    setScreenState('title');
  };

  const activeRun = savedState.activeRun;

  return (
    <>
      {screenState === 'title' && (
        <TitleScreen
          savedState={savedState}
          onStartNewGame={() => startNewLevel('FREE')}
          onResumeGame={() => {
            if (activeRun) setScreenState('playing');
            else startNewLevel('FREE');
          }}
          onOpenCampaign={() => setShowCampaign(true)}
          onOpenHowToPlay={() => setShowHowToPlay(true)}
          onOpenStats={() => setShowStats(true)}
          onOpenSettings={() => setShowSettings(true)}
        />
      )}

      {screenState !== 'title' && (activeRun || victorySnapshot) && (
        <GameView
          level={activeRun ? activeRun.level : victorySnapshot!.completedLevel}
          levelNumber={
            activeRun
              ? savedState.stats.totalCompleted + 1
              : victorySnapshot!.levelNumber
          }
          path={activeRun ? activeRun.path : victorySnapshot!.completedLevel.solution}
          elapsedSeconds={
            activeRun ? activeRun.elapsedSeconds : victorySnapshot!.elapsedSeconds
          }
          hintsUsed={activeRun ? activeRun.hintsUsed : victorySnapshot!.hintsUsed}
          revealedHintCells={activeRun ? activeRun.revealedHintCells : []}
          errorCell={errorCell}
          errorMessage={errorMessage}
          lastValidatedNum={lastValidatedNum}
          mode={activeRun ? activeRun.mode : victorySnapshot!.mode}
          campaignStageId={
            activeRun ? activeRun.campaignStageId : victorySnapshot?.campaignStageId
          }
          confirmReset={savedState.settings.confirmReset}
          isPaused={screenState !== 'playing'}
          onStartAt={handleStartAt}
          onAttemptMove={handleAttemptMove}
          onRewindToCoord={handleRewindToCoord}
          onUndo={handleUndo}
          onHint={handleHint}
          onReset={handleResetLevel}
          onPause={() => setScreenState('paused')}
          onReturnHome={() => {
            setVictorySnapshot(null);
            setScreenState('title');
          }}
        />
      )}

      {screenState === 'gameover' && victorySnapshot && (
        <VictoryModal
          open={true}
          levelNumber={victorySnapshot.levelNumber}
          difficulty={victorySnapshot.difficulty}
          elapsedSeconds={victorySnapshot.elapsedSeconds}
          movesCount={victorySnapshot.movesCount}
          hintsUsed={victorySnapshot.hintsUsed}
          bestTimeSeconds={victorySnapshot.bestTimeSeconds}
          isPersonalBest={victorySnapshot.isPersonalBest}
          scoreBreakdown={victorySnapshot.scoreBreakdown}
          newlyUnlockedAchievements={victorySnapshot.newlyUnlockedAchievements}
          newlyCompletedStageId={victorySnapshot.newlyCompletedStageId}
          newlyUnlockedStageId={victorySnapshot.newlyUnlockedStageId}
          onNextLevel={() =>
            startNewLevel(
              victorySnapshot.mode,
              victorySnapshot.campaignStageId
            )
          }
          onReplay={handleReplaySameBoard}
          onReturnHome={() => {
            setVictorySnapshot(null);
            setScreenState('title');
          }}
        />
      )}

      {screenState === 'paused' && activeRun && (
        <PauseModal
          open={true}
          difficulty={activeRun.level.difficulty}
          elapsedSeconds={activeRun.elapsedSeconds}
          visitedCount={activeRun.path.length}
          totalCount={activeRun.level.metrics.accessibleCount}
          onResume={() => setScreenState('playing')}
          onRestart={handleResetLevel}
          onOpenHowToPlay={() => setShowHowToPlay(true)}
          onReturnHome={() => setScreenState('title')}
        />
      )}

      <CampaignModal
        open={showCampaign}
        campaign={savedState.campaign}
        onSelectStage={(stageId) => startNewLevel('CAMPAIGN', stageId)}
        onClose={() => setShowCampaign(false)}
      />

      <HowToPlayModal
        open={showHowToPlay}
        onClose={() => setShowHowToPlay(false)}
      />

      <StatsModal
        open={showStats}
        savedState={savedState}
        onClose={() => setShowStats(false)}
      />

      <SettingsModal
        open={showSettings}
        settings={savedState.settings}
        onUpdateSettings={handleUpdateSettings}
        onClearAllData={handleClearAllData}
        onClose={() => setShowSettings(false)}
      />
    </>
  );
}
