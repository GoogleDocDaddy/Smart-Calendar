import { google, calendar_v3 } from "googleapis";

const SCOPES = [
  "https://www.googleapis.com/auth/calendar.readonly",
  "https://www.googleapis.com/auth/calendar.events",
];

export function getOAuthClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    `${process.env.NEXTAUTH_URL}/api/auth/google/callback`
  );
}

export function getAuthUrl(state?: string): string {
  const oauth2Client = getOAuthClient();

  return oauth2Client.generateAuthUrl({
    access_type: "offline",
    scope: SCOPES,
    prompt: "consent",
    state,
  });
}

export async function getTokensFromCode(code: string) {
  const oauth2Client = getOAuthClient();
  const { tokens } = await oauth2Client.getToken(code);
  return tokens;
}

export function getCalendarClient(accessToken: string, refreshToken?: string) {
  const oauth2Client = getOAuthClient();
  oauth2Client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
  });

  return google.calendar({ version: "v3", auth: oauth2Client });
}

export async function listCalendars(
  accessToken: string,
  refreshToken?: string
): Promise<calendar_v3.Schema$CalendarListEntry[]> {
  const calendar = getCalendarClient(accessToken, refreshToken);

  const response = await calendar.calendarList.list();
  return response.data.items || [];
}

export async function getFreeBusy(
  accessToken: string,
  calendarIds: string[],
  timeMin: Date,
  timeMax: Date,
  refreshToken?: string
): Promise<Map<string, { start: Date; end: Date }[]>> {
  const calendar = getCalendarClient(accessToken, refreshToken);

  const response = await calendar.freebusy.query({
    requestBody: {
      timeMin: timeMin.toISOString(),
      timeMax: timeMax.toISOString(),
      items: calendarIds.map((id) => ({ id })),
    },
  });

  const busyMap = new Map<string, { start: Date; end: Date }[]>();

  if (response.data.calendars) {
    for (const [calId, calData] of Object.entries(response.data.calendars)) {
      const busyPeriods = (calData.busy || []).map((period) => ({
        start: new Date(period.start!),
        end: new Date(period.end!),
      }));
      busyMap.set(calId, busyPeriods);
    }
  }

  return busyMap;
}

export interface CreateEventParams {
  summary: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  attendeeEmail?: string;
  attendeeName?: string;
  location?: string;
  calendarId?: string;
}

export async function createCalendarEvent(
  accessToken: string,
  params: CreateEventParams,
  refreshToken?: string
): Promise<calendar_v3.Schema$Event> {
  const calendar = getCalendarClient(accessToken, refreshToken);

  const attendees: calendar_v3.Schema$EventAttendee[] = [];
  if (params.attendeeEmail) {
    attendees.push({
      email: params.attendeeEmail,
      displayName: params.attendeeName,
    });
  }

  const response = await calendar.events.insert({
    calendarId: params.calendarId || "primary",
    requestBody: {
      summary: params.summary,
      description: params.description,
      start: {
        dateTime: params.startTime.toISOString(),
      },
      end: {
        dateTime: params.endTime.toISOString(),
      },
      attendees,
      location: params.location,
      reminders: {
        useDefault: false,
        overrides: [
          { method: "email", minutes: 24 * 60 },
          { method: "popup", minutes: 30 },
        ],
      },
    },
    sendUpdates: "all",
  });

  return response.data;
}

export async function deleteCalendarEvent(
  accessToken: string,
  eventId: string,
  calendarId?: string,
  refreshToken?: string
): Promise<void> {
  const calendar = getCalendarClient(accessToken, refreshToken);

  await calendar.events.delete({
    calendarId: calendarId || "primary",
    eventId,
    sendUpdates: "all",
  });
}
