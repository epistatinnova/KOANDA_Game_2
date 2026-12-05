import { getVerifiedFallbackLevel } from './fallbacks';
import { pickLevelPalette } from './palettes';
import type {
  Coord,
  Difficulty,
  LevelData,
  LevelMetrics,
  NumberedPoint,
  ShapeType,
} from './types';
import { validateLevel } from './validator';

interface DifficultySpec {
  dims: [number, number][];
  shapes: ShapeType[];
  minCheckpoints: number;
  maxCheckpoints: number;
  minBlocked: number;
  maxBlocked: number;
  candidatePoolSize: number;
  targetTurnRatio: number;
}

const DIFFICULTY_SPECS: Record<Difficulty, DifficultySpec> = {
  FACILE: {
    dims: [
      [4, 4],
      [4, 5],
      [5, 4],
      [5, 5],
    ],
    shapes: ['RECTANGLE', 'L_SHAPE'],
    minCheckpoints: 4,
    maxCheckpoints: 6,
    minBlocked: 0,
    maxBlocked: 3,
    candidatePoolSize: 2,
    targetTurnRatio: 0.35,
  },
  MOYEN: {
    dims: [
      [5, 5],
      [5, 6],
      [6, 5],
      [6, 6],
    ],
    shapes: ['RECTANGLE', 'L_SHAPE', 'U_SHAPE', 'LATERAL_WING'],
    minCheckpoints: 5,
    maxCheckpoints: 8,
    minBlocked: 1,
    maxBlocked: 6,
    candidatePoolSize: 3,
    targetTurnRatio: 0.48,
  },
  DIFFICILE: {
    dims: [
      [6, 6],
      [6, 7],
      [7, 6],
      [7, 7],
    ],
    shapes: ['U_SHAPE', 'ZIGZAG', 'CORRIDOR_BRIDGE', 'LATERAL_WING', 'ORGANIC_PILLARS'],
    minCheckpoints: 7,
    maxCheckpoints: 11,
    minBlocked: 3,
    maxBlocked: 10,
    candidatePoolSize: 4,
    targetTurnRatio: 0.56,
  },
  TRES_DIFFICILE: {
    dims: [
      [7, 7],
      [7, 8],
      [8, 7],
      [8, 8],
    ],
    shapes: ['ZIGZAG', 'CORRIDOR_BRIDGE', 'LATERAL_WING', 'ORGANIC_PILLARS', 'U_SHAPE'],
    minCheckpoints: 9,
    maxCheckpoints: 14,
    minBlocked: 5,
    maxBlocked: 14,
    candidatePoolSize: 4,
    targetTurnRatio: 0.62,
  },
};

