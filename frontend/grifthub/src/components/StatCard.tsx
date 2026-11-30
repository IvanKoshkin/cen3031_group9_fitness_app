import { StyleSheet, Text, View } from "react-native";

import { colors, fontSize, radius, spacing } from "@/constants/theme";

// One number with a small label above it, like "RANK  #4".
// Put a few in a row: <View style={{ flexDirection: "row", gap: 8 }}>...</View>
//
// Usage:
//   <StatCard label="Points" value="388" highlight />

export function StatCard({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label.toUpperCase()}</Text>
      <Text style={[styles.value, highlight && styles.highlight]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1, // cards in a row share the width equally
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm + 4,
    gap: spacing.xs,
  },
  label: { color: colors.textMuted, fontSize: 11, fontWeight: "800", letterSpacing: 1.2 },
  value: { color: colors.text, fontSize: fontSize.title, fontWeight: "900" },
  highlight: { color: colors.accent },
});
