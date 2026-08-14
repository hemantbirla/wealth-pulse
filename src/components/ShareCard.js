import { View, Text, StyleSheet, Modal, Pressable, Share } from "react-native";
import { colors, typography, spacing, radius } from "../theme/theme";
import PulseRing from "./PulseRing";

export default function ShareCard({
  visible,
  onClose,
  pulse,
  allocation,
  streak,
  ringColor,
}) {
  const handleShare = async () => {
    // RN's built-in Share module — no extra native package needed.
    // On Android this opens the system share sheet (WhatsApp, SMS, etc).
    try {
      await Share.share({
        message:
          `My Wealth Pulse: ${pulse.score}/100 — ${pulse.label} 🟢\n` +
          `Stocks ${allocation.stocks}% · FD ${allocation.fd}% · Gold ${allocation.gold}%\n` +
          `${streak > 0 ? `${streak} day streak 🔥\n` : ""}` +
          `Check your own diversification on BlinkMoney.`,
      });
    } catch (e) {
      // Share sheet dismissed or failed silently — not worth surfacing
      // an error UI for a cancelled share, so we just let it drop.
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Pressable style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeText}>✕</Text>
          </Pressable>

          <Text style={styles.cardTitle}>My Wealth Pulse</Text>
          <PulseRing
            score={pulse.score}
            label={pulse.label}
            color={ringColor}
          />

          <View style={styles.breakdown}>
            <Text style={styles.breakdownText}>
              Stocks {allocation.stocks}% · FD {allocation.fd}% · Gold{" "}
              {allocation.gold}%
            </Text>
            {streak > 0 && (
              <Text style={styles.streakText}>🔥 {streak} day streak</Text>
            )}
          </View>

          <Pressable style={styles.shareButton} onPress={handleShare}>
            <Text style={styles.shareButtonText}>Share my pulse</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: "flex-end",
  },
  card: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.lg,
    alignItems: "center",
    paddingBottom: spacing.xl,
  },
  closeButton: {
    alignSelf: "flex-end",
    padding: spacing.xs,
  },
  closeText: { ...typography.h2, color: colors.textSecondary },
  cardTitle: {
    ...typography.h1,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  breakdown: {
    alignItems: "center",
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  breakdownText: { ...typography.body, color: colors.textSecondary },
  streakText: {
    ...typography.bodyMedium,
    color: colors.lime,
    marginTop: spacing.xs,
  },
  shareButton: {
    width: "100%",
    backgroundColor: colors.lime,
    paddingVertical: 16,
    borderRadius: radius.pill,
    alignItems: "center",
  },
  shareButtonText: { ...typography.bodyMedium, color: colors.textOnLime },
});
