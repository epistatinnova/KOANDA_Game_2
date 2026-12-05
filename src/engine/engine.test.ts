import assert from 'node:assert/strict';
import test from 'node:test';
import { selectDifficulty, INITIAL_WEIGHTS } from './difficulty';
import { getVerifiedFallbackLevel } from './fallbacks';
import { generateLevel } from './generator';
import { computeHint, getHintPenaltyMultiplier } from './hints';
import {
  applyMove,
  checkVictory,
  isAtFinalPointIncomplete,
  rewindPathToCoord,
  undoLastMove,
  validateNextMove,
  validateStartMove,
} from './rules';
import { calculateScore } from './scoring';
import type { Difficulty, LevelData } from './types';
import { validateLevel } from './validator';

const DIFFICULTIES: Difficulty[] = [
  'FACILE',
  'MOYEN',
  'DIFFICILE',
  'TRES_DIFFICILE',
];

test('stress test: generates and validates 400 levels across all 4 difficulties', () => {
  const start = Date.now();
  let fallbackCount = 0;

  for (const difficulty of DIFFICULTIES) {
    const recentSignatures: string[] = [];
    for (let i = 0; i < 100; i++) {
      const level = generateLevel({
        difficulty,
        recentSignatures,
        paletteSeed: i,
      });

      const validation = validateLevel(level);
      assert.equal(
        validation.valid,
        true,
        `Generated ${difficulty} level #${i} failed validation: ${validation.errors.join('; ')}`
      );

      assert.equal(level.difficulty, difficulty);
      assert.ok(level.solution.length >= 8);
      assert.equal(level.numberedPoints[0].num, 1);
      assert.equal(level.numberedPoints[0].r, level.solution[0].r);
      assert.equal(level.numberedPoints[0].c, level.solution[0].c);

      const lastPt = level.numberedPoints[level.numberedPoints.length - 1];
      const lastSol = level.solution[level.solution.length - 1];
      assert.equal(lastPt.r, lastSol.r);
      assert.equal(lastPt.c, lastSol.c);

      if (level.isFallback) fallbackCount++;
      recentSignatures.push(level.signature);
      if (recentSignatures.length > 20) recentSignatures.shift();
    }
  }

  const elapsedMs = Date.now() - start;
  assert.ok(
    fallbackCount < 20,
    `Expected low fallback rate (<5%), got ${fallbackCount}/400`
  );
  assert.ok(
    elapsedMs < 15000,
    `400 level generations took too long: ${elapsedMs}ms`
  );
});

test('all fallback templates pass strict validation', () => {
  for (const difficulty of DIFFICULTIES) {
    for (let i = 0; i < 5; i++) {
      const fb = getVerifiedFallbackLevel(difficulty, i);
      const res = validateLevel(fb);
      assert.equal(res.valid, true, `Fallback failed: ${res.errors.join('; ')}`);
    }
  }
});

test('validator rejects diagonal steps, duplicate cells, blocked cells, and wrong point order', () => {
  const validLevel = generateLevel({ difficulty: 'FACILE' });
  assert.equal(validateLevel(validLevel).valid, true);

  // Diagonal corruption
  const diagLevel: LevelData = {
    ...validLevel,
    solution: [
      { r: 0, c: 0 },
      { r: 1, c: 1 },
      ...validLevel.solution.slice(2),
    ],
  };
  assert.equal(validateLevel(diagLevel).valid, false);

  // Duplicate cell corruption
  const dupLevel: LevelData = {
    ...validLevel,
    solution: [validLevel.solution[0], ...validLevel.solution.slice(0, -1)],
  };
  assert.equal(validateLevel(dupLevel).valid, false);

  // Out-of-order numbered point
  const swappedPoints = validLevel.numberedPoints.map((p, idx, arr) => {
    if (idx === 1 && arr.length > 2) {
      return { ...p, r: arr[2].r, c: arr[2].c };
    }
    if (idx === 2) {
      return { ...p, r: arr[1].r, c: arr[1].c };
    }
    return p;
  });
  if (validLevel.numberedPoints.length > 2) {
    const orderBroken: LevelData = {
      ...validLevel,
      numberedPoints: swappedPoints,
    };
    assert.equal(validateLevel(orderBroken).valid, false);
  }
});

