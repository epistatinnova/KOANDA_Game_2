import type { Coord, LevelData, MoveValidationResult, NumberedPoint } from './types';
import { coordKey, countAccessibleCells, isAdjacentOrthogonal } from './validator';

export function getNumberAtCoord(level: LevelData, coord: Coord): number | null {
  const found = level.numberedPoints.find((p) => p.r === coord.r && p.c === coord.c);
  return found ? found.num : null;
}

export function getValidatedNumbersCount(level: LevelData, path: Coord[]): number {
  let highest = 0;
  const pointMap = new Map<string, number>();
  for (const pt of level.numberedPoints) {
    pointMap.set(coordKey(pt), pt.num);
  }
  for (const cell of path) {
    const num = pointMap.get(coordKey(cell));
    if (num !== undefined && num === highest + 1) {
      highest = num;
    }
  }
  return highest;
}

export function getNextExpectedNumber(level: LevelData, path: Coord[]): number {
  return getValidatedNumbersCount(level, path) + 1;
}

export function validateStartMove(level: LevelData, coord: Coord): MoveValidationResult {
  if (
    coord.r < 0 ||
    coord.r >= level.rows ||
    coord.c < 0 ||
    coord.c >= level.cols
  ) {
    return { allowed: false, reason: 'OUT_OF_BOUNDS' };
  }
  if (level.blockedCells[coord.r][coord.c]) {
    return { allowed: false, reason: 'BLOCKED_CELL', message: 'Cellule bloquée' };
  }
  const num = getNumberAtCoord(level, coord);
  if (num !== 1) {
    return {
      allowed: false,
      reason: 'MUST_START_AT_ONE',
      message: 'Commencez au point 1',
    };
  }
  return { allowed: true };
}

export function validateNextMove(
  level: LevelData,
  currentPath: Coord[],
  nextCoord: Coord
): MoveValidationResult {
  if (currentPath.length === 0) {
    return validateStartMove(level, nextCoord);
  }

  if (
    nextCoord.r < 0 ||
    nextCoord.r >= level.rows ||
    nextCoord.c < 0 ||
    nextCoord.c >= level.cols
  ) {
    return { allowed: false, reason: 'OUT_OF_BOUNDS' };
  }

  if (level.blockedCells[nextCoord.r][nextCoord.c]) {
    return { allowed: false, reason: 'BLOCKED_CELL', message: 'Cellule bloquée' };
  }

  const head = currentPath[currentPath.length - 1];
  if (!isAdjacentOrthogonal(head, nextCoord)) {
    return {
      allowed: false,
      reason: 'NOT_ADJACENT',
      message: 'Déplacement horizontal ou vertical uniquement',
    };
  }

  const alreadyVisited = currentPath.some(
    (c) => c.r === nextCoord.r && c.c === nextCoord.c
  );
  if (alreadyVisited) {
    return {
      allowed: false,
      reason: 'ALREADY_VISITED',
      message: 'Cellule déjà parcourue',
    };
  }

  const nextNum = getNumberAtCoord(level, nextCoord);
  if (nextNum !== null) {
    const expected = getNextExpectedNumber(level, currentPath);
    if (nextNum !== expected) {
      return {
        allowed: false,
        reason: 'WRONG_NUMBER_ORDER',
        message: `Atteignez d’abord le point ${expected}`,
      };
    }
  }

  return { allowed: true };
}

export function applyMove(
  level: LevelData,
  currentPath: Coord[],
  nextCoord: Coord
): { path: Coord[]; validation: MoveValidationResult } {
  const validation = validateNextMove(level, currentPath, nextCoord);
  if (!validation.allowed) {
    return { path: currentPath, validation };
  }
  return {
    path: [...currentPath, nextCoord],
    validation,
  };
}

export function undoLastMove(currentPath: Coord[]): Coord[] {
  if (currentPath.length <= 1) {
    return currentPath;
  }
  return currentPath.slice(0, -1);
}

export function rewindPathToCoord(
  currentPath: Coord[],
  targetCoord: Coord
): { path: Coord[]; rewound: boolean } {
  const idx = currentPath.findIndex(
    (c) => c.r === targetCoord.r && c.c === targetCoord.c
  );
  if (idx < 0 || idx >= currentPath.length - 1) {
    return { path: currentPath, rewound: false };
  }
  return {
    path: currentPath.slice(0, idx + 1),
    rewound: true,
  };
}

export function checkVictory(level: LevelData, path: Coord[]): boolean {
  const totalAccessible = countAccessibleCells(level.blockedCells);
  if (path.length !== totalAccessible || path.length === 0) {
    return false;
  }

  // Verify start at 1
  const startPoint = level.numberedPoints.find((p) => p.num === 1);
  if (!startPoint || path[0].r !== startPoint.r || path[0].c !== startPoint.c) {
    return false;
  }

  // Verify end at last numbered point
  const maxNum = level.numberedPoints.reduce((max, p) => Math.max(max, p.num), 0);
  const endPoint: NumberedPoint | undefined = level.numberedPoints.find(
    (p) => p.num === maxNum
  );
  const lastCell = path[path.length - 1];
  if (!endPoint || lastCell.r !== endPoint.r || lastCell.c !== endPoint.c) {
    return false;
  }

  // Verify no duplicates and no blocked cells and orthogonal continuity
  const seen = new Set<string>();
  for (let i = 0; i < path.length; i++) {
    const cell = path[i];
    if (level.blockedCells[cell.r]?.[cell.c] !== false) {
      return false;
    }
    const key = coordKey(cell);
    if (seen.has(key)) return false;
    seen.add(key);
    if (i > 0 && !isAdjacentOrthogonal(path[i - 1], cell)) {
      return false;
    }
  }

  // Verify all numbered points visited in strict ascending order
  return getValidatedNumbersCount(level, path) === maxNum;
}

/**
 * Checks whether player has reached the final numbered point prematurely
 * (without filling all remaining accessible cells).
 */
export function isAtFinalPointIncomplete(level: LevelData, path: Coord[]): number {
  if (path.length === 0) return 0;
  const totalAccessible = countAccessibleCells(level.blockedCells);
  const remaining = totalAccessible - path.length;
  if (remaining <= 0) return 0;

  const maxNum = level.numberedPoints.reduce((max, p) => Math.max(max, p.num), 0);
  const head = path[path.length - 1];
  const headNum = getNumberAtCoord(level, head);
  if (headNum === maxNum) {
    return remaining;
  }
  return 0;
}