function randInt(min: number, max: number, rng: () => number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pickRandom<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function shuffle<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function createEmptyGrid(rows: number, cols: number): boolean[][] {
  return Array.from({ length: rows }, () => Array(cols).fill(false));
}

function carveShape(
  rows: number,
  cols: number,
  shape: ShapeType,
  minBlocked: number,
  maxBlocked: number,
  rng: () => number
): boolean[][] {
  const blocked = createEmptyGrid(rows, cols);

  if (shape === 'RECTANGLE') {
    if (maxBlocked > 0 && rng() < 0.45) {
      // Optional tiny corner notch
      const corner = randInt(0, 3, rng);
      const r = corner < 2 ? 0 : rows - 1;
      const c = corner % 2 === 0 ? 0 : cols - 1;
      blocked[r][c] = true;
    }
    return blocked;
  }

  if (shape === 'L_SHAPE') {
    const cutR = randInt(1, Math.max(1, Math.floor(rows / 2) - 1), rng);
    const cutC = randInt(1, Math.max(1, Math.floor(cols / 2) - 1), rng);
    const corner = randInt(0, 3, rng);
    for (let dr = 0; dr < cutR; dr++) {
      for (let dc = 0; dc < cutC; dc++) {
        const r = corner < 2 ? dr : rows - 1 - dr;
        const c = corner % 2 === 0 ? dc : cols - 1 - dc;
        if (dr * cutC + dc < maxBlocked) {
          blocked[r][c] = true;
        }
      }
    }
    return blocked;
  }

  if (shape === 'U_SHAPE') {
    const side = randInt(0, 3, rng); // 0=top,1=bottom,2=left,3=right
    const depth = randInt(1, Math.max(1, Math.floor(Math.min(rows, cols) / 2) - 1), rng);
    const width = randInt(1, 2, rng);
    if (side === 0 || side === 1) {
      const startC = Math.max(1, Math.floor((cols - width) / 2));
      for (let d = 0; d < depth; d++) {
        for (let w = 0; w < width; w++) {
          const r = side === 0 ? d : rows - 1 - d;
          const c = startC + w;
          if (c > 0 && c < cols - 1) blocked[r][c] = true;
        }
      }
    } else {
      const startR = Math.max(1, Math.floor((rows - width) / 2));
      for (let d = 0; d < depth; d++) {
        for (let w = 0; w < width; w++) {
          const r = startR + w;
          const c = side === 2 ? d : cols - 1 - d;
          if (r > 0 && r < rows - 1) blocked[r][c] = true;
        }
      }
    }
    return blocked;
  }

  if (shape === 'ZIGZAG') {
    const notchLen = randInt(1, Math.max(1, Math.floor(cols / 2) - 1), rng);
    const rTop = randInt(1, Math.max(1, Math.floor(rows / 2) - 1), rng);
    const rBot = Math.min(rows - 2, rTop + randInt(2, 3, rng));
    for (let c = 0; c < notchLen; c++) {
      blocked[rTop][c] = true;
    }
    for (let c = cols - notchLen; c < cols; c++) {
      blocked[rBot][c] = true;
    }
    return blocked;
  }

  if (shape === 'CORRIDOR_BRIDGE') {
    const midC = Math.floor(cols / 2);
    const gapR1 = randInt(0, Math.floor(rows / 2) - 1, rng);
    const gapR2 = randInt(Math.floor(rows / 2) + 1, rows - 1, rng);
    for (let r = 0; r < rows; r++) {
      if (r !== gapR1 && r !== gapR2 && rng() < 0.75) {
        blocked[r][midC] = true;
      }
    }
    return blocked;
  }

  if (shape === 'LATERAL_WING') {
    // Carve two opposite edge wings leaving side extensions
    const cut = randInt(1, 2, rng);
    for (let i = 0; i < cut; i++) {
      blocked[0][i] = true;
      blocked[rows - 1][cols - 1 - i] = true;
    }
    const extra = randInt(minBlocked, Math.max(minBlocked, Math.min(maxBlocked, 4)), rng);
    let placed = cut * 2;
    let tries = 0;
    while (placed < extra && tries < 25) {
      tries++;
      const r = randInt(1, rows - 2, rng);
      const c = randInt(1, cols - 2, rng);
      if (!blocked[r][c]) {
        blocked[r][c] = true;
        placed++;
      }
    }
    return blocked;
  }

  // ORGANIC_PILLARS: place balanced interior pillars and occasional edge notches
  const target = randInt(minBlocked, maxBlocked, rng);
  let count = 0;
  let tries = 0;
  while (count < target && tries < 40) {
    tries++;
    const r = randInt(0, rows - 1, rng);
    const c = randInt(0, cols - 1, rng);
    if (!blocked[r][c]) {
      blocked[r][c] = true;
      count++;
    }
  }
  return blocked;
}

interface GraphAnalysis {
  accessibleCount: number;
  deg1Indices: number[];
  evenCount: number;
  oddCount: number;
  feasible: boolean;
}

function analyzeGrid(rows: number, cols: number, blocked: boolean[][]): GraphAnalysis {
  const N = rows * cols;
  const isBlocked = new Uint8Array(N);
  let accessibleCount = 0;
  let evenCount = 0;
  let oddCount = 0;
  let firstOpen = -1;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      if (blocked[r][c]) {
        isBlocked[idx] = 1;
      } else {
        accessibleCount++;
        if ((r + c) % 2 === 0) evenCount++;
        else oddCount++;
        if (firstOpen === -1) firstOpen = idx;
      }
    }
  }

  if (accessibleCount < 8 || firstOpen === -1) {
    return { accessibleCount, deg1Indices: [], evenCount, oddCount, feasible: false };
  }

  if (Math.abs(evenCount - oddCount) > 1) {
    return { accessibleCount, deg1Indices: [], evenCount, oddCount, feasible: false };
  }

  // Connectivity BFS
  const seen = new Uint8Array(N);
  const queue = new Int32Array(N);
  let qh = 0;
  let qt = 0;
  queue[qt++] = firstOpen;
  seen[firstOpen] = 1;
  let reached = 0;
  const deg1Indices: number[] = [];

  while (qh < qt) {
    const curr = queue[qh++];
    reached++;
    const r = Math.floor(curr / cols);
    const c = curr % cols;
    let deg = 0;

    const neighbors: number[] = [];
    if (r > 0 && !isBlocked[curr - cols]) neighbors.push(curr - cols);
    if (r < rows - 1 && !isBlocked[curr + cols]) neighbors.push(curr + cols);
    if (c > 0 && !isBlocked[curr - 1]) neighbors.push(curr - 1);
    if (c < cols - 1 && !isBlocked[curr + 1]) neighbors.push(curr + 1);

    deg = neighbors.length;
    if (deg === 0) {
      return { accessibleCount, deg1Indices, evenCount, oddCount, feasible: false };
    }
    if (deg === 1) {
      deg1Indices.push(curr);
    }
    for (const nb of neighbors) {
      if (!seen[nb]) {
        seen[nb] = 1;
        queue[qt++] = nb;
      }
    }
  }

  if (reached !== accessibleCount || deg1Indices.length > 2) {
    return { accessibleCount, deg1Indices, evenCount, oddCount, feasible: false };
  }

  // Parity compatibility check for degree-1 forced endpoints
  if (deg1Indices.length === 2) {
    const p0 = (Math.floor(deg1Indices[0] / cols) + (deg1Indices[0] % cols)) % 2;
    const p1 = (Math.floor(deg1Indices[1] / cols) + (deg1Indices[1] % cols)) % 2;
    if (evenCount === oddCount && p0 === p1) {
      return { accessibleCount, deg1Indices, evenCount, oddCount, feasible: false };
    }
    if (evenCount > oddCount && (p0 !== 0 || p1 !== 0)) {
      return { accessibleCount, deg1Indices, evenCount, oddCount, feasible: false };
    }
    if (oddCount > evenCount && (p0 !== 1 || p1 !== 1)) {
      return { accessibleCount, deg1Indices, evenCount, oddCount, feasible: false };
    }
  } else if (deg1Indices.length === 1) {
    const p0 = (Math.floor(deg1Indices[0] / cols) + (deg1Indices[0] % cols)) % 2;
    if (evenCount > oddCount && p0 !== 0) {
      // Wait: if evenCount > oddCount, BOTH start and end must be even!
      // A single deg1 cell MUST be either start or end, so it must be even.
      return { accessibleCount, deg1Indices, evenCount, oddCount, feasible: false };
    }
    if (oddCount > evenCount && p0 !== 1) {
      return { accessibleCount, deg1Indices, evenCount, oddCount, feasible: false };
    }
  }

  return { accessibleCount, deg1Indices, evenCount, oddCount, feasible: true };
}

