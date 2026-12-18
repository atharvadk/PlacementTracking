import express from 'express';
import passport from 'passport';
import { protect } from '../middleware/auth.js';
import { generateTokens, verifyToken } from '../config/passport.js';
import User from '../models/User.js';
import { catchAsync } from '../middleware/errorHandler.js';

const router = express.Router();

router.get('/google',
  passport.authenticate('google', {
    session: false,
    accessType: 'offline',
    prompt: 'consent'
  })
);

router.get('/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: '/login' }),
  catchAsync(async (req, res) => {
    const { accessToken, refreshToken } = generateTokens(req.user.id);

    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000
    });

    res.redirect(`${process.env.CLIENT_URL}/dashboard`);
  })
);

router.get('/me', protect, catchAsync(async (req, res) => {
  res.json({
    user: {
      id: req.user.id,
      googleId: req.user.googleId,
      email: req.user.email,
      name: req.user.name,
      picture: req.user.picture,
      collegePortalUrl: req.user.collegePortalUrl,
      timezone: req.user.timezone
    }
  });
}));

router.post('/refresh', catchAsync(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken) {
    return res.status(401).json({ error: 'No refresh token' });
  }

  const decoded = verifyToken(refreshToken, true);
  if (!decoded || decoded.type !== 'refresh') {
    return res.status(401).json({ error: 'Invalid refresh token' });
  }

  const user = await User.findById(decoded.userId);
  if (!user) {
    return res.status(401).json({ error: 'User not found' });
  }

  const tokens = generateTokens(user.id);

  res.cookie('accessToken', tokens.accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });

  res.json({ accessToken: tokens.accessToken });
}));

router.post('/logout', (req, res) => {
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');
  res.json({ message: 'Logged out successfully' });
});

router.patch('/profile', protect, catchAsync(async (req, res) => {
  const { collegePortalUrl, timezone } = req.body;
  const updates = {};
  if (collegePortalUrl) updates.collegePortalUrl = collegePortalUrl;
  if (timezone) updates.timezone = timezone;

  const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true })
    .select('-accessToken -refreshToken');

  res.json({ user });
}));

export default router;