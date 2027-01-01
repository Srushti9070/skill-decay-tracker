import mongoose from 'mongoose';
import { SKILL_IDS } from '../constants.js';

const practiceAttemptSchema = new mongoose.Schema(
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
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ChallengeSession',
      required: true,
      unique: true,
    },
    score: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    accuracy: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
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
    confidenceGap: {
      type: Number,
      required: true,
    },
    avgTimeSec: {
      type: Number,
      min: 0,
      required: true,
    },
    questionsCount: {
      type: Number,
      required: true,
      min: 1,
    },
    correctCount: {
      type: Number,
      required: true,
      min: 0,
    },
    practicedAt: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

practiceAttemptSchema.index({ userId: 1, skill: 1, practicedAt: -1 });

export const PracticeAttempt = mongoose.model(
  'PracticeAttempt',
  practiceAttemptSchema
);