/**
 * Fast Warnsdorff + Connectivity-Pruned Hamiltonian Path Finder.
 */
function findHamiltonianPath(
  rows: number,
  cols: number,
  blocked: boolean[][],
  analysis: GraphAnalysis,
  rng: () => number,
  stepBudget = 14000
): Coord[] | null {
  const N = rows * cols;
  const totalOpen = analysis.accessibleCount;
  const adj: number[][] = Array.from({ length: N }, () => []);
  const openIndices: number[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (blocked[r][c]) continue;
      const idx = r * cols + c;
      openIndices.push(idx);
      if (r > 0 && !blocked[r - 1][c]) adj[idx].push(idx - cols);
      if (r < rows - 1 && !blocked[r + 1][c]) adj[idx].push(idx + cols);
      if (c > 0 && !blocked[r][c - 1]) adj[idx].push(idx - 1);
      if (c < cols - 1 && !blocked[r][c + 1]) adj[idx].push(idx + 1);
    }
  }

  // Determine valid start candidates
  let startCandidates: number[];
  if (analysis.deg1Indices.length > 0) {
    startCandidates = shuffle(analysis.deg1Indices, rng);
  } else if (analysis.evenCount > analysis.oddCount) {
    startCandidates = shuffle(
      openIndices.filter((idx) => (Math.floor(idx / cols) + (idx % cols)) % 2 === 0),
      rng
    );
  } else if (analysis.oddCount > analysis.evenCount) {
    startCandidates = shuffle(
      openIndices.filter((idx) => (Math.floor(idx / cols) + (idx % cols)) % 2 === 1),
      rng
    );
  } else {
    startCandidates = shuffle(openIndices, rng);
  }

  const visited = new Uint8Array(N);
  const path = new Int32Array(totalOpen);
  const bfsSeen = new Uint8Array(N);
  const bfsQueue = new Int32Array(N);
  const isAdjToCurr = new Uint8Array(N);
  let steps = 0;

  const isRemainingValid = (curr: number, depth: number): boolean => {
    const remaining = totalOpen - depth;
    if (remaining <= 1) return true;

    // Mark direct unvisited neighbors of curr
    const currNbs = adj[curr];
    let seed = -1;
    for (let i = 0; i < currNbs.length; i++) {
      const nb = currNbs[i];
      if (!visited[nb]) {
        isAdjToCurr[nb] = 1;
        if (seed === -1) seed = nb;
      }
    }
    if (seed === -1) {
      for (let i = 0; i < currNbs.length; i++) isAdjToCurr[currNbs[i]] = 0;
      return false;
    }

    // BFS across all unvisited cells & count dead-ends
    bfsSeen.fill(0);
    let qh = 0;
    let qt = 0;
    bfsQueue[qt++] = seed;
    bfsSeen[seed] = 1;
    let reached = 0;
    let isolatedEnds = 0;

    while (qh < qt) {
      const u = bfsQueue[qh++];
      reached++;
      const nbs = adj[u];
      let degU = 0;
      for (let i = 0; i < nbs.length; i++) {
        const v = nbs[i];
        if (!visited[v]) {
          degU++;
          if (!bfsSeen[v]) {
            bfsSeen[v] = 1;
            bfsQueue[qt++] = v;
          }
        }
      }
      if (degU === 0) {
        // Unvisited vertex with 0 unvisited neighbors when remaining >= 2 is impossible
        for (let i = 0; i < currNbs.length; i++) isAdjToCurr[currNbs[i]] = 0;
        return false;
      }
      if (degU === 1 && !isAdjToCurr[u]) {
        isolatedEnds++;
        if (isolatedEnds > 1) {
          for (let i = 0; i < currNbs.length; i++) isAdjToCurr[currNbs[i]] = 0;
          return false;
        }
      }
    }

    for (let i = 0; i < currNbs.length; i++) isAdjToCurr[currNbs[i]] = 0;
    return reached === remaining;
  };

  const dfs = (curr: number, depth: number): boolean => {
    if (++steps > stepBudget) return false;
    if (depth === totalOpen) return true;

    const nbs = adj[curr];
    const candidates: { nb: number; deg: number; tie: number }[] = [];

    for (let i = 0; i < nbs.length; i++) {
      const nb = nbs[i];
      if (visited[nb]) continue;
      let deg = 0;
      const nbAdj = adj[nb];
      for (let j = 0; j < nbAdj.length; j++) {
        if (!visited[nbAdj[j]]) deg++;
      }
      candidates.push({ nb, deg, tie: rng() });
    }

    if (candidates.length === 0) return false;

    // Warnsdorff sort: lowest unvisited degree first, random tie-breaker
    candidates.sort((a, b) => (a.deg !== b.deg ? a.deg - b.deg : a.tie - b.tie));

    for (let i = 0; i < candidates.length; i++) {
      const next = candidates[i].nb;
      visited[next] = 1;
      path[depth] = next;

      if (isRemainingValid(next, depth + 1)) {
        if (dfs(next, depth + 1)) return true;
      }

      visited[next] = 0;
      if (steps > stepBudget) return false;
    }

    return false;
  };

  for (let s = 0; s < Math.min(startCandidates.length, 4); s++) {
    const start = startCandidates[s];
    visited.fill(0);
    visited[start] = 1;
    path[0] = start;
    steps = 0;

    if (dfs(start, 1)) {
      const coords: Coord[] = [];
      for (let i = 0; i < totalOpen; i++) {
        const idx = path[i];
        coords.push({ r: Math.floor(idx / cols), c: idx % cols });
      }
      return coords;
    }
  }

  return null;
}

