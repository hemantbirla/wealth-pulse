import { View, Text, StyleSheet } from "react-native";
import { colors, typography, radius, spacing } from "../theme/theme";

export default function StreakBadge({ streak, checkedInToday }) {
  if (streak === 0) {
    return (
      <View style={[styles.badge, styles.neutral]}>
        <Text style={styles.text}>Lock in today's pulse to start a streak</Text>
      </View>
    );
  }

  return (
    <View
      style={[styles.badge, checkedInToday ? styles.active : styles.neutral]}
    >
      <Text style={styles.fire}>🔥</Text>
      <Text style={styles.text}>
        {streak} day{streak > 1 ? "s" : ""} streak
        {checkedInToday
          ? " — checked in today"
          : " — check in today to keep it"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    marginBottom: spacing.md,
  },
  active: { backgroundColor: "rgba(159, 232, 112, 0.14)" },
  neutral: { backgroundColor: colors.surfaceRaised },
  fire: { fontSize: 14 },
  text: { ...typography.captionMedium, color: colors.textSecondary },
});