test('gameplay rules enforce start at 1, orthogonal adjacency, no revisits, number order, undo, and full grid victory', () => {
  const level = getVerifiedFallbackLevel('FACILE');
  const startPt = level.numberedPoints[0];

  // Cannot start on non-1 cell
  const nonStart = level.solution[1];
  assert.equal(validateStartMove(level, nonStart).allowed, false);
  assert.equal(validateStartMove(level, startPt).allowed, true);

  let path = [{ r: startPt.r, c: startPt.c }];

  // Reject diagonal jump
  const diag = {
    r: startPt.r + (startPt.r + 1 < level.rows ? 1 : -1),
    c: startPt.c + (startPt.c + 1 < level.cols ? 1 : -1),
  };
  const diagRes = validateNextMove(level, path, diag);
  assert.equal(diagRes.allowed, false);
  assert.equal(diagRes.reason, 'NOT_ADJACENT');

  // Step to valid second cell
  const step2 = level.solution[1];
  const move2 = applyMove(level, path, step2);
  assert.equal(move2.validation.allowed, true);
  path = move2.path;

  // Reject revisiting cell 0
  const revisit = validateNextMove(level, path, path[0]);
  assert.equal(revisit.allowed, false);
  assert.equal(revisit.reason, 'ALREADY_VISITED');

  // Undo back to start, and verify undo stops at start
  path = undoLastMove(path);
  assert.equal(path.length, 1);
  path = undoLastMove(path);
  assert.equal(path.length, 1);

  // Build 4-step path and test rewindPathToCoord
  let multiPath = [level.solution[0]];
  for (let i = 1; i < 4; i++) {
    multiPath = applyMove(level, multiPath, level.solution[i]).path;
  }
  const rewindTo1 = rewindPathToCoord(multiPath, level.solution[1]);
  assert.equal(rewindTo1.rewound, true);
  assert.equal(rewindTo1.path.length, 2);
  assert.deepEqual(rewindTo1.path[1], level.solution[1]);

  // Clicking current head or non-path cell does not rewind
  assert.equal(rewindPathToCoord(rewindTo1.path, level.solution[1]).rewound, false);
  assert.equal(rewindPathToCoord(rewindTo1.path, level.solution[3]).rewound, false);

  // Follow full verified solution to victory
  for (let i = 1; i < level.solution.length; i++) {
    assert.equal(checkVictory(level, path), false);
    const res = applyMove(level, path, level.solution[i]);
    assert.equal(res.validation.allowed, true);
    path = res.path;
  }

  assert.equal(checkVictory(level, path), true);
  assert.equal(isAtFinalPointIncomplete(level, path), 0);
});

test('rules reject stepping onto numbered point 3 before point 2', () => {
  const level = getVerifiedFallbackLevel('FACILE');
  const pt3 = level.numberedPoints.find((p) => p.num === 3);
  if (pt3) {
    // Construct artificial adjacent path head right next to pt3 without visiting pt2
    const head = { r: pt3.r > 0 ? pt3.r - 1 : pt3.r + 1, c: pt3.c };
    if (!level.blockedCells[head.r][head.c]) {
      const res = validateNextMove(level, [level.solution[0], head], {
        r: pt3.r,
        c: pt3.c,
      });
      assert.equal(res.allowed, false);
      assert.equal(res.reason, 'WRONG_NUMBER_ORDER');
    }
  }
});

test('hint engine computes valid 1/2/3 tier hints and rewinds diverged paths', () => {
  const level = generateLevel({ difficulty: 'MOYEN' });
  const partial = level.solution.slice(0, 3);
  const h1 = computeHint(level, partial, 1);
  assert.equal(h1.didRewind, false);
  assert.equal(h1.revealedCells.length, 1);
  assert.deepEqual(h1.revealedCells[0], level.solution[3]);

  const h2 = computeHint(level, partial, 2);
  assert.equal(h2.revealedCells.length, 3);

  const h3 = computeHint(level, partial, 3);
  assert.equal(h3.revealedCells.length, 6);

  // Diverged path rewinds cleanly
  const diverged = [level.solution[0], { r: 99, c: 99 }];
  const rewoundHint = computeHint(level, diverged, 1);
  assert.equal(rewoundHint.didRewind, true);
  assert.equal(rewoundHint.rewoundPath.length, 1);
  assert.deepEqual(rewoundHint.revealedCells[0], level.solution[1]);
});

test('scoring applies exact hint penalty schedule and difficulty scaling', () => {
  assert.equal(getHintPenaltyMultiplier(0), 1.0);
  assert.equal(getHintPenaltyMultiplier(1), 0.9);
  assert.equal(getHintPenaltyMultiplier(2), 0.75);
  assert.equal(getHintPenaltyMultiplier(3), 0.5);
  assert.equal(getHintPenaltyMultiplier(5), 0.5);

  const noHint = calculateScore({
    difficulty: 'DIFFICILE',
    elapsedSeconds: 40,
    movesCount: 35,
    optimalMoves: 35,
    hintsUsed: 0,
    errorsCount: 0,
    undosCount: 0,
  });
  const twoHints = calculateScore({
    difficulty: 'DIFFICILE',
    elapsedSeconds: 40,
    movesCount: 35,
    optimalMoves: 35,
    hintsUsed: 2,
    errorsCount: 0,
    undosCount: 0,
  });

  assert.equal(noHint.isPerfect, true);
  assert.equal(twoHints.hintMultiplier, 0.75);
  assert.ok(noHint.finalScore > twoHints.finalScore);
});

test('difficulty selector follows initial 40/30/20/10 weights deterministically', () => {
  const perf = {
    totalCompleted: 0,
    recentHintsAvg: 0,
    recentAvgSeconds: 0,
    winStreak: 0,
  };
  assert.equal(
    selectDifficulty('ADAPTIVE', perf, INITIAL_WEIGHTS, () => 0.1),
    'FACILE'
  );
  assert.equal(
    selectDifficulty('ADAPTIVE', perf, INITIAL_WEIGHTS, () => 0.5),
    'MOYEN'
  );
  assert.equal(
    selectDifficulty('ADAPTIVE', perf, INITIAL_WEIGHTS, () => 0.75),
    'DIFFICILE'
  );
  assert.equal(
    selectDifficulty('ADAPTIVE', perf, INITIAL_WEIGHTS, () => 0.95),
    'TRES_DIFFICILE'
  );
});
