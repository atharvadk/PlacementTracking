import { google } from 'googleapis';
import User from '../models/User.js';
import { decrypt } from '../config/encryption.js';
import { getCalendarClient, withCalendarAuthorization } from '../services/calendar.service.js';
import { AppError } from '../middleware/errorHandler.js';

export const getCalendarEvents = async (req, res) => {
  try {
    const calendar = await getCalendarClient(req.user);

    const now = new Date();
    const threeMonthsLater = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

    const response = await withCalendarAuthorization(req.user, () => calendar.events.list({
      calendarId: req.user.calendarId || 'primary',
      timeMin: now.toISOString(),
      timeMax: threeMonthsLater.toISOString(),
      singleEvents: true,
      orderBy: 'startTime',
      maxResults: 50
    }));

    const events = response.data.items
      .filter(event => event.summary?.startsWith('Placement Drive:'))
      .map(event => ({
        id: event.id,
        summary: event.summary,
        description: event.description,
        start: event.start,
        end: event.end,
        reminders: event.reminders,
        htmlLink: event.htmlLink
      }));

    res.json({ events });
  } catch (err) {
    if (err.code === 'CALENDAR_ACCESS_REQUIRED') {
      return res.status(409).json({ error: err.message, code: err.code });
    }
    console.error('Calendar fetch error:', err);
    res.json({ events: [], error: 'Failed to fetch calendar events' });
  }
};

export const getCalendarInfo = async (req, res) => {
  try {
    const calendar = await getCalendarClient(req.user);

    const response = await withCalendarAuthorization(req.user, () => calendar.calendars.get({
      calendarId: req.user.calendarId || 'primary'
    }));

    res.json({
      calendar: {
        id: response.data.id,
        summary: response.data.summary,
        timeZone: response.data.timeZone,
        primary: response.data.primary
      }
    });
  } catch (err) {
    if (err.code === 'CALENDAR_ACCESS_REQUIRED') {
      return res.status(409).json({ error: err.message, code: err.code });
    }
    console.error('Calendar info error:', err);
    res.status(500).json({ error: 'Failed to fetch calendar info' });
  }
};

export const getCalendarAccess = async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user?.accessToken || !user.refreshToken) {
    return res.json({ connected: false });
  }

  try {
    const calendar = await getCalendarClient(user);
    await withCalendarAuthorization(user, () => calendar.events.list({
      calendarId: user.calendarId || 'primary',
      maxResults: 1
    }));
    res.json({ connected: true });
  } catch (err) {
    if (err.code === 'CALENDAR_ACCESS_REQUIRED') {
      return res.json({ connected: false });
    }
    throw err;
  }
};

export const revokeCalendarAccess = async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) throw new AppError('User not found', 404);

  const token = decrypt(user.refreshToken) || decrypt(user.accessToken);
  if (token) {
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_CALLBACK_URL
    );

    try {
      await oauth2Client.revokeToken(token);
    } catch (err) {
      const error = err.response?.data?.error;
      const tokenAlreadyRevoked = err.response?.status === 400 &&
        ['invalid_grant', 'invalid_token'].includes(error);
      if (!tokenAlreadyRevoked) throw err;
    }
  }

  user.accessToken = null;
  user.refreshToken = null;
  await user.save();
  res.json({ connected: false });
};