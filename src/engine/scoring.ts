import { getHintPenaltyMultiplier } from './hints';
import type { AchievementDefinition, Difficulty, ScoreBreakdown } from './types';

const BASE_SCORES: Record<Difficulty, number> = {
  FACILE: 100,
  MOYEN: 200,
  DIFFICILE: 350,
  TRES_DIFFICILE: 550,
};

const TARGET_TIME_SECONDS: Record<Difficulty, number> = {
  FACILE: 35,
  MOYEN: 65,
  DIFFICILE: 110,
  TRES_DIFFICILE: 170,
};

export function calculateScore(params: {
  difficulty: Difficulty;
  elapsedSeconds: number;
  movesCount: number;
  optimalMoves: number;
  hintsUsed: number;
  errorsCount: number;
  undosCount: number;
}): ScoreBreakdown {
  const {
    difficulty,
    elapsedSeconds,
    movesCount,
    optimalMoves,
    hintsUsed,
    errorsCount,
    undosCount,
  } = params;

  const baseScore = BASE_SCORES[difficulty];
  const targetTime = TARGET_TIME_SECONDS[difficulty];
  const timeDelta = Math.max(0, targetTime - elapsedSeconds);
  const timeBonus = Math.round((timeDelta / targetTime) * (baseScore * 0.4));

  const isZeroMistakes = errorsCount === 0 && undosCount === 0;
  const efficiencyBonus = isZeroMistakes
    ? Math.round(baseScore * 0.25)
    : movesCount <= optimalMoves + 2
      ? Math.round(baseScore * 0.1)
      : 0;

  const subtotal = baseScore + timeBonus + efficiencyBonus;
  const hintMultiplier = getHintPenaltyMultiplier(hintsUsed);
  const finalScore = Math.max(10, Math.round(subtotal * hintMultiplier));

  return {
    baseScore,
    timeBonus,
    efficiencyBonus,
    subtotal,
    hintMultiplier,
    finalScore,
    hintsUsed,
    isPerfect: isZeroMistakes && hintsUsed === 0,
  };
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first_win',
    title: 'Premier tracé',
    description: 'Terminer votre tout premier niveau.',
  },
  {
    id: 'no_hint_win',
    title: 'Esprit clair',
    description: 'Réussir un niveau sans utiliser aucun indice.',
  },
  {
    id: 'win_streak_3',
    title: 'En pleine lancée',
    description: 'Enchaîner 3 victoires consécutives sans erreur.',
  },
  {
    id: 'streak_5',
    title: 'Série de cinq',
    description: 'Réussir 5 niveaux consécutifs.',
  },
  {
    id: 'total_10',
    title: 'Explorateur assidu',
    description: 'Terminer 10 niveaux au total.',
  },
  {
    id: 'personal_best',
    title: 'Record battu',
    description: 'Établir un nouveau meilleur temps personnel.',
  },
  {
    id: 'master_hard',
    title: 'Tacticien confirmé',
    description: 'Terminer un niveau Difficile ou Très difficile.',
  },
  {
    id: 'speed_runner',
    title: 'Éclair logique',
    description: 'Résoudre un niveau en moins de 25 secondes.',
  },
];
