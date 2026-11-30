import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { StatCard } from "@/components/StatCard";
import { colors, fontSize, radius, spacing } from "@/constants/theme";
import { useAuth } from "@/lib/auth";
import { useWeeklyBoard } from "@/lib/useWeeklyBoard";

// PROFILE TAB: who you are, how your week is going, and Log out.
//
// The backend doesn't send back your display name or email yet (it has no
// "who am I?" endpoint), so we show your username, which is what the
// leaderboard shows too.

export default function Profile() {
  const { user, signOut } = useAuth();
  const { me, loading } = useWeeklyBoard();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    await signOut();
    // signOut() marks you as logged out, and the tab layout then sends you
    // to the Welcome screen. replace() makes sure "back" can't return here.
    router.replace("/");
  }

  // Logged out (for example the login expired): offer to log back in.
  if (!user) {
    return (
      <SafeAreaView style={[styles.safe, styles.center, { padding: spacing.lg, gap: spacing.md }]}>
        <Text style={styles.name}>{"You're logged out"}</Text>
        <Text style={styles.muted}>Log in to see your stats and log workouts.</Text>
        <View style={{ alignSelf: "stretch", gap: spacing.sm }}>
          <Button title="Log in" onPress={() => router.replace("/login")} />
          <Button title="Create an account" variant="ghost" onPress={() => router.replace("/sign-up")} />
        </View>
      </SafeAreaView>
    );
  }

  // Use the freshest numbers if they've loaded, otherwise what we got at login.
  const stats = me ?? user;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Profile</Text>

        {/* Who you are */}
        <View style={styles.identity}>
          <Avatar name={user.username} size={88} ring={colors.accent} />
          <Text style={styles.name}>{user.username}</Text>
          <Text style={styles.muted}>This is the name other students see on the leaderboard.</Text>
        </View>

        {/* This week */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>This week</Text>
          {loading && <ActivityIndicator color={colors.textMuted} size="small" />}
        </View>
        <View style={styles.statRow}>
          <StatCard label="Rank" value={stats.rank ? `#${stats.rank}` : "—"} />
          <StatCard label="Points" value={stats.points.toLocaleString()} highlight />
          <StatCard label="Workouts" value={String(stats.workouts)} />
        </View>

        {/* Shortcuts */}
        <View style={styles.menu}>
          <MenuRow icon="add-circle-outline" label="Log a workout" onPress={() => router.push("/log-workout")} />
          <MenuRow icon="time-outline" label="Workout history" onPress={() => router.push("/history")} />
          <MenuRow icon="trophy-outline" label="Leaderboard" onPress={() => router.push("/leaderboard")} />
          <MenuRow icon="help-circle-outline" label="How points work" onPress={() => router.push("/how-it-works")} last />
        </View>

        <Button title="Log out" variant="ghost" onPress={handleSignOut} loading={signingOut} />
      </ScrollView>
    </SafeAreaView>
  );
}

// One tappable row in the shortcuts list.
function MenuRow({
  icon,
  label,
  onPress,
  last,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.menuRow, !last && styles.menuDivider, pressed && { opacity: 0.6 }]}
    >
      <Ionicons name={icon} size={22} color={colors.accent} />
      <Text style={styles.menuLabel}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  center: { alignItems: "center", justifyContent: "center" },
  container: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl },

  title: { color: colors.text, fontSize: fontSize.title, fontWeight: "900" },
  identity: { alignItems: "center", gap: spacing.sm },
  name: { color: colors.text, fontSize: fontSize.title - 2, fontWeight: "900", textAlign: "center" },
  muted: { color: colors.textMuted, fontSize: fontSize.small + 1, textAlign: "center" },

  sectionHeader: { flexDirection: "row", alignItems: "center", gap: spacing.sm, marginBottom: -spacing.sm },
  sectionTitle: { color: colors.text, fontSize: fontSize.large, fontWeight: "800" },
  statRow: { flexDirection: "row", gap: spacing.sm },

  menu: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  menuRow: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: spacing.md },
  menuDivider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  menuLabel: { flex: 1, color: colors.text, fontSize: fontSize.body, fontWeight: "600" },
});
