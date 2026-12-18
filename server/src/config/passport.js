import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import User from '../models/User.js';
import { encrypt, decrypt } from './encryption.js';
import jwt from 'jsonwebtoken';
import { AppError } from '../middleware/errorHandler.js';

export const CALENDAR_ACCESS_REQUIRED_MESSAGE = 'Google Calendar access is required to add or change a drive date. Reconnect your Google account to continue.';

export const createCalendarAccessError = () => new AppError(
  CALENDAR_ACCESS_REQUIRED_MESSAGE,
  409,
  'CALENDAR_ACCESS_REQUIRED'
);

export const isGoogleAuthorizationError = (err) => {
  const status = Number(err.response?.status ?? err.status);
  const googleError = err.response?.data?.error;
  const reason = typeof googleError === 'object'
    ? googleError.errors?.[0]?.reason
    : undefined;

  return status === 401 ||
    ['invalid_grant', 'invalid_token'].includes(googleError) ||
    ['authError', 'insufficientPermissions'].includes(reason);
};

export const clearCalendarCredentials = async (user) => {
  let credentialUser = user;
  if (!credentialUser?.accessToken && !credentialUser?.refreshToken) {
    const userId = credentialUser?.id || credentialUser?._id;
    credentialUser = userId ? await User.findById(userId) : null;
  }
  if (!credentialUser) return;

  credentialUser.accessToken = null;
  credentialUser.refreshToken = null;
  await credentialUser.save();
};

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
          const picture = profile.photos?.find(photo => photo?.value)?.value;

          if (user) {
            user.accessToken = encryptedAccessToken;
            if (encryptedRefreshToken) user.refreshToken = encryptedRefreshToken;
            user.name = profile.displayName;
            if (picture) user.picture = picture;
            await user.save();
          } else {
            user = await User.create({
              googleId: profile.id,
              email: profile.emails[0].value,
              name: profile.displayName,
              picture,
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
  let credentialUser = user;
  if (!credentialUser?.accessToken || !credentialUser?.refreshToken) {
    const userId = credentialUser?.id || credentialUser?._id;
    credentialUser = userId ? await User.findById(userId) : null;
  }
  if (!credentialUser?.accessToken || !credentialUser?.refreshToken) {
    throw createCalendarAccessError();
  }

  const accessToken = decrypt(credentialUser.accessToken);
  const refreshToken = decrypt(credentialUser.refreshToken);
  if (!accessToken || !refreshToken) throw createCalendarAccessError();

  const { google } = await import('googleapis');
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_CALLBACK_URL
  );

  oauth2Client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken
  });

  try {
    const { token } = await oauth2Client.getAccessToken();
    const validAccessToken = token || oauth2Client.credentials.access_token;
    if (!validAccessToken) throw createCalendarAccessError();

    if (validAccessToken !== accessToken) {
      credentialUser.accessToken = encrypt(validAccessToken);
      if (oauth2Client.credentials.refresh_token) {
        credentialUser.refreshToken = encrypt(oauth2Client.credentials.refresh_token);
      }
      await credentialUser.save();
    }

    return validAccessToken;
  } catch (err) {
    if (Number(err.code) === 401 && refreshToken) {
      try {
        const { tokens } = await oauth2Client.refreshAccessToken();
        if (!tokens.access_token) throw createCalendarAccessError();

        credentialUser.accessToken = encrypt(tokens.access_token);
        if (tokens.refresh_token) {
          credentialUser.refreshToken = encrypt(tokens.refresh_token);
        }
        await credentialUser.save();
        return tokens.access_token;
      } catch (refreshError) {
        if (isGoogleAuthorizationError(refreshError)) {
          await clearCalendarCredentials(credentialUser);
          throw createCalendarAccessError();
        }
        throw refreshError;
      }
    }

    if (isGoogleAuthorizationError(err)) {
      await clearCalendarCredentials(credentialUser);
      throw createCalendarAccessError();
    }

    throw err;
  }
};