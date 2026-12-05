import { getAllCampaignStages, getStageById } from '../engine/campaign';
import { ACHIEVEMENTS } from '../engine/scoring';
import type {
  Coord,
  Difficulty,
  DifficultyProfileMode,
  LevelData,
} from '../engine/types';

const STORAGE_KEY = 'connect_path_save_v1';

export interface ActiveRunState {
  level: LevelData;
  path: Coord[];
  elapsedSeconds: number;
  timerStarted: boolean;
  movesCount: number;
  undosCount: number;
  hintsUsed: number;
  errorsCount: number;
  revealedHintCells: Coord[];
  mode: 'FREE' | 'CAMPAIGN';
  campaignStageId?: string;
}

export interface DifficultyStats {
  completed: number;
  bestTimeSeconds: number | null;
  bestScore: number;
  totalTimeSeconds: number;
}

export interface LevelHistoryEntry {
  levelNumber: number;
  difficulty: Difficulty;
  elapsedSeconds: number;
  score: number;
  hintsUsed: number;
  completedAt: number;
}

export interface StageProgressRecord {
  completedLevels: number;
  noHintWins: number;
  totalScore: number;
  bestTimeSeconds: number | null;
  completedDifficulties: Record<Difficulty, number>;
  currentStageStreak: number;
  maxStageStreak: number;
}

export interface CampaignSaveState {
  unlockedStageIds: string[];
  completedStageIds: string[];
  stageProgress: Record<string, StageProgressRecord>;
}

export interface GameSettings {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  difficultyMode: DifficultyProfileMode;
  confirmReset: boolean;
}

export interface SavedGameState {
  version: number;
  activeRun: ActiveRunState | null;
  stats: {
    totalPlayed: number;
    totalCompleted: number;
    totalScore: number;
    currentWinStreak: number;
    bestWinStreak: number;
    totalHintsUsed: number;
    byDifficulty: Record<Difficulty, DifficultyStats>;
    recentRuns: {
      difficulty: Difficulty;
      elapsedSeconds: number;
      hintsUsed: number;
      score: number;
    }[];
    levelHistory: LevelHistoryEntry[];
    recentSignatures: string[];
  };
  campaign: CampaignSaveState;
  unlockedAchievements: string[];
  settings: GameSettings;
}

function createEmptyDiffStats(): DifficultyStats {
  return {
    completed: 0,
    bestTimeSeconds: null,
    bestScore: 0,
    totalTimeSeconds: 0,
  };
}

export function createEmptyStageProgress(): StageProgressRecord {
  return {
    completedLevels: 0,
    noHintWins: 0,
    totalScore: 0,
    bestTimeSeconds: null,
    completedDifficulties: {
      FACILE: 0,
      MOYEN: 0,
      DIFFICILE: 0,
      TRES_DIFFICILE: 0,
    },
    currentStageStreak: 0,
    maxStageStreak: 0,
  };
}

export function createInitialSaveState(): SavedGameState {
  const firstStage = getAllCampaignStages()[0];
  return {
    version: 1,
    activeRun: null,
    stats: {
      totalPlayed: 0,
      totalCompleted: 0,
      totalScore: 0,
      currentWinStreak: 0,
      bestWinStreak: 0,
      totalHintsUsed: 0,
      byDifficulty: {
        FACILE: createEmptyDiffStats(),
        MOYEN: createEmptyDiffStats(),
        DIFFICILE: createEmptyDiffStats(),
        TRES_DIFFICILE: createEmptyDiffStats(),
      },
      recentRuns: [],
      levelHistory: [],
      recentSignatures: [],
    },
    campaign: {
      unlockedStageIds: firstStage ? [firstStage.id] : [],
      completedStageIds: [],
      stageProgress: {},
    },
    unlockedAchievements: [],
    settings: {
      soundEnabled: true,
      hapticsEnabled: true,
      difficultyMode: 'ADAPTIVE',
      confirmReset: true,
    },
  };
}

export function loadSavedState(): SavedGameState {
  const fallback = createInitialSaveState();
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SavedGameState>;
    if (!parsed || typeof parsed !== 'object') return fallback;

    return {
      ...fallback,
      ...parsed,
      stats: {
        ...fallback.stats,
        ...(parsed.stats ?? {}),
        byDifficulty: {
          ...fallback.stats.byDifficulty,
          ...(parsed.stats?.byDifficulty ?? {}),
        },
      },
      campaign: {
        ...fallback.campaign,
        ...(parsed.campaign ?? {}),
      },
      settings: {
        ...fallback.settings,
        ...(parsed.settings ?? {}),
      },
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
    };
  } catch {
    return fallback;
  }
}