function evaluateSolutionMetrics(
  rows: number,
  cols: number,
  blocked: boolean[][],
  solution: Coord[],
  shapeType: ShapeType
): LevelMetrics {
  let turnCount = 0;
  for (let i = 2; i < solution.length; i++) {
    const dr1 = solution[i - 1].r - solution[i - 2].r;
    const dc1 = solution[i - 1].c - solution[i - 2].c;
    const dr2 = solution[i].r - solution[i - 1].r;
    const dc2 = solution[i].c - solution[i - 1].c;
    if (dr1 !== dr2 || dc1 !== dc2) turnCount++;
  }

  let narrowCorridors = 0;
  let totalDeg = 0;
  for (const cell of solution) {
    let deg = 0;
    if (cell.r > 0 && !blocked[cell.r - 1][cell.c]) deg++;
    if (cell.r < rows - 1 && !blocked[cell.r + 1][cell.c]) deg++;
    if (cell.c > 0 && !blocked[cell.r][cell.c - 1]) deg++;
    if (cell.c < cols - 1 && !blocked[cell.r][cell.c + 1]) deg++;
    totalDeg += deg;
    if (deg <= 2) narrowCorridors++;
  }

  const accessibleCount = solution.length;
  const blockedCount = rows * cols - accessibleCount;
  const branchFactor = Number((totalDeg / accessibleCount).toFixed(2));
  const complexityScore = Math.round(
    accessibleCount * 1.2 + turnCount * 1.5 + narrowCorridors * 1.1 + blockedCount * 0.8
  );

  return {
    accessibleCount,
    blockedCount,
    turnCount,
    narrowCorridors,
    branchFactor,
    shapeType,
    complexityScore,
  };
}

