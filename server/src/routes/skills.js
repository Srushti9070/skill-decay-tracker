import express from 'express';
import { SKILL_CATEGORIES, SKILL_IDS, SKILL_META } from '../constants.js';
import { requireAuth } from '../middleware/auth.js';
import { PracticeAttempt } from '../models/PracticeAttempt.js';
import { computeSkillMetrics } from '../utils/decay.js';

const router = express.Router();

router.get('/catalog', (_req, res) => {
  res.json({
    categories: SKILL_CATEGORIES,
    skills: SKILL_IDS.map((id) => SKILL_META[id]),
  });
});

router.get('/overview', requireAuth, async (req, res) => {
  const userId = req.user._id;
  const selectedSkills =
    req.user.selectedSkills.length > 0 ? req.user.selectedSkills : [];
  const neglectDaysThreshold =
    req.user.reminderPreferences?.neglectDaysThreshold ?? 5;

  const attempts = await PracticeAttempt.find({ userId })
    .sort({ practicedAt: -1 })
    .lean();

  const bySkill = new Map(SKILL_IDS.map((s) => [s, []]));
  for (const attempt of attempts) {
    if (bySkill.has(attempt.skill)) {
      bySkill.get(attempt.skill).push(attempt);
    }
  }

  const now = new Date();
  const skills = SKILL_IDS.map((skill) => {
    const metrics = computeSkillMetrics({
      skill,
      attempts: bySkill.get(skill),
      now,
      neglectDaysThreshold,
    });
    return {
      ...metrics,
      selected: selectedSkills.includes(skill),
    };
  });

  const activeSkills = skills.filter((s) => s.selected);
  const practicedActive = activeSkills.filter((s) => s.practiced);
  const overallHealth =
    activeSkills.length > 0
      ? Math.round(
          activeSkills.reduce((sum, s) => sum + s.healthScore, 0) /
            activeSkills.length
        )
      : 0;
  const needingAttentionCount = activeSkills.filter((s) => s.needsPractice).length;

  const totalAttempts = attempts.length;
  const lastPracticeDate = attempts[0]?.practicedAt ?? null;

  res.json({
    overallHealth,
    overallDecay: activeSkills.length > 0 ? 100 - overallHealth : 0,
    selectedCount: activeSkills.length,
    practicedCount: practicedActive.length,
    needingAttentionCount,
    totalAttempts,
    lastPracticeDate,
    neglectDaysThreshold,
    skills,
  });
});

router.get('/:skill/detail', requireAuth, async (req, res) => {
  const { skill } = req.params;
  if (!SKILL_IDS.includes(skill)) {
    return res.status(400).json({ error: 'Unknown skill identifier.' });
  }

  const userId = req.user._id;
  const neglectDaysThreshold =
    req.user.reminderPreferences?.neglectDaysThreshold ?? 5;

  const attempts = await PracticeAttempt.find({ userId, skill })
    .sort({ practicedAt: 1 })
    .lean();

  const metrics = computeSkillMetrics({
    skill,
    attempts,
    now: new Date(),
    neglectDaysThreshold,
  });

  const history = attempts.map((a, index) => ({
    id: a._id.toString(),
    sessionId: a.sessionId.toString(),
    attemptNumber: index + 1,
    score: a.score,
    accuracy: a.accuracy,
    confidenceRating: a.confidenceRating,
    confidencePercent: a.confidencePercent,
    confidenceGap: a.confidenceGap,
    avgTimeSec: a.avgTimeSec,
    correctCount: a.correctCount,
    questionsCount: a.questionsCount,
    practicedAt: a.practicedAt,
  }));

  res.json({
    ...metrics,
    selected: req.user.selectedSkills.includes(skill),
    history,
  });
});

export default router;