export function persistSavedState(state: SavedGameState): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota or private browsing fallback
  }
}

export function clearSavedState(): SavedGameState {
  const fresh = createInitialSaveState();
  persistSavedState(fresh);
  return fresh;
}

export function isObjectiveComplete(
  obj: { type: string; target: number; requiredDifficulty?: Difficulty },
  prog: StageProgressRecord
): boolean {
  switch (obj.type) {
    case 'COMPLETE_LEVELS':
      return prog.completedLevels >= obj.target;
    case 'NO_HINT_WINS':
      return prog.noHintWins >= obj.target;
    case 'MIN_SCORE':
      return prog.totalScore >= obj.target;
    case 'WIN_STREAK':
      return prog.maxStageStreak >= obj.target;
    case 'UNDER_TIME':
      return prog.bestTimeSeconds !== null && prog.bestTimeSeconds <= obj.target;
    case 'COMPLETE_DIFFICULTY': {
      if (!obj.requiredDifficulty) return false;
      if (obj.requiredDifficulty === 'DIFFICILE') {
        return (
          prog.completedDifficulties.DIFFICILE +
            prog.completedDifficulties.TRES_DIFFICILE >=
          obj.target
        );
      }
      return prog.completedDifficulties[obj.requiredDifficulty] >= obj.target;
    }
    default:
      return false;
  }
}

export function getObjectiveProgressValue(
  obj: { type: string; target: number; requiredDifficulty?: Difficulty },
  prog: StageProgressRecord
): { current: number; target: number } {
  switch (obj.type) {
    case 'COMPLETE_LEVELS':
      return { current: Math.min(prog.completedLevels, obj.target), target: obj.target };
    case 'NO_HINT_WINS':
      return { current: Math.min(prog.noHintWins, obj.target), target: obj.target };
    case 'MIN_SCORE':
      return { current: Math.min(prog.totalScore, obj.target), target: obj.target };
    case 'WIN_STREAK':
      return { current: Math.min(prog.maxStageStreak, obj.target), target: obj.target };
    case 'UNDER_TIME':
      return {
        current: prog.bestTimeSeconds !== null && prog.bestTimeSeconds <= obj.target ? 1 : 0,
        target: 1,
      };
    case 'COMPLETE_DIFFICULTY': {
      const count =
        obj.requiredDifficulty === 'DIFFICILE'
          ? prog.completedDifficulties.DIFFICILE +
            prog.completedDifficulties.TRES_DIFFICILE
          : obj.requiredDifficulty
            ? prog.completedDifficulties[obj.requiredDifficulty]
            : 0;
      return { current: Math.min(count, obj.target), target: obj.target };
    }
    default:
      return { current: 0, target: obj.target };
  }
}

