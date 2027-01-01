import mongoose from 'mongoose';
import { SKILL_IDS } from '../constants.js';

const sessionAnswerSchema = new mongoose.Schema(
  {
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    title: { type: String, required: true },
    type: { type: String, enum: ['mcq', 'predict_output'], required: true },
    code: { type: String, required: true },
    language: { type: String, enum: ['javascript', 'sql'], default: 'javascript' },
    prompt: { type: String, required: true },
    submittedAnswer: { type: String, default: '' },
    submittedDisplay: { type: String, default: '' },
    expectedDisplay: { type: String, required: true },
    timeLimitSec: { type: Number, required: true },
    timeSpentSec: { type: Number, required: true },
    timedOut: { type: Boolean, default: false },
    isCorrect: { type: Boolean, required: true },
    score: { type: Number, required: true, min: 0, max: 100 },
    explanation: { type: String, required: true },
  },
  { _id: false }
);

const challengeSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    skill: {
      type: String,
      enum: SKILL_IDS,
      required: true,
      index: true,
    },
    confidenceRating: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
    },
    confidencePercent: {
      type: Number,
      min: 20,
      max: 100,
      required: true,
    },
    questionIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question',
        required: true,
      },
    ],
    questionTimeLimits: {
      type: [Number],
      default: [],
    },
    startedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['in_progress', 'completed', 'expired'],
      default: 'in_progress',
      index: true,
    },
    answers: {
      type: [sessionAnswerSchema],
      default: [],
    },
    score: { type: Number, default: null },
    accuracy: { type: Number, default: null },
    avgTimeSec: { type: Number, default: null },
    correctCount: { type: Number, default: null },
    confidenceGap: { type: Number, default: null },
  },
  { timestamps: true }
);

export const ChallengeSession = mongoose.model(
  'ChallengeSession',
  challengeSessionSchema
);
