import express from 'express';
import { z } from 'zod';
import { SKILL_IDS } from '../constants.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { PracticeAttempt } from '../models/PracticeAttempt.js';
import { computeSkillMetrics } from '../utils/decay.js';

const router = express.Router();

const snoozeSchema = z.object({
  days: z.number().int().min(1).max(14).default(2),
});

router.get('/', requireAuth, async (req, res) => {
  if (!req.user.reminderPreferences?.enabled) {
    return res.json({ reminders: [], enabled: false });
  }

  const userId = req.user._id;
  const selectedSkills = req.user.selectedSkills || [];
  const neglectDaysThreshold =
    req.user.reminderPreferences?.neglectDaysThreshold ?? 5;

  const attempts = await PracticeAttempt.find({
    userId,
    skill: { $in: selectedSkills },
  })
    .sort({ practicedAt: -1 })
    .lean();

  const bySkill = new Map(selectedSkills.map((s) => [s, []]));
  for (const a of attempts) {
    if (bySkill.has(a.skill)) bySkill.get(a.skill).push(a);
  }

  const stateMap = new Map(
    (req.user.reminderStates || []).map((st) => [st.skill, st])
  );
  const now = new Date();
  const reminders = [];

  for (const skill of selectedSkills) {
    const metrics = computeSkillMetrics({
      skill,
      attempts: bySkill.get(skill) || [],
      now,
      neglectDaysThreshold,
    });

    if (!metrics.needsPractice) continue;

    const state = stateMap.get(skill);
    if (state?.snoozedUntil && new Date(state.snoozedUntil) > now) {
      continue;
    }
    // Dismissal expires after 24 hours so neglected skills gently resurface
    if (
      state?.dismissedAt &&
      now.getTime() - new Date(state.dismissedAt).getTime() < 24 * 60 * 60 * 1000
    ) {
      continue;
    }

    const severity =
      !metrics.practiced || metrics.healthScore < 25
        ? 'urgent'
        : metrics.healthScore < 50
          ? 'warning'
          : 'gentle';

    reminders.push({
      id: `rem-${skill}`,
      skill,
      skillName: metrics.meta.name,
      plantName: metrics.meta.plantName,
      healthScore: metrics.healthScore,
      decayScore: metrics.decayScore,
      daysSinceLastPractice: metrics.daysSinceLastPractice,
      severity,
      message: metrics.neglectReason,
    });
  }

  const rank = { urgent: 0, warning: 1, gentle: 2 };
  reminders.sort((a, b) => rank[a.severity] - rank[b.severity]);

  res.json({
    enabled: true,
    neglectDaysThreshold,
    reminders,
  });
});

router.post('/:skill/dismiss', requireAuth, async (req, res) => {
  const { skill } = req.params;
  if (!SKILL_IDS.includes(skill)) {
    return res.status(400).json({ error: 'Unknown skill identifier.' });
  }

  const states = (req.user.reminderStates || []).filter((s) => s.skill !== skill);
  states.push({ skill, dismissedAt: new Date(), snoozedUntil: null });
  req.user.reminderStates = states;
  await req.user.save();

  res.json({ ok: true, skill });
});

router.post('/:skill/snooze', requireAuth, validateBody(snoozeSchema), async (req, res) => {
  const { skill } = req.params;
  if (!SKILL_IDS.includes(skill)) {
    return res.status(400).json({ error: 'Unknown skill identifier.' });
  }

  const snoozedUntil = new Date(
    Date.now() + req.validatedBody.days * 24 * 60 * 60 * 1000
  );
  const states = (req.user.reminderStates || []).filter((s) => s.skill !== skill);
  states.push({ skill, dismissedAt: null, snoozedUntil });
  req.user.reminderStates = states;
  await req.user.save();

  res.json({ ok: true, skill, snoozedUntil });
});

export default router;
