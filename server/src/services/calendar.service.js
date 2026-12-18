import { google } from 'googleapis';
import {
  clearCalendarCredentials,
  createCalendarAccessError,
  getValidAccessToken,
  isGoogleAuthorizationError
} from '../config/passport.js';

export const getCalendarClient = async (user) => {
  const accessToken = await getValidAccessToken(user);
  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({ access_token: accessToken });
  return google.calendar({ version: 'v3', auth: oauth2Client });
};

export const withCalendarAuthorization = async (user, request) => {
  try {
    return await request();
  } catch (err) {
    if (!isGoogleAuthorizationError(err)) throw err;
    await clearCalendarCredentials(user);
    throw createCalendarAccessError();
  }
};

const buildEvent = (company, user) => {
  const startDateTime = company.driveTime
    ? new Date(`${company.driveDate.toISOString().split('T')[0]}T${company.driveTime}:00`)
    : new Date(company.driveDate);

  const endDateTime = new Date(startDateTime.getTime() + 60 * 60 * 1000);

  const reminders = [
    { method: 'popup', minutes: 24 * 60 }
  ];

  if (company.driveTime) {
    reminders.push({ method: 'popup', minutes: 60 });
  }

  return {
    summary: `Placement Drive: ${company.name}`,
    description: `Company: ${company.name}\nType: ${company.type}\nPortal: ${company.portalUrl || 'N/A'}\n\nTrack your application at Placement Tracker`,
    start: {
      dateTime: startDateTime.toISOString(),
      timeZone: company.timezone || user.timezone
    },
    end: {
      dateTime: endDateTime.toISOString(),
      timeZone: company.timezone || user.timezone
    },
    reminders: {
      useDefault: false,
      overrides: reminders
    },
    colorId: '11'
  };
};

export const createCalendarEvent = async (user, company) => {
  if (!company.driveDate) return null;

  const calendar = await getCalendarClient(user);
  const event = buildEvent(company, user);

  const response = await withCalendarAuthorization(user, () => calendar.events.insert({
      calendarId: user.calendarId || 'primary',
      requestBody: event,
      sendUpdates: 'none'
    }));

  return response.data.id;
};

export const updateCalendarEvent = async (user, company) => {
  if (!company.calendarEventId || !company.driveDate) return null;

  const calendar = await getCalendarClient(user);
  const event = buildEvent(company, user);

  await withCalendarAuthorization(user, () => calendar.events.update({
    calendarId: user.calendarId || 'primary',
    eventId: company.calendarEventId,
    requestBody: event,
    sendUpdates: 'none'
  }));

  return company.calendarEventId;
};

export const deleteCalendarEvent = async (user, eventId) => {
  if (!eventId) return;

  try {
    const calendar = await getCalendarClient(user);
    await withCalendarAuthorization(user, () => calendar.events.delete({
      calendarId: user.calendarId || 'primary',
      eventId,
      sendUpdates: 'none'
    }));
  } catch (err) {
    if (err.code !== 404) throw err;
  }
};

export const syncCompanyToCalendar = async (user, company) => {
  if (!company.driveDate) {
    if (company.calendarEventId) {
      try {
        await deleteCalendarEvent(user, company.calendarEventId);
      } catch (err) {
        if (err.code !== 'CALENDAR_ACCESS_REQUIRED') throw err;
      }
      company.calendarEventId = null;
    }
    return;
  }

  if (company.calendarEventId) {
    await updateCalendarEvent(user, company);
  } else {
    company.calendarEventId = await createCalendarEvent(user, company);
  }
};

export const removeCompanyFromCalendar = async (user, company) => {
  if (company.calendarEventId) {
    try {
      await deleteCalendarEvent(user, company.calendarEventId);
    } catch (err) {
      if (err.code !== 'CALENDAR_ACCESS_REQUIRED') throw err;
    }
    company.calendarEventId = null;
  }
};