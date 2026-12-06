/**
 * Creates and deletes Google Calendar events (with a Google Meet link) on your
 * calendar, using plain fetch calls to Google's REST API.
 *
 * How access works (OAuth):
 *  - GOOGLE_REFRESH_TOKEN never expires on its own (it's from `pnpm google:connect`).
 *  - Each time we need Google, we trade it for an ACCESS TOKEN that lasts ~1 hour.
 */

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const CALENDAR_API = "https://www.googleapis.com/calendar/v3";

export function isGoogleConfigured() {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET &&
      process.env.GOOGLE_REFRESH_TOKEN,
  );
}

let cached: { token: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cached && cached.expiresAt > Date.now() + 60_000) return cached.token;

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID ?? "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN ?? "",
      grant_type: "refresh_token",
    }),
  });
  const data = (await response.json()) as {
    access_token?: string;
    expires_in?: number;
    error?: string;
  };
  if (!response.ok || !data.access_token) {
    throw new Error(`Google token refresh failed: ${data.error ?? response.status}`);
  }

  cached = { token: data.access_token, expiresAt: Date.now() + (data.expires_in ?? 3600) * 1000 };
  return cached.token;
}

function calendarId() {
  return encodeURIComponent(process.env.GOOGLE_CALENDAR_ID || "primary");
}

type GoogleEvent = {
  id: string;
  hangoutLink?: string;
  conferenceData?: { entryPoints?: { entryPointType: string; uri: string }[] };
};

function meetLinkOf(event: GoogleEvent) {
  return (
    event.hangoutLink ??
    event.conferenceData?.entryPoints?.find((e) => e.entryPointType === "video")?.uri ??
    null
  );
}

async function googleFetch(path: string, init: RequestInit = {}) {
  const token = await getAccessToken();
  const response = await fetch(`${CALENDAR_API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
  if (!response.ok && response.status !== 410) {
    throw new Error(`Google Calendar ${response.status}: ${await response.text()}`);
  }
  return response;
}

type NewCall = {
  bookingId: string;
  startsAt: Date;
  endsAt: Date;
  summary: string;
  description: string;
  attendee: { email: string; name: string };
};

/**
 * Creates the event on your calendar with a Meet link and invites the client.
 * sendUpdates=all → Google emails the client the invite (with the Meet link).
 */
export async function createCallEvent(call: NewCall): Promise<{ eventId: string; meetUrl: string | null }> {
  const response = await googleFetch(
    `/calendars/${calendarId()}/events?conferenceDataVersion=1&sendUpdates=all`,
    {
      method: "POST",
      body: JSON.stringify({
        summary: call.summary,
        description: call.description,
        start: { dateTime: call.startsAt.toISOString(), timeZone: "Asia/Manila" },
        end: { dateTime: call.endsAt.toISOString(), timeZone: "Asia/Manila" },
        attendees: [{ email: call.attendee.email, displayName: call.attendee.name }],
        conferenceData: {
          // requestId must be unique per event; the booking id is perfect.
          createRequest: { requestId: call.bookingId, conferenceSolutionKey: { type: "hangoutsMeet" } },
        },
        reminders: {
          useDefault: false,
          overrides: [
            { method: "popup", minutes: 60 },
            { method: "popup", minutes: 10 },
          ],
        },
      }),
    },
  );

  let event = (await response.json()) as GoogleEvent;

  // Google sometimes finishes creating the Meet link a moment later.
  if (!meetLinkOf(event)) {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    const again = await googleFetch(`/calendars/${calendarId()}/events/${event.id}`);
    event = (await again.json()) as GoogleEvent;
  }

  return { eventId: event.id, meetUrl: meetLinkOf(event) };
}

/** Deletes the event and tells the client it's cancelled. */
export async function deleteCallEvent(eventId: string) {
  await googleFetch(`/calendars/${calendarId()}/events/${eventId}?sendUpdates=all`, {
    method: "DELETE",
  });
}

/** Moves the event to a new time; Google emails the client the update. */
export async function moveCallEvent(eventId: string, startsAt: Date, endsAt: Date) {
  await googleFetch(`/calendars/${calendarId()}/events/${eventId}?sendUpdates=all`, {
    method: "PATCH",
    body: JSON.stringify({
      start: { dateTime: startsAt.toISOString(), timeZone: "Asia/Manila" },
      end: { dateTime: endsAt.toISOString(), timeZone: "Asia/Manila" },
    }),
  });
}
