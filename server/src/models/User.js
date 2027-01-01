import mongoose from 'mongoose';
import { DECAY_CONFIG, SKILL_IDS } from '../constants.js';

const reminderStateSchema = new mongoose.Schema(
  {
    skill: { type: String, enum: SKILL_IDS, required: true },
    dismissedAt: { type: Date, default: null },
    snoozedUntil: { type: Date, default: null },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 60,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 120,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    selectedSkills: {
      type: [
        {
          type: String,
          enum: SKILL_IDS,
        },
      ],
      default: [],
    },
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },
    reminderPreferences: {
      enabled: { type: Boolean, default: true },
      neglectDaysThreshold: {
        type: Number,
        default: DECAY_CONFIG.defaultNeglectDays,
        min: 1,
        max: 30,
      },
    },
    reminderStates: {
      type: [reminderStateSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const User = mongoose.model('User', userSchema);
