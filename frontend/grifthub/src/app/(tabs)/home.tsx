import { router } from "expo-router";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { StatCard } from "@/components/StatCard";
import { WorkoutRow } from "@/components/WorkoutRow";
import { colors, fontSize, radius, spacing } from "@/constants/theme";
import type { Leaderboard } from "@/lib/api";
import { useWeeklyBoard } from "@/lib/useWeeklyBoard";
import { useWorkoutHistory } from "@/lib/useWorkoutHistory";
import { greeting, resetCountdown, weekLabel } from "@/lib/week";

// DASHBOARD (Screen 3 in the design doc).
// Rank, points, the next action, and a peek at the leaderboard. Nothing more.
// All of it comes from the weekly leaderboard endpoint, refreshed every time
// this tab is opened (see src/lib/useWeeklyBoard.ts).

// "42 pts to pass Jordan" — the closest person above you on the board.
function nextTarget(board: Leaderboard, myPoints: number, myId: number) {
  const above = board.entries
    .filter((e) => e.userId !== myId && e.points > myPoints)
    .sort((a, b) => a.points - b.points)[0];
  if (!above) return null;
  return { name: above.displayName, gap: above.points - myPoints + 1 };
}

export default function Home() {
  const { board, me, loading, error, reload } = useWeeklyBoard();
  const { workouts } = useWorkoutHistory();

  if (loading) {
    return (
      <SafeAreaView style={[styles.safe, styles.center]}>
        <ActivityIndicator color={colors.accent} size="large" />
      </SafeAreaView>
    );
  }

  if (error || !board || !me) {
    return (
      <SafeAreaView style={[styles.safe, styles.center, { padding: spacing.lg, gap: spacing.md }]}>
        <Text style={styles.sectionTitle}>{"Couldn't load your dashboard"}</Text>
        <Text style={styles.muted}>{error}</Text>
        <View style={{ alignSelf: "stretch" }}>
          <Button title="Try again" onPress={reload} />
        </View>
      </SafeAreaView>
    );
  }

  const target = nextTarget(board, me.points, me.userId);
  const topThree = board.entries.filter((e) => e.points > 0).slice(0, 3);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={false} onRefresh={reload} tintColor={colors.accent} />}
      >
        {/* Greeting */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.muted}>{greeting()},</Text>
            <Text style={styles.name} numberOfLines={1}>
              {me.username}
            </Text>
          </View>
          <Pressable onPress={() => router.push("/profile")} accessibilityLabel="Open profile">
            <Avatar name={me.username} size={48} />
          </Pressable>
        </View>

        <View style={styles.weekRow}>
          <Text style={styles.muted}>{weekLabel(board.weekStart)}</Text>
          <View style={styles.pill}>
            <Text style={styles.pillText}>{resetCountdown(board.weekStart)}</Text>
          </View>
        </View>

        {/* This week's numbers */}
        <View style={styles.statRow}>
          <StatCard label="Rank" value={me.rank ? `#${me.rank}` : "—"} />
          <StatCard label="Points" value={me.points.toLocaleString()} highlight />
          <StatCard label="Workouts" value={String(me.workouts)} />
        </View>

        {/* The next action */}
        <View style={styles.cta}>
          <Text style={styles.ctaTitle}>
            {me.points === 0
              ? "You're not on the board yet"
              : target
                ? `${target.gap} pts to pass ${target.name}`
                : "You're in first place"}
          </Text>
          <Text style={styles.ctaBody}>
            {me.points === 0
              ? "Log one workout this week and you'll show up on the leaderboard."
              : target
                ? "One more workout could do it. You can earn up to 300 points a day."
                : "Keep logging to stay ahead. The board resets Monday."}
          </Text>
          <Button title="Log a workout" onPress={() => router.push("/log-workout")} />
        </View>

        {/* Leaderboard preview */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Top this week</Text>
          <Text style={styles.link} onPress={() => router.push("/leaderboard")}>
            See all
          </Text>
        </View>

        {topThree.length === 0 ? (
          <Text style={styles.muted}>Nobody has logged a workout yet this week. Be the first.</Text>
        ) : (
          <View style={{ gap: spacing.sm }}>
            {topThree.map((entry) => {
              const isMe = entry.userId === me.userId;
              return (
                <View key={entry.userId} style={[styles.row, isMe && styles.rowMe]}>
                  <Text style={[styles.rank, isMe && styles.onAccent]}>{entry.rank}</Text>
                  <Avatar name={entry.displayName} size={34} />
                  <Text style={[styles.rowName, isMe && styles.onAccent]} numberOfLines={1}>
                    {isMe ? "You" : entry.displayName}
                  </Text>
                  <Text style={[styles.rowPoints, isMe && styles.onAccent]}>
                    {entry.points.toLocaleString()}
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        {/* Recent workouts (saved on this device) */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your recent workouts</Text>
          {workouts.length > 0 && (
            <Text style={styles.link} onPress={() => router.push("/history")}>
              See all
            </Text>
          )}
        </View>
        {workouts.length === 0 ? (
          <Text style={styles.muted}>Workouts you log on this device will show up here.</Text>
        ) : (
          <View style={{ gap: spacing.sm }}>
            {workouts.slice(0, 3).map((workout) => (
              <WorkoutRow key={workout.id} workout={workout} />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  center: { alignItems: "center", justifyContent: "center" },
  container: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl },

  header: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  name: { color: colors.text, fontSize: fontSize.title, fontWeight: "900" },
  muted: { color: colors.textMuted, fontSize: fontSize.body },
  weekRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm, marginTop: -spacing.sm },
  pill: {
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
  },
  pillText: { color: colors.accent, fontSize: 12, fontWeight: "700" },

  statRow: { flexDirection: "row", gap: spacing.sm },

  cta: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.lg,
    padding: spacing.lg - 4,
    gap: spacing.sm + 2,
  },
  ctaTitle: { color: colors.text, fontSize: fontSize.large, fontWeight: "900" },
  ctaBody: { color: colors.textMuted, fontSize: fontSize.body - 1, lineHeight: 21, marginBottom: spacing.xs },

  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  sectionTitle: { color: colors.text, fontSize: fontSize.large, fontWeight: "800" },
  link: { color: colors.accent, fontWeight: "700", fontSize: fontSize.body - 1 },

  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
  },
  rowMe: { backgroundColor: colors.accent },
  rank: { color: colors.textMuted, width: 18, fontWeight: "800", fontSize: fontSize.body },
  rowName: { flex: 1, color: colors.text, fontWeight: "700", fontSize: fontSize.body },
  rowPoints: { color: colors.text, fontWeight: "900", fontSize: fontSize.body + 1 },
  onAccent: { color: colors.accentText },
});
