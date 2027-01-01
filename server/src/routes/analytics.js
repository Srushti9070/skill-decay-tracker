import express from 'express';
import { DECAY_CONFIG, SKILL_IDS, SKILL_META } from '../constants.js';
import { requireAuth } from '../middleware/auth.js';
import { PracticeAttempt } from '../models/PracticeAttempt.js';
import { computeSkillMetrics } from '../utils/decay.js';

const router = express.Router();

router.get('/confidence-vs-reality', requireAuth, async (req, res) => {
  const userId = req.user._id;
  const attempts = await PracticeAttempt.find({ userId })
    .sort({ practicedAt: 1 })
    .lean();

  const points = attempts.map((a, idx) => ({
    id: a._id.toString(),
    index: idx + 1,
    skill: a.skill,
    skillName: SKILL_META[a.skill]?.name || a.skill,
    confidenceRating: a.confidenceRating,
    confidencePercent: a.confidencePercent,
    actualScore: a.score,
    gap: a.confidenceGap,
    practicedAt: a.practicedAt,
  }));

  const bySkill = SKILL_IDS.map((skill) => {
    const skillAttempts = attempts.filter((a) => a.skill === skill);
    if (skillAttempts.length === 0) {
      return {
        skill,
        skillName: SKILL_META[skill].name,
        attempts: 0,
        avgConfidence: null,
        avgScore: null,
        avgGap: null,
      };
    }
    const avgConfidence = Math.round(
      skillAttempts.reduce((sum, a) => sum + a.confidencePercent, 0) /
        skillAttempts.length
    );
    const avgScore = Math.round(
      skillAttempts.reduce((sum, a) => sum + a.score, 0) / skillAttempts.length
    );
    return {
      skill,
      skillName: SKILL_META[skill].name,
      attempts: skillAttempts.length,
      avgConfidence,
      avgScore,
      avgGap: avgScore - avgConfidence,
    };
  });

  const avgConfidence =
    points.length > 0
      ? Math.round(
          points.reduce((sum, p) => sum + p.confidencePercent, 0) / points.length
        )
      : null;
  const avgScore =
    points.length > 0
      ? Math.round(
          points.reduce((sum, p) => sum + p.actualScore, 0) / points.length
        )
      : null;

  res.json({
    summary: {
      totalSessions: points.length,
      avgConfidence,
      avgScore,
      calibrationGap:
        avgConfidence !== null && avgScore !== null
          ? avgScore - avgConfidence
          : null,
    },
    points,
    bySkill,
  });
});

router.get('/forecast', requireAuth, async (req, res) => {
  const userId = req.user._id;
  const selectedSkills =
    req.user.selectedSkills.length > 0 ? req.user.selectedSkills : SKILL_IDS;
  const neglectDaysThreshold =
    req.user.reminderPreferences?.neglectDaysThreshold ?? 5;

  const attempts = await PracticeAttempt.find({ userId })
    .sort({ practicedAt: -1 })
    .lean();

  const bySkill = new Map(SKILL_IDS.map((s) => [s, []]));
  for (const a of attempts) {
    if (bySkill.has(a.skill)) bySkill.get(a.skill).push(a);
  }

  const now = new Date();
  const skillForecasts = selectedSkills.map((skill) => {
    const metrics = computeSkillMetrics({
      skill,
      attempts: bySkill.get(skill),
      now,
      neglectDaysThreshold,
    });
    return {
      skill,
      skillName: metrics.meta.name,
      plantName: metrics.meta.plantName,
      accent: metrics.meta.accent,
      accentDark: metrics.meta.accentDark,
      practiced: metrics.practiced,
      healthScore: metrics.healthScore,
      stabilityDays: metrics.stabilityDays,
      daysUntilThreshold: metrics.forecast.daysUntilThreshold,
      estimatedFadeDate: metrics.forecast.estimatedFadeDate,
      message: metrics.forecast.message,
      points: metrics.forecast.points,
    };
  });

  // Merge into a Recharts-friendly timeline array
  const timeline = DECAY_CONFIG.forecastDays.map((day, idx) => {
    const row = {
      day,
      label: day === 0 ? 'Today' : `+${day}d`,
    };
    for (const sf of skillForecasts) {
      row[sf.skill] = sf.points[idx]?.healthScore ?? 0;
    }
    return row;
  });

  res.json({
    isEstimate: true,
    disclaimer:
      'Forgetting Forecast values are simplified exponential estimates based on your personal best, latest score, practice count, and days since last practice.',
    threshold: DECAY_CONFIG.practiceThreshold,
    skills: skillForecasts,
    timeline,
  });
});

export default router;
