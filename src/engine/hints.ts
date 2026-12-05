import type { Coord, HintResult, LevelData } from './types';

/**
 * Computes a guaranteed-valid hint from the level's verified reference solution.
 * If the player's current path has diverged from the reference solution,
 * it cleanly rewinds to the last matching prefix so hints never lead into an impasse.
 */
export function computeHint(
  level: LevelData,
  currentPath: Coord[],
  tier: 1 | 2 | 3 = 1
): HintResult {
  const sol = level.solution;

  if (currentPath.length === 0) {
    const count = tier === 1 ? 1 : tier === 2 ? 3 : 6;
    return {
      tier,
      rewoundPath: [sol[0]],
      revealedCells: sol.slice(0, Math.min(count + 1, sol.length)),
      didRewind: false,
    };
  }

  // Find longest matching prefix between currentPath and level.solution
  let matchLen = 0;
  const maxCheck = Math.min(currentPath.length, sol.length);
  for (let i = 0; i < maxCheck; i++) {
    if (currentPath[i].r === sol[i].r && currentPath[i].c === sol[i].c) {
      matchLen = i + 1;
    } else {
      break;
    }
  }

  const didRewind = matchLen < currentPath.length;
  const basePath = didRewind
    ? currentPath.slice(0, Math.max(1, matchLen))
    : currentPath;

  const startIdx = basePath.length;
  const revealCount = tier === 1 ? 1 : tier === 2 ? 3 : 6;
  const endIdx = Math.min(startIdx + revealCount, sol.length);
  const revealedCells = sol.slice(startIdx, endIdx);

  return {
    tier,
    rewoundPath: basePath,
    revealedCells,
    didRewind,
  };
}

export function getHintPenaltyMultiplier(hintsUsed: number): number {
  if (hintsUsed <= 0) return 1.0;
  if (hintsUsed === 1) return 0.9;
  if (hintsUsed === 2) return 0.75;
  return 0.5;
}
