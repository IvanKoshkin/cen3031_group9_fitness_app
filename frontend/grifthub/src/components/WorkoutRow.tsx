import { StyleSheet, Text, View } from "react-native";

import { colors, fontSize, radius, spacing } from "@/constants/theme";
import type { SavedWorkout } from "@/lib/workoutHistory";

// One workout in a list: exercise, when, how long, and the points it earned.
// Flagged workouts get an "Under review" label, because their points don't
// count on the leaderboard until an admin approves them.

function dayLabel(isoDate: string) {
  const date = new Date(isoDate + "T00:00:00");
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

const titleCase = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

export function WorkoutRow({ workout }: { workout: SavedWorkout }) {
  return (
    <View style={styles.row}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={styles.name} numberOfLines={1}>
          {workout.exerciseName}
        </Text>
        <Text style={styles.meta}>
          {dayLabel(workout.performedOn)} · {workout.minutes} min · {titleCase(workout.intensity)}
        </Text>
        {workout.flagged && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>UNDER REVIEW</Text>
          </View>
        )}
      </View>
      <Text style={[styles.points, workout.flagged && styles.pointsMuted]}>
        +{workout.pointsAwarded}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
  },
  name: { color: colors.text, fontWeight: "700", fontSize: fontSize.body },
  meta: { color: colors.textMuted, fontSize: fontSize.small },
  badge: {
    alignSelf: "flex-start",
    marginTop: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.gold,
    paddingHorizontal: spacing.sm,
    paddingVertical: 1,
  },
  badgeText: { color: colors.gold, fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  points: { color: colors.accent, fontWeight: "900", fontSize: fontSize.large - 2 },
  pointsMuted: { color: colors.textMuted },
});
