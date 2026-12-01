import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import { useAuth } from "@/lib/auth";
import { getWorkouts, type SavedWorkout } from "@/lib/workoutHistory";

// Loads the logged-in user's saved workouts every time the screen comes into view.
//
// Usage:
//   const { workouts, loading } = useWorkoutHistory();

export function useWorkoutHistory() {
  const { user } = useAuth();
  const userId = user?.userId;
  const [workouts, setWorkouts] = useState<SavedWorkout[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (userId == null) return;
      let active = true; // ignore the answer if the screen closed meanwhile
      getWorkouts(userId).then((list) => {
        if (!active) return;
        setWorkouts(list);
        setLoading(false);
      });
      return () => {
        active = false;
      };
    }, [userId]),
  );

  return { workouts, loading };
}