function placeNumberedCheckpoints(
  solution: Coord[],
  difficulty: Difficulty,
  minCheckpoints: number,
  maxCheckpoints: number,
  rng: () => number
): NumberedPoint[] {
  const len = solution.length;
  const targetCount = Math.min(
    len - 1,
    randInt(minCheckpoints, maxCheckpoints, rng)
  );

  if (targetCount <= 2) {
    return [
      { num: 1, r: solution[0].r, c: solution[0].c },
      { num: 2, r: solution[len - 1].r, c: solution[len - 1].c },
    ];
  }

  // Score interior indices so Hard/Very Hard place checkpoints at turns & strategic bends
  const interiorCount = targetCount - 2;
  const chosenIndices = new Set<number>([0, len - 1]);

  if (difficulty === 'FACILE') {
    // Evenly spaced checkpoints for intuitive learning
    for (let i = 1; i <= interiorCount; i++) {
      const ideal = Math.round((i / (interiorCount + 1)) * (len - 1));
      const jitter = randInt(-1, 1, rng);
      const idx = Math.max(1, Math.min(len - 2, ideal + jitter));
      if (!chosenIndices.has(idx)) {
        chosenIndices.add(idx);
      }
    }
  } else {
    // Prefer turn cells with varied segment lengths to prevent trivial straight-line guessing
    const turnIndices: number[] = [];
    for (let i = 2; i < len - 1; i++) {
      const dr1 = solution[i - 1].r - solution[i - 2].r;
      const dc1 = solution[i - 1].c - solution[i - 2].c;
      const dr2 = solution[i].r - solution[i - 1].r;
      const dc2 = solution[i].c - solution[i - 1].c;
      if (dr1 !== dr2 || dc1 !== dc2) {
        turnIndices.push(i);
      }
    }

    // Divide path into buckets so checkpoints still cover the board well
    const bucketSize = (len - 2) / interiorCount;
    for (let i = 0; i < interiorCount; i++) {
      const start = Math.max(1, Math.floor(1 + i * bucketSize));
      const end = Math.min(len - 2, Math.floor(1 + (i + 1) * bucketSize));
      const bucketTurns = turnIndices.filter(
        (idx) => idx >= start && idx <= end && !chosenIndices.has(idx)
      );
      if (bucketTurns.length > 0 && rng() < 0.78) {
        chosenIndices.add(pickRandom(bucketTurns, rng));
      } else {
        for (let t = 0; t < 6; t++) {
          const cand = randInt(start, Math.max(start, end), rng);
          if (!chosenIndices.has(cand)) {
            chosenIndices.add(cand);
            break;
          }
        }
      }
    }
  }

  // Ensure exact count if collisions reduced set size
  let safety = 1;
  while (chosenIndices.size < targetCount && safety < len - 1) {
    if (!chosenIndices.has(safety)) chosenIndices.add(safety);
    safety += 2;
  }

  const sorted = Array.from(chosenIndices).sort((a, b) => a - b);
  return sorted.map((solIdx, i) => ({
    num: i + 1,
    r: solution[solIdx].r,
    c: solution[solIdx].c,
  }));
}

