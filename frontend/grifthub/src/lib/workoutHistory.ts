import AsyncStorage from "@react-native-async-storage/async-storage";

import type { WorkoutLog } from "@/lib/api";

// WORKOUT HISTORY, SAVED ON THIS DEVICE.
//
// The backend can save a workout but can't list your past ones yet, so the app
// keeps its own copy of each workout you log here. That means:
//   - you only see workouts logged on THIS phone or browser
//   - "Under review" won't clear after an admin approves the workout
//   - points and the leaderboard still come from the backend; this is just a display copy
//
// If the backend adds "GET my workouts", replace getWorkouts() with an API call
// and every screen keeps working.
//
// AsyncStorage is a small key-value store: in Expo Go it's on the phone,
// in a browser it's localStorage.

export type SavedWorkout = {
  id: number;
  exerciseName: string;
  category: string;
  minutes: number;
  intensity: WorkoutLog["intensity"];
  performedOn: string; // "2026-11-30"
  pointsAwarded: number;
  flagged: boolean;
  loggedAt: string; // when it was logged, so same-day workouts sort correctly
};

const MAX_SAVED = 100; // plenty for a semester, and keeps storage small

// Each account gets its own list, so two people on one laptop don't mix.
const keyFor = (userId: number) => `grifthub:workouts:${userId}`;

export async function getWorkouts(userId: number): Promise<SavedWorkout[]> {
  try {
    const raw = await AsyncStorage.getItem(keyFor(userId));
    const list: SavedWorkout[] = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    // Storage can be blocked (private browsing) or corrupted: just show nothing.
    return [];
  }
}

export async function saveWorkout(userId: number, workout: SavedWorkout): Promise<void> {
  try {
    const list = await getWorkouts(userId);
    const updated = [workout, ...list.filter((w) => w.id !== workout.id)].slice(0, MAX_SAVED);
    await AsyncStorage.setItem(keyFor(userId), JSON.stringify(updated));
  } catch {
    // Saving the display copy failed, but the workout itself is safe on the server.
  }
}
