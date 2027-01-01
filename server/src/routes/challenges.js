import express from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { DECAY_CONFIG, SKILL_IDS } from '../constants.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { ChallengeSession } from '../models/ChallengeSession.js';
import { PracticeAttempt } from '../models/PracticeAttempt.js';
import { Question } from '../models/Question.js';
import {
  checkAnswer,
  confidenceRatingToPercent,
  scoreQuestion,
} from '../utils/scoring.js';

const router = express.Router();

const startSchema = z.object({
  skill: z.enum(SKILL_IDS, {
    errorMap: () => ({ message: 'Select a valid skill.' }),
  }),
  confidenceRating: z
    .number()
    .int()
    .min(1, 'Confidence rating must be between 1 and 5.')
    .max(5, 'Confidence rating must be between 1 and 5.'),
  questionCount: z.number().int().min(2).max(6).optional(),
});

const submitSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1),
        answer: z.union([z.string(), z.number(), z.null()]).optional(),
        timeSpentSec: z.number().min(0).max(600),
        timedOut: z.boolean().optional(),
      })
    )
    .min(1, 'At least one answer entry is required.'),
});

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

router.post('/start', requireAuth, validateBody(startSchema), async (req, res) => {
  const { skill, confidenceRating, questionCount } = req.validatedBody;
  const desiredCount = questionCount ?? DECAY_CONFIG.questionsPerSession;

  const allQuestions = await Question.find({ skill }).sort({ order: 1 });
  if (allQuestions.length === 0) {
    return res
      .status(503)
      .json({ error: `No questions seeded yet for "${skill}". Run npm run seed.` });
  }

  // Ensure a good mix of MCQ and predict_output whenever possible
  const mcqs = shuffleArray(allQuestions.filter((q) => q.type === 'mcq'));
  const predicts = shuffleArray(
    allQuestions.filter((q) => q.type === 'predict_output')
  );

  const picked = [];
  const half = Math.ceil(desiredCount / 2);
  picked.push(...mcqs.slice(0, half));
  picked.push(...predicts.slice(0, desiredCount - picked.length));

  if (picked.length < desiredCount) {
    const usedIds = new Set(picked.map((q) => q._id.toString()));
    const remaining = shuffleArray(
      allQuestions.filter((q) => !usedIds.has(q._id.toString()))
    );
    picked.push(...remaining.slice(0, desiredCount - picked.length));
  }

  const finalQuestions = shuffleArray(picked);
  const totalLimitSec = finalQuestions.reduce((sum, q) => sum + q.timeLimitSec, 0);
  const startedAt = new Date();
  const expiresAt = new Date(
    startedAt.getTime() + (totalLimitSec + DECAY_CONFIG.sessionGraceSec) * 1000
  );

  const session = await ChallengeSession.create({
    userId: req.user._id,
    skill,
    confidenceRating,
    confidencePercent: confidenceRatingToPercent(confidenceRating),
    questionIds: finalQuestions.map((q) => q._id),
    questionTimeLimits: finalQuestions.map((q) => q.timeLimitSec),
    startedAt,
    expiresAt,
    status: 'in_progress',
  });

  // Auto-select skill if user wasn't tracking it yet? Only keep explicit user choice
  res.status(201).json({
    session: {
      id: session._id.toString(),
      skill: session.skill,
      confidenceRating: session.confidenceRating,
      confidencePercent: session.confidencePercent,
      startedAt: session.startedAt,
      expiresAt: session.expiresAt,
      status: session.status,
      questions: finalQuestions.map((q) => q.toClientQuestion()),
    },
  });
});

router.get('/:sessionId', requireAuth, async (req, res) => {
  const { sessionId } = req.params;
  if (!mongoose.isValidObjectId(sessionId)) {
    return res.status(400).json({ error: 'Invalid challenge session ID.' });
  }

  const session = await ChallengeSession.findOne({
    _id: sessionId,
    userId: req.user._id,
  });
  if (!session) {
    return res.status(404).json({ error: 'Challenge session not found.' });
  }

  if (session.status === 'completed') {
    return res.json({
      session: {
        id: session._id.toString(),
        skill: session.skill,
        status: session.status,
        confidenceRating: session.confidenceRating,
        confidencePercent: session.confidencePercent,
        confidenceGap: session.confidenceGap,
        score: session.score,
        accuracy: session.accuracy,
        avgTimeSec: session.avgTimeSec,
        correctCount: session.correctCount,
        questionsCount: session.answers.length,
        startedAt: session.startedAt,
        completedAt: session.completedAt,
        results: session.answers,
      },
    });
  }

  const questions = await Question.find({ _id: { $in: session.questionIds } });
  const qMap = new Map(questions.map((q) => [q._id.toString(), q]));
  const ordered = session.questionIds
    .map((id) => qMap.get(id.toString()))
    .filter(Boolean)
    .map((q) => q.toClientQuestion());

  res.json({
    session: {
      id: session._id.toString(),
      skill: session.skill,
      status: session.status,
      confidenceRating: session.confidenceRating,
      confidencePercent: session.confidencePercent,
      startedAt: session.startedAt,
      expiresAt: session.expiresAt,
      questions: ordered,
    },
  });
});

