// Google Calendar Integration Client
// Manages OAuth token acquisition via Firebase Auth / Google Auth Provider & GIS, and Google Calendar v3 REST API calls

import {
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import { auth } from "./firebase";

export interface CalendarEventPayload {
  summary: string;
  description?: string;
  location?: string;
  startTime: string; // ISO String
  endTime: string; // ISO String
  remindersMinutes?: number;
}

export interface GoogleCalendarEvent {
  id: string;
  summary: string;
  description?: string;
  location?: string;
  start: {
    dateTime?: string;
    date?: string;
  };
  end: {
    dateTime?: string;
    date?: string;
  };
  htmlLink?: string;
  status?: string;
}

export const CALENDAR_SCOPES = [
  "https://www.googleapis.com/auth/calendar.events",
  "https://www.googleapis.com/auth/calendar.readonly",
];

const provider = new GoogleAuthProvider();
CALENDAR_SCOPES.forEach((scope) => provider.addScope(scope));
provider.setCustomParameters({ prompt: "consent" });

// In-memory token cache
let cachedAccessToken: string | null = null;
let tokenExpiresAt: number = 0;
let isSigningIn = false;

// Check if token is active in memory or fallback session
export function isCalendarConnected(): boolean {
  if (cachedAccessToken && tokenExpiresAt > Date.now()) {
    return true;
  }
  const saved = sessionStorage.getItem("gcal_token");
  const expires = sessionStorage.getItem("gcal_expires");
  if (saved && expires && Number(expires) > Date.now()) {
    cachedAccessToken = saved;
    tokenExpiresAt = Number(expires);
    return true;
  }
  return false;
}

export function getStoredAccessToken(): string | null {
  if (isCalendarConnected()) {
    return cachedAccessToken;
  }
  return null;
}

export function disconnectCalendar(): void {
  cachedAccessToken = null;
  tokenExpiresAt = 0;
  sessionStorage.removeItem("gcal_token");
  sessionStorage.removeItem("gcal_expires");
}

// Subscribe to auth state changes to clear token on sign-out
if (typeof window !== "undefined") {
  onAuthStateChanged(auth, (user) => {
    if (!user) {
      disconnectCalendar();
    }
  });
}

/**
 * Request Calendar authorization using Firebase Google Auth with Calendar Scopes,
 * with fallback to Google Identity Services (GIS) initTokenClient.
 */
export async function requestCalendarAuth(): Promise<string> {
  // Strategy 1: Firebase Google Auth popup with Calendar Scopes
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (credential?.accessToken) {
      cachedAccessToken = credential.accessToken;
      tokenExpiresAt = Date.now() + 3600 * 1000;
      sessionStorage.setItem("gcal_token", cachedAccessToken);
      sessionStorage.setItem("gcal_expires", String(tokenExpiresAt));
      return cachedAccessToken;
    }
  } catch (firebaseErr: any) {
    console.warn("Firebase popup sign-in attempt warning:", firebaseErr);
  } finally {
    isSigningIn = false;
  }

  // Strategy 2: Google Identity Services (GIS) Token Client
  return new Promise((resolve, reject) => {
    const handleGIS = () => {
      try {
        const google = (window as any).google;
        if (!google?.accounts?.oauth2) {
          reject(new Error("Google Identity Services not ready. Please check internet connection."));
          return;
        }

        const tokenClient = google.accounts.oauth2.initTokenClient({
          client_id: "754778126518-placeholder.apps.googleusercontent.com",
          scope: CALENDAR_SCOPES.join(" "),
          callback: (tokenResponse: any) => {
            if (tokenResponse && tokenResponse.access_token) {
              cachedAccessToken = tokenResponse.access_token;
              const expiresIn = Number(tokenResponse.expires_in || 3600);
              tokenExpiresAt = Date.now() + expiresIn * 1000;
              sessionStorage.setItem("gcal_token", cachedAccessToken!);
              sessionStorage.setItem("gcal_expires", String(tokenExpiresAt));
              resolve(cachedAccessToken!);
            } else if (tokenResponse && tokenResponse.error) {
              reject(new Error(tokenResponse.error_description || tokenResponse.error));
            } else {
              reject(new Error("Google Calendar authorization was not granted."));
            }
          },
        });

        tokenClient.requestAccessToken({ prompt: "consent" });
      } catch (err: any) {
        reject(err);
      }
    };

    if (typeof window !== "undefined" && (window as any).google?.accounts?.oauth2) {
      handleGIS();
    } else {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = handleGIS;
      script.onerror = () => reject(new Error("Failed to load Google Identity Services library."));
      document.head.appendChild(script);
    }
  });
}

/**
 * Creates a reminder / task event with journal notes in Google Calendar
 */
export async function createCalendarTaskEvent(
  payload: CalendarEventPayload,
  token?: string
): Promise<GoogleCalendarEvent> {
  const authToken = token || getStoredAccessToken();
  if (!authToken) {
    throw new Error("Google Calendar authentication required. Please connect your calendar.");
  }

  const startIso = new Date(payload.startTime).toISOString();
  const endIso = new Date(payload.endTime).toISOString();

  const body: any = {
    summary: payload.summary,
    description: payload.description || "",
    start: {
      dateTime: startIso,
    },
    end: {
      dateTime: endIso,
    },
  };

  if (payload.location) {
    body.location = payload.location;
  }

  if (payload.remindersMinutes !== undefined && payload.remindersMinutes >= 0) {
    body.reminders = {
      useDefault: false,
      overrides: [
        { method: "popup", minutes: payload.remindersMinutes },
        { method: "email", minutes: payload.remindersMinutes },
      ],
    };
  }

  const response = await fetch(
    "https://www.googleapis.com/calendar/v3/calendars/primary/events",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${authToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    if (response.status === 401) {
      disconnectCalendar();
      throw new Error("Calendar authorization expired. Please reconnect your Google Calendar.");
    }
    throw new Error(
      errorData.error?.message || `Failed to create calendar event (${response.status})`
    );
  }

  return response.json();
}

/**
 * Fetches upcoming calendar events for preview and collision checking
 */
export async function fetchUpcomingCalendarEvents(
  maxResults: number = 10,
  token?: string
): Promise<GoogleCalendarEvent[]> {
  const authToken = token || getStoredAccessToken();
  if (!authToken) {
    return [];
  }

  const timeMin = new Date().toISOString();
  const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${encodeURIComponent(
    timeMin
  )}&maxResults=${maxResults}&singleEvents=true&orderBy=startTime`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${authToken}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      disconnectCalendar();
    }
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || "Failed to fetch calendar events");
  }

  const data = await response.json();
  return data.items || [];
}