function buildSignature(
  rows: number,
  cols: number,
  blocked: boolean[][],
  points: NumberedPoint[]
): string {
  const blockedStr = blocked
    .map((row) => row.map((b) => (b ? '1' : '0')).join(''))
    .join('');
  const ptsStr = points.map((p) => `${p.num}:${p.r},${p.c}`).join(';');
  return `${rows}x${cols}|${blockedStr}|${ptsStr}`;
}

export interface GenerateLevelOptions {
  difficulty: Difficulty;
  recentSignatures?: string[];
  excludePaletteId?: string;
  paletteSeed?: number;
  rng?: () => number;
  maxAttempts?: number;
}

/**
 * Generates and strictly validates a new playable Connect Path level.
 * Never returns an unverified level; falls back to a validated template if search exhausts attempts.
 */
export function generateLevel(options: GenerateLevelOptions): LevelData {
  const {
    difficulty,
    recentSignatures = [],
    excludePaletteId,
    paletteSeed,
    rng = Math.random,
    maxAttempts = 32,
  } = options;

  const spec = DIFFICULTY_SPECS[difficulty];
  const recentSet = new Set(recentSignatures);
  const candidates: LevelData[] = [];

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const [rows, cols] = pickRandom(spec.dims, rng);
    const shapeType = pickRandom(spec.shapes, rng);
    const blocked = carveShape(
      rows,
      cols,
      shapeType,
      spec.minBlocked,
      spec.maxBlocked,
      rng
    );

    const analysis = analyzeGrid(rows, cols, blocked);
    if (!analysis.feasible) continue;

    const solution = findHamiltonianPath(rows, cols, blocked, analysis, rng);
    if (!solution) continue;

    const metrics = evaluateSolutionMetrics(rows, cols, blocked, solution, shapeType);

    // Reject overly trivial straight-line paths on Hard / Very Hard
    if (
      (difficulty === 'DIFFICILE' || difficulty === 'TRES_DIFFICILE') &&
      metrics.turnCount / metrics.accessibleCount < 0.32 &&
      attempt < maxAttempts - 4
    ) {
      continue;
    }

    const numberedPoints = placeNumberedCheckpoints(
      solution,
      difficulty,
      spec.minCheckpoints,
      spec.maxCheckpoints,
      rng
    );
    const signature = buildSignature(rows, cols, blocked, numberedPoints);

    if (recentSet.has(signature)) continue;

    const level: LevelData = {
      id: `lvl-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      signature,
      rows,
      cols,
      blockedCells: blocked,
      numberedPoints,
      solution,
      difficulty,
      palette: pickLevelPalette(paletteSeed, excludePaletteId),
      metrics,
    };

    const validation = validateLevel(level);
    if (!validation.valid) {
      continue;
    }

    candidates.push(level);
    if (candidates.length >= spec.candidatePoolSize) {
      break;
    }
  }

  if (candidates.length > 0) {
    // For FACILE pick smoothest; for DIFFICILE/TRES_DIFFICILE pick highest complexityScore
    candidates.sort((a, b) =>
      difficulty === 'FACILE'
        ? a.metrics.complexityScore - b.metrics.complexityScore
        : b.metrics.complexityScore - a.metrics.complexityScore
    );
    return candidates[0];
  }

  return getVerifiedFallbackLevel(difficulty, paletteSeed, excludePaletteId);
}
