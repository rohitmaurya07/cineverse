import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { config } from '../config/env.js';
import { requireAuth, signAccessToken, signRefreshToken } from '../middleware/auth.js';
import { requireDatabase } from '../middleware/requireDb.js';

const router = Router();

const REFRESH_COOKIE_NAME = 'cineverse_refresh';

function setRefreshCookie(res, token) {
  res.cookie(REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: config.nodeEnv === 'production',
    sameSite: config.nodeEnv === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/api/auth',
  });
}

router.post('/register', requireDatabase, async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(String(password), 12);
    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
    });

    const accessToken = signAccessToken(user._id.toString());
    const refreshToken = signRefreshToken(user._id.toString());
    setRefreshCookie(res, refreshToken);

    return res.status(201).json({
      user: user.toPublicJSON(),
      accessToken,
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', requireDatabase, async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const valid = await user.comparePassword(String(password));
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const accessToken = signAccessToken(user._id.toString());
    const refreshToken = signRefreshToken(user._id.toString());
    setRefreshCookie(res, refreshToken);

    return res.json({
      user: user.toPublicJSON(),
      accessToken,
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/refresh', requireDatabase, async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE_NAME];
  if (!token) {
    return res.status(401).json({ error: 'Refresh token missing' });
  }

  try {
    const payload = jwt.verify(token, config.jwt.refreshSecret);
    const user = await User.findById(payload.sub);
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    const accessToken = signAccessToken(user._id.toString());
    const nextRefresh = signRefreshToken(user._id.toString());
    setRefreshCookie(res, nextRefresh);

    return res.json({
      user: user.toPublicJSON(),
      accessToken,
    });
  } catch {
    return res.status(401).json({ error: 'Invalid or expired refresh token' });
  }
});

router.post('/logout', (_req, res) => {
  res.clearCookie(REFRESH_COOKIE_NAME, { path: '/api/auth' });
  return res.json({ ok: true });
});

router.get('/me', requireDatabase, requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json({ user: user.toPublicJSON() });
  } catch (err) {
    return next(err);
  }
});

router.patch('/preferences', requireDatabase, requireAuth, async (req, res, next) => {
  try {
    const { preferredAudioLanguage } = req.body || {};

    if (preferredAudioLanguage !== undefined && typeof preferredAudioLanguage !== 'string') {
      return res.status(400).json({ error: 'preferredAudioLanguage must be a string' });
    }

    const normalizedLang =
      typeof preferredAudioLanguage === 'string'
        ? preferredAudioLanguage.trim().slice(0, 32)
        : '';

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: { preferredAudioLanguage: normalizedLang } },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.json({ user: user.toPublicJSON() });
  } catch (err) {
    return next(err);
  }
});

export default router;
