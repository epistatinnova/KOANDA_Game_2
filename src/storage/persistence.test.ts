import assert from 'node:assert/strict';
import test from 'node:test';
import { generateLevel } from '../engine/generator';
import {
  createInitialSaveState,
  recordCompletedLevel,
} from './persistence';

test('campaign progression unlocks stage w1-s2 after completing w1-s1 objectives', () => {
  let state = createInitialSaveState();
  assert.deepEqual(state.campaign.unlockedStageIds, ['w1-s1']);
  assert.deepEqual(state.campaign.completedStageIds, []);

  // Complete 3 levels in w1-s1 with at least 1 no-hint win
  for (let i = 0; i < 3; i++) {
    const level = generateLevel({ difficulty: 'FACILE' });
    const res = recordCompletedLevel(state, {
      level,
      elapsedSeconds: 18 + i,
      score: 140,
      hintsUsed: i === 0 ? 0 : 1,
      errorsCount: 0,
      mode: 'CAMPAIGN',
      campaignStageId: 'w1-s1',
    });
    state = res.nextState;

    if (i < 2) {
      assert.equal(res.newlyCompletedStageId, null);
    } else {
      assert.equal(res.newlyCompletedStageId, 'w1-s1');
      assert.equal(res.newlyUnlockedStageId, 'w1-s2');
    }
  }

  assert.ok(state.campaign.completedStageIds.includes('w1-s1'));
  assert.ok(state.campaign.unlockedStageIds.includes('w1-s2'));
  assert.ok(state.unlockedAchievements.includes('first_win'));
  assert.ok(state.unlockedAchievements.includes('no_hint_win'));
  assert.ok(state.unlockedAchievements.includes('win_streak_3'));
});
