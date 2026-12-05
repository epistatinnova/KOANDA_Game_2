import type {
  Difficulty,
  DifficultyProfileMode,
  DifficultyWeights,
} from './types';

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  FACILE: 'FACILE',
  MOYEN: 'MOYEN',
  DIFFICILE: 'DIFFICILE',
  TRES_DIFFICILE: 'TRÈS DIFFICILE',
};

export const INITIAL_WEIGHTS: DifficultyWeights = {
  FACILE: 40,
  MOYEN: 30,
  DIFFICILE: 20,
  TRES_DIFFICILE: 10,
};

export const PROFILE_WEIGHTS: Record<'BEGINNER' | 'INTERMEDIATE' | 'EXPERT', DifficultyWeights> = {
  BEGINNER: {
    FACILE: 50,
    MOYEN: 30,
    DIFFICILE: 15,
    TRES_DIFFICILE: 5,
  },
  INTERMEDIATE: {
    FACILE: 20,
    MOYEN: 35,
    DIFFICILE: 30,
    TRES_DIFFICILE: 15,
  },
  EXPERT: {
    FACILE: 10,
    MOYEN: 20,
    DIFFICILE: 35,
    TRES_DIFFICILE: 35,
  },
};

export interface PlayerPerformanceSnapshot {
  totalCompleted: number;
  recentHintsAvg: number;
  recentAvgSeconds: number;
  winStreak: number;
}

export function computeAdaptiveWeights(perf: PlayerPerformanceSnapshot): DifficultyWeights {
  if (perf.totalCompleted < 3) {
    return INITIAL_WEIGHTS;
  }

  let weights: DifficultyWeights;
  if (perf.totalCompleted < 10) {
    weights = { ...PROFILE_WEIGHTS.BEGINNER };
  } else if (perf.totalCompleted < 25) {
    weights = { ...PROFILE_WEIGHTS.INTERMEDIATE };
  } else {
    weights = { ...PROFILE_WEIGHTS.EXPERT };
  }

  // Adjust dynamically based on recent performance
  if (perf.winStreak >= 4 && perf.recentHintsAvg < 0.8) {
    weights.FACILE = Math.max(5, weights.FACILE - 10);
    weights.DIFFICILE += 5;
    weights.TRES_DIFFICILE += 5;
  } else if (perf.recentHintsAvg > 2.2) {
    weights.FACILE += 12;
    weights.MOYEN += 3;
    weights.DIFFICILE = Math.max(5, weights.DIFFICILE - 10);
    weights.TRES_DIFFICILE = Math.max(5, weights.TRES_DIFFICILE - 5);
  }

  return weights;
}

export function selectDifficulty(
  mode: DifficultyProfileMode,
  perf: PlayerPerformanceSnapshot,
  overrideWeights?: DifficultyWeights,
  rng: () => number = Math.random
): Difficulty {
  if (
    mode === 'FACILE' ||
    mode === 'MOYEN' ||
    mode === 'DIFFICILE' ||
    mode === 'TRES_DIFFICILE'
  ) {
    return mode;
  }

  let weights: DifficultyWeights;
  if (overrideWeights) {
    weights = overrideWeights;
  } else if (mode === 'BEGINNER' || mode === 'INTERMEDIATE' || mode === 'EXPERT') {
    weights = PROFILE_WEIGHTS[mode];
  } else {
    weights = computeAdaptiveWeights(perf);
  }

  const total =
    weights.FACILE +
    weights.MOYEN +
    weights.DIFFICILE +
    weights.TRES_DIFFICILE;

  const roll = rng() * total;
  if (roll < weights.FACILE) return 'FACILE';
  if (roll < weights.FACILE + weights.MOYEN) return 'MOYEN';
  if (roll < weights.FACILE + weights.MOYEN + weights.DIFFICILE) return 'DIFFICILE';
  return 'TRES_DIFFICILE';
}
