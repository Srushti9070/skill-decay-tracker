import express from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { config } from '../config.js';
import { SKILL_IDS } from '../constants.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { User } from '../models/User.js';
import { getCookieOptions, signAuthToken } from '../utils/tokens.js';

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many auth attempts. Please wait a bit and try again.' },
});

const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .max(60, 'Name must be under 60 characters.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address.')
    .max(120),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(128, 'Password is too long.')
    .regex(/[A-Za-z]/, 'Password must contain at least one letter.')
    .regex(/[0-9]/, 'Password must contain at least one number.'),
});

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

const updateSkillsSchema = z.object({
  selectedSkills: z
    .array(z.enum(SKILL_IDS))
    .min(1, 'Choose at least one JavaScript skill to track.')
    .transform((arr) => [...new Set(arr)]),
});

const updatePreferencesSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .max(60)
    .optional(),
  enabled: z.boolean().optional(),
  neglectDaysThreshold: z.number().int().min(1).max(30).optional(),
});

function formatUserResponse(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    selectedSkills: user.selectedSkills,
    onboardingCompleted: user.onboardingCompleted,
    reminderPreferences: user.reminderPreferences,
    createdAt: user.createdAt,
  };
}

router.post('/register', authLimiter, validateBody(registerSchema), async (req, res) => {
  const { name, email, password } = req.validatedBody;

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(409).json({
      error: 'An account with this email already exists. Try logging in instead.',
    });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    passwordHash,
    selectedSkills: [],
    onboardingCompleted: false,
  });

  const token = signAuthToken(user._id);
  res.cookie(config.cookieName, token, getCookieOptions());

  res.status(201).json({
    user: formatUserResponse(user),
    token,
  });
});

router.post('/login', authLimiter, validateBody(loginSchema), async (req, res) => {
  const { email, password } = req.validatedBody;

  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = signAuthToken(user._id);
  res.cookie(config.cookieName, token, getCookieOptions());

  res.json({
    user: formatUserResponse(user),
    token,
  });
});

router.post('/logout', (_req, res) => {
  res.clearCookie(config.cookieName, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.isProd,
    path: '/',
  });
  res.json({ ok: true });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: formatUserResponse(req.user) });
});

router.patch('/skills', requireAuth, validateBody(updateSkillsSchema), async (req, res) => {
  const { selectedSkills } = req.validatedBody;
  req.user.selectedSkills = selectedSkills;
  req.user.onboardingCompleted = true;
  await req.user.save();

  res.json({ user: formatUserResponse(req.user) });
});

router.patch('/preferences', requireAuth, validateBody(updatePreferencesSchema), async (req, res) => {
  const { name, enabled, neglectDaysThreshold } = req.validatedBody;
  if (name !== undefined) {
    req.user.name = name;
  }
  if (enabled !== undefined) {
    req.user.reminderPreferences.enabled = enabled;
  }
  if (neglectDaysThreshold !== undefined) {
    req.user.reminderPreferences.neglectDaysThreshold = neglectDaysThreshold;
  }
  await req.user.save();

  res.json({ user: formatUserResponse(req.user) });
});

export default router;
