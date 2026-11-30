import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import { currentUserFrom, getLeaderboard, type CurrentUser, type Leaderboard } from "@/lib/api";
import { useAuth } from "@/lib/auth";

// Loads this week's leaderboard every time the screen comes into view,
// so the Dashboard and Profile update right after you log a workout.
//
// Usage:
//   const { board, me, loading, error, reload } = useWeeklyBoard();

export function useWeeklyBoard() {
  const { refresh: refreshAuth } = useAuth();
  const [board, setBoard] = useState<Leaderboard | null>(null);
  const [me, setMe] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setError("");
    try {
      const data = await getLeaderboard();
      const current = currentUserFrom(data);
      setBoard(data);
      setMe(current);
      // The login cookie expired (or someone logged out in another tab):
      // let the auth code notice, which sends the user back to Welcome.
      if (!current) await refreshAuth();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't load your stats.");
    } finally {
      setLoading(false);
    }
  }, [refreshAuth]);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  return { board, me, loading, error, reload };
}
