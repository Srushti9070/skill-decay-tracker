import mongoose from 'mongoose';
import { SKILL_IDS } from '../constants.js';

const questionSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    skill: {
      type: String,
      enum: SKILL_IDS,
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['mcq', 'predict_output'],
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: true,
      default: 'medium',
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    prompt: {
      type: String,
      required: true,
      trim: true,
    },
    code: {
      type: String,
      required: true,
    },
    language: {
      type: String,
      enum: ['javascript', 'sql'],
      default: 'javascript',
    },
    options: {
      type: [String],
      default: [],
      validate: {
        validator(val) {
          if (this.type === 'mcq') return Array.isArray(val) && val.length === 4;
          return true;
        },
        message: 'MCQ questions must include exactly 4 options.',
      },
    },
    correctOptionIndex: {
      type: Number,
      min: 0,
      max: 3,
      default: null,
    },
    expectedOutput: {
      type: String,
      default: null,
    },
    acceptedOutputs: {
      type: [String],
      default: [],
    },
    explanation: {
      type: String,
      required: true,
      trim: true,
    },
    timeLimitSec: {
      type: Number,
      required: true,
      min: 15,
      max: 180,
      default: 60,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

questionSchema.methods.toClientQuestion = function toClientQuestion() {
  return {
    id: this._id.toString(),
    skill: this.skill,
    type: this.type,
    difficulty: this.difficulty,
    title: this.title,
    prompt: this.prompt,
    code: this.code,
    language: this.language || 'javascript',
    options: this.type === 'mcq' ? this.options : [],
    timeLimitSec: this.timeLimitSec,
  };
};

export const Question = mongoose.model('Question', questionSchema);
