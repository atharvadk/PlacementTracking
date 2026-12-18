import { google } from 'googleapis';
import { getValidAccessToken } from '../config/passport.js';

export const getCalendarEvents = async (req, res) => {
  try {
    const accessToken = await getValidAccessToken(req.user);
    const oauth2Client = new google.auth.OAuth2();
    oauth2Client.setCredentials({ access_token: accessToken });
    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

    const now = new Date();
    const threeMonthsLater = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

    const response = await calendar.events.list({
      calendarId: req.user.calendarId || 'primary',
      timeMin: now.toISOString(),
      timeMax: threeMonthsLater.toISOString(),
      singleEvents: true,
      orderBy: 'startTime',
      maxResults: 50
    });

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
    console.error('Calendar fetch error:', err);
    res.json({ events: [], error: 'Failed to fetch calendar events' });
  }
};

export const getCalendarInfo = async (req, res) => {
  try {
    const accessToken = await getValidAccessToken(req.user);
    const oauth2Client = new google.auth.OAuth2();
    oauth2Client.setCredentials({ access_token: accessToken });
    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

    const response = await calendar.calendars.get({
      calendarId: req.user.calendarId || 'primary'
    });

    res.json({
      calendar: {
        id: response.data.id,
        summary: response.data.summary,
        timeZone: response.data.timeZone,
        primary: response.data.primary
      }
    });
  } catch (err) {
    console.error('Calendar info error:', err);
    res.status(500).json({ error: 'Failed to fetch calendar info' });
  }
};