router.post(
  '/:sessionId/submit',
  requireAuth,
  validateBody(submitSchema),
  async (req, res) => {
    const { sessionId } = req.params;
    if (!mongoose.isValidObjectId(sessionId)) {
      return res.status(400).json({ error: 'Invalid challenge session ID.' });
    }

    const session = await ChallengeSession.findOne({
      _id: sessionId,
      userId: req.user._id,
    });
    if (!session) {
      return res.status(404).json({ error: 'Challenge session not found.' });
    }
    if (session.status === 'completed') {
      return res.status(409).json({
        error: 'This challenge session has already been submitted.',
      });
    }

    const questions = await Question.find({ _id: { $in: session.questionIds } });
    const qMap = new Map(questions.map((q) => [q._id.toString(), q]));
    const submittedMap = new Map(
      req.validatedBody.answers.map((entry) => [entry.questionId, entry])
    );

    const now = new Date();
    const isSessionExpired = now.getTime() > session.expiresAt.getTime() + 15000;

    const results = [];
    let totalScore = 0;
    let correctCount = 0;
    let totalTimeSpent = 0;

    for (const qId of session.questionIds) {
      const idStr = qId.toString();
      const question = qMap.get(idStr);
      if (!question) continue;

      const entry = submittedMap.get(idStr);
      const rawTime = entry ? Number(entry.timeSpentSec) : question.timeLimitSec;
      const timeSpentSec = Math.min(
        Math.max(0, Math.round(rawTime * 10) / 10),
        question.timeLimitSec
      );
      const timedOut = Boolean(entry?.timedOut) || isSessionExpired;

      const checked = checkAnswer(question, timedOut ? '' : entry?.answer);
      const score = scoreQuestion({
        isCorrect: checked.isCorrect,
        timedOut,
        timeSpentSec,
        timeLimitSec: question.timeLimitSec,
      });

      if (checked.isCorrect && !timedOut) correctCount += 1;
      totalScore += score;
      totalTimeSpent += timeSpentSec;

      results.push({
        questionId: question._id,
        title: question.title,
        type: question.type,
        code: question.code,
        language: question.language || 'javascript',
        prompt: question.prompt,
        submittedAnswer:
          entry?.answer !== null && entry?.answer !== undefined
            ? String(entry.answer)
            : '',
        submittedDisplay: timedOut ? 'Timed out' : checked.submittedDisplay,
        expectedDisplay: checked.expectedDisplay,
        timeLimitSec: question.timeLimitSec,
        timeSpentSec,
        timedOut,
        isCorrect: checked.isCorrect && !timedOut,
        score,
        explanation: question.explanation,
      });
    }

    const questionsCount = Math.max(1, results.length);
    const finalScore = Math.round(totalScore / questionsCount);
    const accuracy = Math.round((correctCount / questionsCount) * 100);
    const avgTimeSec = Math.round((totalTimeSpent / questionsCount) * 10) / 10;
    const confidenceGap = finalScore - session.confidencePercent;

    session.answers = results;
    session.score = finalScore;
    session.accuracy = accuracy;
    session.avgTimeSec = avgTimeSec;
    session.correctCount = correctCount;
    session.confidenceGap = confidenceGap;
    session.completedAt = now;
    session.status = 'completed';
    await session.save();

    await PracticeAttempt.create({
      userId: req.user._id,
      skill: session.skill,
      sessionId: session._id,
      score: finalScore,
      accuracy,
      confidenceRating: session.confidenceRating,
      confidencePercent: session.confidencePercent,
      confidenceGap,
      avgTimeSec,
      questionsCount,
      correctCount,
      practicedAt: now,
    });

    // Clear any dismissed/snoozed reminder state for this skill since the user just practiced it
    req.user.reminderStates = (req.user.reminderStates || []).filter(
      (state) => state.skill !== session.skill
    );
    await req.user.save();

    res.json({
      session: {
        id: session._id.toString(),
        skill: session.skill,
        status: session.status,
        score: finalScore,
        accuracy,
        avgTimeSec,
        correctCount,
        questionsCount,
        confidenceRating: session.confidenceRating,
        confidencePercent: session.confidencePercent,
        confidenceGap,
        completedAt: now,
        results,
      },
    });
  }
);

export default router;
