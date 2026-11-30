// Everything that talks to the Django backend lives in this file.
// Screens call these functions; they never call fetch() directly.

import Constants from "expo-constants";
import { Platform } from "react-native";

// ---------- Where the backend is ----------
//
// Django runs on port 8000 of the same computer that runs `npx expo start`.
// We work out that computer's address automatically, so nobody has to
// hardcode their own IP:
//   - In a browser, it's the address the page was opened from (localhost, or your IP).
//   - In Expo Go on a phone, Expo tells us the laptop's IP in `hostUri` ("192.168.0.5:8081").
// If you ever need to force a specific address, set API_OVERRIDE (and don't commit it).
const API_OVERRIDE = "";
const BACKEND_PORT = 8000;

function findBackend(): string {
  if (API_OVERRIDE) return API_OVERRIDE;
  if (Platform.OS === "web" && typeof window !== "undefined") {
    return `${window.location.protocol}//${window.location.hostname}:${BACKEND_PORT}`;
  }
  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  return `http://${host || "localhost"}:${BACKEND_PORT}`;
}

export const API_BASE = findBackend();

// ---------- Types: the shape of the data we expect back ----------

export type LeaderboardEntry = {
  userId: number;
  displayName: string; // the backend sends the username here for now
  points: number; // points this week
  workouts: number; // workouts logged this week
  rank: number | null; // null when you have 0 points
};

export type Leaderboard = {
  weekStart: string; // "2026-11-23", weeks start Monday (see backend models.py)
  currentUserId: number | null; // null when nobody is logged in
  entries: LeaderboardEntry[]; // sorted, highest points first
};

// Who's logged in, plus their numbers for this week.
export type CurrentUser = {
  userId: number;
  username: string;
  points: number;
  workouts: number;
  rank: number | null;
};

export type SignUpInput = {
  username: string;
  displayName: string;
  email: string;
  password: string;
};

export type Exercise = {
  id: number;
  exercise_name: string;
  category: string;
};

export type WorkoutLogInput = {
  exerciseId: number;
  minutes: number;
  intensity: "light" | "moderate" | "vigorous";
};

export type WorkoutLog = WorkoutLogInput & {
  id: number;
  performedOn: string;
  pointsAwarded: number;
  flagged: boolean;
};

// ---------- Helpers ----------

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (options.method === "POST") {
    headers["X-CSRFToken"] = await getCsrfToken();
  }
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      credentials: "include", // send the login cookie with every request
      headers: { ...headers, ...options.headers },
    });
  } catch {
    // fetch only throws when it can't reach the server at all
    throw new Error(`Can't reach the server at ${API_BASE}. Is Django running?`);
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    // Django usually sends {"detail": "message"}.
    throw new Error(body.detail ?? "Something went wrong. Please try again.");
  }
  return body as T;
}

// Django rejects a POST without a CSRF token. We get a new one before every POST
// because Django changes the token when someone logs in.
async function getCsrfToken(): Promise<string> {
  const data = await request<{ csrfToken: string }>("/api/auth/csrf/");
  return data.csrfToken;
}

// ---------- The actual API calls ----------

export async function signUp(input: SignUpInput): Promise<{ userId: number }> {
  return request("/api/auth/register/", { method: "POST", body: JSON.stringify(input) });
}

export async function logIn(
  username: string,
  password: string,
): Promise<{ userId: number; isSuperuser?: boolean }> {
  return request("/api/auth/login/", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export async function logOut(): Promise<void> {
  await request("/api/auth/logout/", { method: "POST" });
}

export async function getLeaderboard(): Promise<Leaderboard> {
  return request("/leaderboard/weekly/");
}

// The backend has no "who am I?" endpoint, but the leaderboard already tells us:
// `currentUserId` is null when logged out, and your own row is always included.
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const board = await getLeaderboard();
  return currentUserFrom(board);
}

export function currentUserFrom(board: Leaderboard): CurrentUser | null {
  if (board.currentUserId == null) return null;
  const me = board.entries.find((entry) => entry.userId === board.currentUserId);
  if (!me) return null;
  return {
    userId: me.userId,
    username: me.displayName,
    points: me.points,
    workouts: me.workouts,
    rank: me.points > 0 ? me.rank : null,
  };
}

export async function getExercises(): Promise<Exercise[]> {
  const data = await request<{ exercises: Exercise[] }>("/leaderboard/exercises/");
  return data.exercises;
}

export async function createWorkoutLog(input: WorkoutLogInput): Promise<WorkoutLog> {
  return request("/leaderboard/logs/", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
