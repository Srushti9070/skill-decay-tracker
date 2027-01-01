import { DECAY_CONFIG, SKILL_META } from '../constants.js';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Pure, transparent skill decay & forgetting forecast model.
 *
 * Formulas:
 * - masteryBase = 0.55 * personalBest + 0.45 * latestScore
 * - stabilityDays = 4 + min(practiceCount, 12) * 0.9 + (personalBest / 100) * 6
 * - retentionFactor = exp(-daysSinceLastPractice / stabilityDays)
 * - healthScore = round(clamp(masteryBase * retentionFactor, 0, 100))
 * - decayScore = 100 - healthScore (higher means more faded)
 *
 * Forgetting forecast (ESTIMATE):
 * - predictedHealth(daysFromNow) = round(clamp(masteryBase * exp(-(daysSince + daysFromNow) / stabilityDays), 0, 100))
 * - daysUntilThreshold = -stabilityDays * ln(threshold / masteryBase) - daysSinceLastPractice
 */
export function computeSkillMetrics({
  skill,
  attempts = [],
  now = new Date(),
  neglectDaysThreshold = DECAY_CONFIG.defaultNeglectDays,
}) {
  const meta = SKILL_META[skill];
  const sorted = [...attempts].sort(
    (a, b) => new Date(b.practicedAt).getTime() - new Date(a.practicedAt).getTime()
  );

  if (sorted.length === 0) {
    return {
      skill,
      meta,
      practiced: false,
      practiceCount: 0,
      personalBest: 0,
      latestScore: 0,
      averageScore: 0,
      latestConfidencePercent: null,
      averageConfidenceGap: null,
      lastPracticedAt: null,
      daysSinceLastPractice: null,
      masteryBase: 0,
      stabilityDays: 0,
      retentionFactor: 0,
      healthScore: 0,
      decayScore: 100,
      status: 'seed',
      statusLabel: 'Unplanted',
      needsPractice: true,
      neglectReason: 'Not practiced yet — plant your first challenge to grow this skill.',
      forecast: {
        isEstimate: true,
        threshold: DECAY_CONFIG.practiceThreshold,
        daysUntilThreshold: 0,
        estimatedFadeDate: null,
        message: 'Estimate unavailable until you complete one challenge.',
        points: DECAY_CONFIG.forecastDays.map((day) => ({
          day,
          label: day === 0 ? 'Today' : `+${day}d`,
          healthScore: 0,
          decayScore: 100,
        })),
      },
      formulaBreakdown: {
        personalBest: 0,
        latestScore: 0,
        masteryBase: 0,
        stabilityDays: 0,
        daysSinceLastPractice: 0,
        retentionFactor: 0,
      },
    };
  }

  const practiceCount = sorted.length;
  const personalBest = Math.round(
    Math.max(...sorted.map((a) => Number(a.score) || 0))
  );
  const latest = sorted[0];
  const latestScore = Math.round(Number(latest.score) || 0);
  const averageScore = Math.round(
    sorted.reduce((sum, a) => sum + (Number(a.score) || 0), 0) / practiceCount
  );
  const averageConfidenceGap = Math.round(
    sorted.reduce((sum, a) => sum + (Number(a.confidenceGap) || 0), 0) /
      practiceCount
  );

  const lastPracticedAt = new Date(latest.practicedAt);
  const rawDays = Math.max(
    0,
    (now.getTime() - lastPracticedAt.getTime()) / MS_PER_DAY
  );
  const daysSinceLastPractice = Math.round(rawDays * 10) / 10;

  const masteryBase = 0.55 * personalBest + 0.45 * latestScore;
  const stabilityDays =
    4 + Math.min(practiceCount, 12) * 0.9 + (personalBest / 100) * 6;
  const retentionFactor = Math.exp(-rawDays / stabilityDays);
  const healthScore = clamp(Math.round(masteryBase * retentionFactor), 0, 100);
  const decayScore = clamp(100 - healthScore, 0, 100);

  let status = 'faded';
  let statusLabel = 'Faded';
  if (healthScore >= 75) {
    status = 'thriving';
    statusLabel = 'Thriving';
  } else if (healthScore >= 50) {
    status = 'steady';
    statusLabel = 'Steady';
  } else if (healthScore >= 25) {
    status = 'wilting';
    statusLabel = 'Wilting';
  }

  const isNeglectedByDays = daysSinceLastPractice >= neglectDaysThreshold;
  const isNeglectedByHealth = healthScore < DECAY_CONFIG.reminderHealthThreshold;
  const needsPractice = isNeglectedByDays || isNeglectedByHealth;

  let neglectReason = null;
  if (isNeglectedByDays && isNeglectedByHealth) {
    neglectReason = `Last practiced ${Math.floor(daysSinceLastPractice)} days ago and health dropped to ${healthScore}%.`;
  } else if (isNeglectedByDays) {
    neglectReason = `No practice in ${Math.floor(daysSinceLastPractice)} days (threshold: ${neglectDaysThreshold} days).`;
  } else if (isNeglectedByHealth) {
    neglectReason = `Retention health is down to ${healthScore}% — a quick refresher will restore it.`;
  }

  // Forgetting forecast (ESTIMATE)
  const threshold = DECAY_CONFIG.practiceThreshold;
  let daysUntilThreshold = 0;
  let estimatedFadeDate = null;
  let forecastMessage = '';

  if (healthScore < threshold) {
    daysUntilThreshold = 0;
    estimatedFadeDate = now.toISOString();
    forecastMessage = `Estimate: already below ${threshold}% health. Practice today to rebound.`;
  } else if (masteryBase <= threshold) {
    daysUntilThreshold = 0;
    estimatedFadeDate = now.toISOString();
    forecastMessage = `Estimate: mastery base (${Math.round(masteryBase)}%) is near the ${threshold}% threshold.`;
  } else {
    const totalDaysFromLast = -stabilityDays * Math.log(threshold / masteryBase);
    const remaining = Math.max(0, totalDaysFromLast - rawDays);
    daysUntilThreshold = Math.round(remaining * 10) / 10;
    const roundedWhole = Math.max(1, Math.round(remaining));
    estimatedFadeDate = new Date(
      now.getTime() + remaining * MS_PER_DAY
    ).toISOString();
    forecastMessage = `Estimate: may fade below ${threshold}% in about ${roundedWhole} day${roundedWhole === 1 ? '' : 's'} without practice.`;
  }

  const points = DECAY_CONFIG.forecastDays.map((day) => {
    const projectedHealth = clamp(
      Math.round(masteryBase * Math.exp(-(rawDays + day) / stabilityDays)),
      0,
      100
    );
    return {
      day,
      label: day === 0 ? 'Today' : `+${day}d`,
      healthScore: projectedHealth,
      decayScore: 100 - projectedHealth,
    };
  });

  return {
    skill,
    meta,
    practiced: true,
    practiceCount,
    personalBest,
    latestScore,
    averageScore,
    latestConfidencePercent: latest.confidencePercent,
    averageConfidenceGap,
    lastPracticedAt: lastPracticedAt.toISOString(),
    daysSinceLastPractice,
    masteryBase: Math.round(masteryBase * 10) / 10,
    stabilityDays: Math.round(stabilityDays * 10) / 10,
    retentionFactor: Math.round(retentionFactor * 1000) / 1000,
    healthScore,
    decayScore,
    status,
    statusLabel,
    needsPractice,
    neglectReason,
    forecast: {
      isEstimate: true,
      threshold,
      daysUntilThreshold,
      estimatedFadeDate,
      message: forecastMessage,
      points,
    },
    formulaBreakdown: {
      personalBest,
      latestScore,
      masteryBase: Math.round(masteryBase * 10) / 10,
      stabilityDays: Math.round(stabilityDays * 10) / 10,
      daysSinceLastPractice,
      retentionFactor: Math.round(retentionFactor * 1000) / 1000,
    },
  };
}
