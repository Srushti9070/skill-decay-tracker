import assert from 'node:assert/strict';
import test from 'node:test';
import { computeSkillMetrics } from './decay.js';
import { checkAnswer, normalizeOutput, scoreQuestion } from './scoring.js';

test('computeSkillMetrics returns seed state when unpracticed', () => {
  const m = computeSkillMetrics({ skill: 'loops', attempts: [] });
  assert.equal(m.practiced, false);
  assert.equal(m.healthScore, 0);
  assert.equal(m.decayScore, 100);
  assert.equal(m.status, 'seed');
  assert.equal(m.needsPractice, true);
  assert.equal(m.forecast.isEstimate, true);
});

test('computeSkillMetrics decays health over simulated past dates', () => {
  const now = new Date('2027-01-15T12:00:00Z');
  const todayMetrics = computeSkillMetrics({
    skill: 'arrays',
    now,
    attempts: [
      { score: 90, confidencePercent: 80, confidenceGap: 10, practicedAt: now },
    ],
  });
  const tenDaysAgo = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000);
  const oldMetrics = computeSkillMetrics({
    skill: 'arrays',
    now,
    attempts: [
      {
        score: 90,
        confidencePercent: 80,
        confidenceGap: 10,
        practicedAt: tenDaysAgo,
      },
    ],
  });
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const veryOldMetrics = computeSkillMetrics({
    skill: 'arrays',
    now,
    attempts: [
      {
        score: 90,
        confidencePercent: 80,
        confidenceGap: 10,
        practicedAt: thirtyDaysAgo,
      },
    ],
  });

  assert.equal(todayMetrics.healthScore, 90);
  assert.equal(todayMetrics.decayScore, 10);
  assert.ok(oldMetrics.healthScore < todayMetrics.healthScore);
  assert.ok(veryOldMetrics.healthScore < oldMetrics.healthScore);
  assert.equal(oldMetrics.needsPractice, true);
  assert.equal(veryOldMetrics.status, 'faded');
});

test('normalizeOutput and checkAnswer compare predict_output safely', () => {
  assert.equal(normalizeOutput('  3 3 3 \r\n'), '3 3 3');
  const q = {
    type: 'predict_output',
    expectedOutput: '[1,2,[3,4]]',
    acceptedOutputs: ['[1, 2, [3, 4]]'],
  };
  assert.equal(checkAnswer(q, '[1, 2, [3, 4]]').isCorrect, true);
  assert.equal(checkAnswer(q, '[1,2,3,4]').isCorrect, false);
});

test('scoreQuestion weighs correctness and remaining time', () => {
  assert.equal(
    scoreQuestion({ isCorrect: false, timedOut: false, timeSpentSec: 5, timeLimitSec: 60 }),
    0
  );
  assert.equal(
    scoreQuestion({ isCorrect: true, timedOut: true, timeSpentSec: 60, timeLimitSec: 60 }),
    0
  );
  assert.equal(
    scoreQuestion({ isCorrect: true, timedOut: false, timeSpentSec: 0, timeLimitSec: 60 }),
    100
  );
  assert.equal(
    scoreQuestion({ isCorrect: true, timedOut: false, timeSpentSec: 60, timeLimitSec: 60 }),
    70
  );
  assert.equal(
    scoreQuestion({ isCorrect: true, timedOut: false, timeSpentSec: 30, timeLimitSec: 60 }),
    85
  );
});
