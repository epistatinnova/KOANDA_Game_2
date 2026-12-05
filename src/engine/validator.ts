import type { Coord, LevelData, ValidationResult } from './types';

export function coordKey(c: Coord): string {
  return `${c.r},${c.c}`;
}

export function isAdjacentOrthogonal(a: Coord, b: Coord): boolean {
  const dr = Math.abs(a.r - b.r);
  const dc = Math.abs(a.c - b.c);
  return dr + dc === 1;
}

export function countAccessibleCells(blockedCells: boolean[][]): number {
  let count = 0;
  for (let r = 0; r < blockedCells.length; r++) {
    for (let c = 0; c < blockedCells[r].length; c++) {
      if (!blockedCells[r][c]) count++;
    }
  }
  return count;
}

export function areAccessibleCellsConnected(
  rows: number,
  cols: number,
  blockedCells: boolean[][]
): boolean {
  let start: Coord | null = null;
  let totalAccessible = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!blockedCells[r][c]) {
        totalAccessible++;
        if (!start) start = { r, c };
      }
    }
  }

  if (totalAccessible === 0 || !start) return false;

  const visited = new Set<string>([coordKey(start)]);
  const queue: Coord[] = [start];
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const [dr, dc] of dirs) {
      const nr = curr.r + dr;
      const nc = curr.c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !blockedCells[nr][nc]) {
        const key = `${nr},${nc}`;
        if (!visited.has(key)) {
          visited.add(key);
          queue.push({ r: nr, c: nc });
        }
      }
    }
  }

  return visited.size === totalAccessible;
}

/**
 * Independent mathematical verifier ensuring a generated level has a valid,
 * complete, non-repeating, orthogonally-connected Hamiltonian path passing
 * through all numbered points in strict ascending order.
 */
export function validateLevel(level: LevelData): ValidationResult {
  const errors: string[] = [];
  const { rows, cols, blockedCells, numberedPoints, solution } = level;

  if (rows < 3 || cols < 3) {
    errors.push(`Invalid grid dimensions: ${rows}x${cols}`);
    return { valid: false, errors };
  }

  if (blockedCells.length !== rows || blockedCells.some((row) => row.length !== cols)) {
    errors.push('Blocked cells matrix dimensions do not match rows x cols.');
    return { valid: false, errors };
  }

  const accessibleCount = countAccessibleCells(blockedCells);
  if (accessibleCount < 4) {
    errors.push(`Too few accessible cells: ${accessibleCount}`);
  }

  if (!areAccessibleCellsConnected(rows, cols, blockedCells)) {
    errors.push('Accessible cells do not form a single connected component.');
  }

  if (solution.length !== accessibleCount) {
    errors.push(
      `Solution length (${solution.length}) does not equal accessible cell count (${accessibleCount}).`
    );
  }

  const seen = new Map<string, number>();
  for (let i = 0; i < solution.length; i++) {
    const cell = solution[i];
    if (cell.r < 0 || cell.r >= rows || cell.c < 0 || cell.c >= cols) {
      errors.push(`Solution step ${i} out of bounds: (${cell.r},${cell.c})`);
      continue;
    }
    if (blockedCells[cell.r][cell.c]) {
      errors.push(`Solution step ${i} lands on a blocked cell: (${cell.r},${cell.c})`);
    }
    const key = coordKey(cell);
    if (seen.has(key)) {
      errors.push(`Solution revisits cell (${cell.r},${cell.c}) at step ${i}`);
    } else {
      seen.set(key, i);
    }

    if (i > 0 && !isAdjacentOrthogonal(solution[i - 1], cell)) {
      errors.push(
        `Non-orthogonal step between (${solution[i - 1].r},${solution[i - 1].c}) and (${cell.r},${cell.c})`
      );
    }
  }

  if (numberedPoints.length < 2) {
    errors.push('Level must contain at least 2 numbered points (start and end).');
  } else {
    const sorted = [...numberedPoints].sort((a, b) => a.num - b.num);
    let lastSolIndex = -1;

    for (let i = 0; i < sorted.length; i++) {
      const pt = sorted[i];
      if (pt.num !== i + 1) {
        errors.push(`Numbered points are not sequential 1..N (expected ${i + 1}, got ${pt.num}).`);
      }
      if (pt.r < 0 || pt.r >= rows || pt.c < 0 || pt.c >= cols) {
        errors.push(`Numbered point ${pt.num} is out of bounds.`);
        continue;
      }
      if (blockedCells[pt.r][pt.c]) {
        errors.push(`Numbered point ${pt.num} is placed on a blocked cell.`);
      }
      const solIdx = seen.get(coordKey(pt));
      if (solIdx === undefined) {
        errors.push(`Numbered point ${pt.num} is not on the solution path.`);
      } else {
        if (i === 0 && solIdx !== 0) {
          errors.push(`Start point 1 is at solution index ${solIdx}, expected 0.`);
        }
        if (i === sorted.length - 1 && solIdx !== solution.length - 1) {
          errors.push(
            `End point ${pt.num} is at solution index ${solIdx}, expected ${solution.length - 1}.`
          );
        }
        if (solIdx <= lastSolIndex) {
          errors.push(
            `Numbered point ${pt.num} appears out of order along solution (${solIdx} <= ${lastSolIndex}).`
          );
        }
        lastSolIndex = solIdx;
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
