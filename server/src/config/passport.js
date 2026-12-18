import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import User from '../models/User.js';
import { encrypt, decrypt } from './encryption.js';
import jwt from 'jsonwebtoken';

export const configurePassport = (passport) => {
  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id);
      done(null, user);
    } catch (err) {
      done(err, null);
    }
  });

  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL,
        scope: [
          'profile',
          'email',
          'https://www.googleapis.com/auth/calendar.events'
        ],
        accessType: 'offline',
        prompt: 'select_account'
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          let user = await User.findOne({ googleId: profile.id });

          const encryptedAccessToken = encrypt(accessToken);
          const encryptedRefreshToken = refreshToken ? encrypt(refreshToken) : null;

          if (user) {
            user.accessToken = encryptedAccessToken;
            if (encryptedRefreshToken) user.refreshToken = encryptedRefreshToken;
            user.name = profile.displayName;
            user.picture = profile.photos?.[0]?.value;
            await user.save();
          } else {
            user = await User.create({
              googleId: profile.id,
              email: profile.emails[0].value,
              name: profile.displayName,
              picture: profile.photos?.[0]?.value,
              accessToken: encryptedAccessToken,
              refreshToken: encryptedRefreshToken
            });
          }

          return done(null, user);
        } catch (err) {
          return done(err, null);
        }
      }
    )
  );
};

export const generateTokens = (userId) => {
  const accessToken = jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  const refreshToken = jwt.sign(
    { userId, type: 'refresh' },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' }
  );

  return { accessToken, refreshToken };
};

export const verifyToken = (token, isRefresh = false) => {
  try {
    const secret = isRefresh ? process.env.JWT_REFRESH_SECRET : process.env.JWT_SECRET;
    return jwt.verify(token, secret);
  } catch (err) {
    return null;
  }
};

export const getValidAccessToken = async (user) => {
  const { decrypt } = await import('./encryption.js');
  let accessToken = decrypt(user.accessToken);

  const { google } = await import('googleapis');
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_CALLBACK_URL
  );

  oauth2Client.setCredentials({
    access_token: accessToken,
    refresh_token: decrypt(user.refreshToken)
  });

  try {
    await oauth2Client.getAccessToken();
    return oauth2Client.credentials.access_token;
  } catch (err) {
    if (err.code === 401 && user.refreshToken) {
      const { tokens } = await oauth2Client.refreshAccessToken();
      user.accessToken = encrypt(tokens.access_token);
      if (tokens.refresh_token) {
        user.refreshToken = encrypt(tokens.refresh_token);
      }
      await user.save();
      return tokens.access_token;
    }
    throw err;
  }
};