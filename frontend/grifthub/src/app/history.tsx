import { Redirect, router } from "expo-router";
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/Button";
import { WorkoutRow } from "@/components/WorkoutRow";
import { colors, fontSize, radius, spacing } from "@/constants/theme";
import { useAuth } from "@/lib/auth";
import { useWorkoutHistory } from "@/lib/useWorkoutHistory";

// WORKOUT HISTORY (Screen 8 in the design doc).
// Opened from "See all" on the Dashboard, or from the Profile tab.
// The list comes from this device only; see src/lib/workoutHistory.ts for why.

export default function History() {
  const { status } = useAuth();
  const { workouts, loading } = useWorkoutHistory();

  // This screen lives outside the tabs, so it checks login itself.
  if (status === "signedOut") return <Redirect href="/" />;

  const totalPoints = workouts.filter((w) => !w.flagged).reduce((sum, w) => sum + w.pointsAwarded, 0);

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={workouts}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <WorkoutRow workout={item} />}
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        contentContainerStyle={styles.container}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.back} onPress={() => router.back()}>
              ‹ Back
            </Text>
            <Text style={styles.title}>Workout history</Text>
            <View style={styles.note}>
              <Text style={styles.noteText}>
                Workouts logged on this device. Points that count are on the leaderboard.
              </Text>
            </View>
            {workouts.length > 0 && (
              <Text style={styles.summary}>
                {workouts.length} {workouts.length === 1 ? "workout" : "workouts"} ·{" "}
                <Text style={{ color: colors.accent }}>{totalPoints.toLocaleString()} pts counted</Text>
              </Text>
            )}
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator color={colors.accent} style={{ marginTop: spacing.xl }} />
          ) : (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>No workouts here yet</Text>
              <Text style={styles.emptyBody}>
                {"Workouts you log on this device will show up here."}
              </Text>
              <View style={{ alignSelf: "stretch", marginTop: spacing.md }}>
                <Button title="Log a workout" onPress={() => router.replace("/log-workout")} />
              </View>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.lg, paddingBottom: spacing.xxl },
  header: { gap: spacing.md, marginBottom: spacing.md },
  back: { color: colors.textMuted, fontSize: fontSize.body },
  title: { color: colors.text, fontSize: fontSize.title, fontWeight: "900" },
  note: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.sm + 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  noteText: { color: colors.textMuted, fontSize: fontSize.small, lineHeight: 18 },
  summary: { color: colors.text, fontSize: fontSize.body, fontWeight: "700" },
  empty: { alignItems: "center", paddingVertical: spacing.xl, gap: spacing.sm },
  emptyTitle: { color: colors.text, fontSize: fontSize.large, fontWeight: "800" },
  emptyBody: { color: colors.textMuted, fontSize: fontSize.body, textAlign: "center" },
});