export function recordCompletedLevel(
  prev: SavedGameState,
  params: {
    level: LevelData;
    elapsedSeconds: number;
    score: number;
    hintsUsed: number;
    errorsCount: number;
    mode: 'FREE' | 'CAMPAIGN';
    campaignStageId?: string;
  }
): {
  nextState: SavedGameState;
  isPersonalBest: boolean;
  newlyUnlockedAchievements: string[];
  newlyCompletedStageId: string | null;
  newlyUnlockedStageId: string | null;
} {
  const { level, elapsedSeconds, score, hintsUsed, errorsCount, mode, campaignStageId } =
    params;

  const diffStats = prev.stats.byDifficulty[level.difficulty];
  const isPersonalBest =
    diffStats.bestTimeSeconds === null || elapsedSeconds < diffStats.bestTimeSeconds;

  const nextDiffStats: DifficultyStats = {
    completed: diffStats.completed + 1,
    bestTimeSeconds: isPersonalBest ? elapsedSeconds : diffStats.bestTimeSeconds,
    bestScore: Math.max(diffStats.bestScore, score),
    totalTimeSeconds: diffStats.totalTimeSeconds + elapsedSeconds,
  };

  const nextWinStreak = prev.stats.currentWinStreak + 1;
  const nextBestWinStreak = Math.max(prev.stats.bestWinStreak, nextWinStreak);
  const nextTotalCompleted = prev.stats.totalCompleted + 1;

  const nextRecentSignatures = [...prev.stats.recentSignatures, level.signature].slice(-25);
  const nextRecentRuns = [
    ...prev.stats.recentRuns,
    { difficulty: level.difficulty, elapsedSeconds, hintsUsed, score },
  ].slice(-10);

  const nextHistory: LevelHistoryEntry[] = [
    {
      levelNumber: nextTotalCompleted,
      difficulty: level.difficulty,
      elapsedSeconds,
      score,
      hintsUsed,
      completedAt: Date.now(),
    },
    ...prev.stats.levelHistory,
  ].slice(0, 50);

  // Evaluate campaign progression
  const nextCampaign: CampaignSaveState = {
    unlockedStageIds: [...prev.campaign.unlockedStageIds],
    completedStageIds: [...prev.campaign.completedStageIds],
    stageProgress: { ...prev.campaign.stageProgress },
  };
  let newlyCompletedStageId: string | null = null;
  let newlyUnlockedStageId: string | null = null;

  if (mode === 'CAMPAIGN' && campaignStageId) {
    const stage = getStageById(campaignStageId);
    const prevProg = nextCampaign.stageProgress[campaignStageId] ?? createEmptyStageProgress();
    const nextStreak = errorsCount === 0 ? prevProg.currentStageStreak + 1 : 1;
    const updatedProg: StageProgressRecord = {
      completedLevels: prevProg.completedLevels + 1,
      noHintWins: prevProg.noHintWins + (hintsUsed === 0 ? 1 : 0),
      totalScore: prevProg.totalScore + score,
      bestTimeSeconds:
        prevProg.bestTimeSeconds === null
          ? elapsedSeconds
          : Math.min(prevProg.bestTimeSeconds, elapsedSeconds),
      completedDifficulties: {
        ...prevProg.completedDifficulties,
        [level.difficulty]: prevProg.completedDifficulties[level.difficulty] + 1,
      },
      currentStageStreak: nextStreak,
      maxStageStreak: Math.max(prevProg.maxStageStreak, nextStreak),
    };
    nextCampaign.stageProgress[campaignStageId] = updatedProg;

    if (stage && !nextCampaign.completedStageIds.includes(stage.id)) {
      const allDone = stage.objectives.every((o) => isObjectiveComplete(o, updatedProg));
      if (allDone) {
        nextCampaign.completedStageIds.push(stage.id);
        newlyCompletedStageId = stage.id;
        const allStages = getAllCampaignStages();
        const idx = allStages.findIndex((s) => s.id === stage.id);
        if (idx >= 0 && idx + 1 < allStages.length) {
          const nextStage = allStages[idx + 1];
          if (!nextCampaign.unlockedStageIds.includes(nextStage.id)) {
            nextCampaign.unlockedStageIds.push(nextStage.id);
            newlyUnlockedStageId = nextStage.id;
          }
        }
      }
    }
  }

  // Evaluate achievements
  const existingAch = new Set(prev.unlockedAchievements);
  const newlyUnlockedAchievements: string[] = [];
  const tryUnlock = (id: string, condition: boolean) => {
    if (condition && !existingAch.has(id)) {
      existingAch.add(id);
      newlyUnlockedAchievements.push(id);
    }
  };

  tryUnlock('first_win', nextTotalCompleted >= 1);
  tryUnlock('no_hint_win', hintsUsed === 0);
  tryUnlock('win_streak_3', nextWinStreak >= 3);
  tryUnlock('streak_5', nextWinStreak >= 5);
  tryUnlock('total_10', nextTotalCompleted >= 10);
  tryUnlock('personal_best', isPersonalBest && diffStats.completed >= 1);
  tryUnlock(
    'master_hard',
    level.difficulty === 'DIFFICILE' || level.difficulty === 'TRES_DIFFICILE'
  );
  tryUnlock('speed_runner', elapsedSeconds > 0 && elapsedSeconds < 25);

  const validAchIds = new Set(ACHIEVEMENTS.map((a) => a.id));
  const unlockedAchievements = Array.from(existingAch).filter((id) => validAchIds.has(id));

  const nextState: SavedGameState = {
    ...prev,
    activeRun: null,
    stats: {
      ...prev.stats,
      totalPlayed: Math.max(prev.stats.totalPlayed, nextTotalCompleted),
      totalCompleted: nextTotalCompleted,
      totalScore: prev.stats.totalScore + score,
      currentWinStreak: nextWinStreak,
      bestWinStreak: nextBestWinStreak,
      totalHintsUsed: prev.stats.totalHintsUsed + hintsUsed,
      byDifficulty: {
        ...prev.stats.byDifficulty,
        [level.difficulty]: nextDiffStats,
      },
      recentRuns: nextRecentRuns,
      levelHistory: nextHistory,
      recentSignatures: nextRecentSignatures,
    },
    campaign: nextCampaign,
    unlockedAchievements,
  };

  persistSavedState(nextState);

  return {
    nextState,
    isPersonalBest,
    newlyUnlockedAchievements,
    newlyCompletedStageId,
    newlyUnlockedStageId,
  };
}
