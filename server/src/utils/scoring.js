import { clamp } from './decay.js';

/**
 * Normalize predicted console output safely WITHOUT executing any code.
 * - Normalizes CRLF/CR to LF
 * - Trims leading/trailing blank lines and trailing spaces per line
 * - Collapses redundant whitespace around commas/brackets when comparing compact forms
 */
export function normalizeOutput(raw) {
  if (raw === null || raw === undefined) return '';
  return String(raw)
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter((line, idx, arr) => {
      if (line.length > 0) return true;
      // Preserve internal blank lines only
      const hasBefore = arr.slice(0, idx).some((l) => l.length > 0);
      const hasAfter = arr.slice(idx + 1).some((l) => l.length > 0);
      return hasBefore && hasAfter;
    })
    .join('\n')
    .trim();
}

function compactNormalize(raw) {
  return normalizeOutput(raw)
    .replace(/\s*,\s*/g, ',')
    .replace(/\[\s+/g, '[')
    .replace(/\s+\]/g, ']')
    .replace(/\{\s+/g, '{')
    .replace(/\s+\}/g, '}')
    .replace(/\s*:\s*/g, ':')
    .replace(/"/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function checkAnswer(question, submittedAnswer) {
  if (question.type === 'mcq') {
    const parsedIndex =
      typeof submittedAnswer === 'number'
        ? submittedAnswer
        : submittedAnswer !== '' && submittedAnswer !== null && submittedAnswer !== undefined
          ? Number.parseInt(String(submittedAnswer), 10)
          : NaN;

    const isValidIndex =
      Number.isInteger(parsedIndex) &&
      parsedIndex >= 0 &&
      parsedIndex < question.options.length;
    const isCorrect =
      isValidIndex && parsedIndex === question.correctOptionIndex;

    return {
      isCorrect,
      submittedDisplay: isValidIndex
        ? question.options[parsedIndex]
        : 'No answer',
      expectedDisplay: question.options[question.correctOptionIndex] ?? '',
    };
  }

  // predict_output: strictly string comparison, never execute user code
  const normalizedSubmitted = normalizeOutput(submittedAnswer);
  if (!normalizedSubmitted) {
    return {
      isCorrect: false,
      submittedDisplay: 'No answer',
      expectedDisplay: question.expectedOutput ?? '',
    };
  }

  const candidates = [
    question.expectedOutput,
    ...(Array.isArray(question.acceptedOutputs) ? question.acceptedOutputs : []),
  ].filter(Boolean);

  const compactSub = compactNormalize(normalizedSubmitted);
  const isCorrect = candidates.some((candidate) => {
    const normCand = normalizeOutput(candidate);
    return (
      normalizedSubmitted === normCand ||
      compactSub === compactNormalize(normCand)
    );
  });

  return {
    isCorrect,
    submittedDisplay: normalizedSubmitted,
    expectedDisplay: question.expectedOutput ?? '',
  };
}

/**
 * Per-question score (0–100):
 * - Incorrect or timed out: 0
 * - Correct: 70 base + up to 30 speed bonus linearly decaying with timeSpentSec / timeLimitSec
 */
export function scoreQuestion({ isCorrect, timedOut, timeSpentSec, timeLimitSec }) {
  if (!isCorrect || timedOut) return 0;
  const limit = Math.max(1, Number(timeLimitSec) || 60);
  const spent = clamp(Number(timeSpentSec) || 0, 0, limit);
  const speedRatio = clamp((limit - spent) / limit, 0, 1);
  return Math.round(70 + 30 * speedRatio);
}

export function confidenceRatingToPercent(rating) {
  return clamp(Math.round(Number(rating) * 20), 20, 100);
}
