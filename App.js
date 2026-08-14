import { StatusBar } from "expo-status-bar";
import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Platform,
  StatusBar as RNStatusBar,
} from "react-native";
import * as Haptics from "expo-haptics";
import { colors, typography, spacing, radius } from "./src/theme/theme";
import PulseRing from "./src/components/PulseRing";
import AllocationSlider from "./src/components/AllocationSlider";
import StreakBadge from "./src/components/StreakBadge";
import ShareCard from "./src/components/ShareCard";
import {
  ASSETS,
  computePulse,
  rebalance,
  toneColor,
  IDEAL_ALLOCATION,
} from "./src/utils/pulseEngine";
import { loadState, saveAllocation, checkIn } from "./src/utils/storage";

// Android's status bar height varies by device (notches, punch-holes,
// gesture bars all differ). RNStatusBar.currentHeight gives the real
// measurement instead of guessing a fixed number. iOS reports 0 here
// because it uses safe-area insets differently, so we fall back to a
// sane constant on iOS.
const TOP_PADDING =
  Platform.OS === "android" ? (RNStatusBar.currentHeight || 24) + 24 : 60;

// App-level status: this is the "loading / empty / error / success" state
// machine the assignment explicitly asks for. Everything renders based
// on this single variable, so there's exactly one source of truth for
// "what should the screen look like right now."
const STATUS = { LOADING: "loading", ERROR: "error", READY: "ready" };

export default function App() {
  const [status, setStatus] = useState(STATUS.LOADING);
  const [allocation, setAllocation] = useState(IDEAL_ALLOCATION);
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [streak, setStreak] = useState(0);
  const [checkedInToday, setCheckedInToday] = useState(false);
  const [justLockedIn, setJustLockedIn] = useState(false);
  const [showShareCard, setShowShareCard] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);

  // Runs once on mount — the RN equivalent of an initial data fetch.
  const bootstrap = useCallback(async () => {
    setStatus(STATUS.LOADING);
    const saved = await loadState();

    if (saved.loadError) {
      setStatus(STATUS.ERROR);
      return;
    }

    if (saved.allocation) {
      setAllocation(saved.allocation);
      setIsFirstTime(false);
    } else {
      // No saved data yet — this is the "empty state": we still show
      // the feature (seeded with the ideal split) but flag it so the
      // copy can say "set your first pulse" instead of "welcome back."
      setIsFirstTime(true);
    }

    setStreak(saved.streak);
    setCheckedInToday(saved.checkedInToday);
    setStatus(STATUS.READY);
  }, []);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const pulse = useMemo(() => computePulse(allocation), [allocation]);
  const ringColor = toneColor(pulse.tone, colors);

  const lastHapticRef = useRef({ stocks: 60, fd: 25, gold: 15 });

  const handleChange = (key, value) => {
    setAllocation((prev) => {
      const next = rebalance(prev, key, value);
      // Light haptic tick each time the dragged slider crosses a 10%
      // boundary — gives tactile feedback during the drag without
      // firing on every single 1% step, which would feel like buzzing.
      const last = lastHapticRef.current[key] ?? 0;
      if (Math.floor(next[key] / 10) !== Math.floor(last / 10)) {
        Haptics.selectionAsync();
      }
      lastHapticRef.current = next;
      return next;
    });
    setJustLockedIn(false);
  };

  const handleLockIn = async () => {
    // Guards against a double-tap firing two saves/streak-increments
    // before the first async call resolves.
    if (isSaving) return;
    setIsSaving(true);
    setSaveError(false);

    const savedOk = await saveAllocation(allocation);
    const result = await checkIn(pulse.score);

    if (!savedOk || result.error) {
      // Don't block the UI over this — the user's interaction still
      // "worked" from their perspective — but tell them their streak
      // may not have actually persisted, since silently losing it is worse.
      setSaveError(true);
      setIsSaving(false);
      return;
    }

    setStreak(result.streak);
    setCheckedInToday(true);
    setIsFirstTime(false);
    setJustLockedIn(true);
    setIsSaving(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowShareCard(true);
  };

  // ---- LOADING STATE ----
  if (status === STATUS.LOADING) {
    return (
      <View style={[styles.container, styles.centered]}>
        <StatusBar style="light" />
        <ActivityIndicator size="large" color={colors.lime} />
        <Text style={styles.loadingText}>Loading your pulse…</Text>
      </View>
    );
  }

  // ---- ERROR STATE ----
  if (status === STATUS.ERROR) {
    return (
      <View style={[styles.container, styles.centered]}>
        <StatusBar style="light" />
        <Text style={styles.errorEmoji}>⚠️</Text>
        <Text style={styles.errorTitle}>Couldn't load your data</Text>
        <Text style={styles.errorSubtitle}>
          Check your device storage and try again.
        </Text>
        <Pressable style={styles.retryButton} onPress={bootstrap}>
          <Text style={styles.retryText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  // ---- SUCCESS STATE (main content) ----
  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.heading}>Wealth Pulse</Text>
        <Text style={styles.subheading}>
          {isFirstTime
            ? "Set your first daily SIP split"
            : "Balance today's SIP across your assets"}
        </Text>

        <StreakBadge streak={streak} checkedInToday={checkedInToday} />

        <PulseRing score={pulse.score} label={pulse.label} color={ringColor} />
        <Text style={styles.message}>{pulse.message}</Text>

        <View style={styles.sliders}>
          {ASSETS.map((asset) => (
            <AllocationSlider
              key={asset.key}
              label={asset.label}
              desc={asset.desc}
              color={asset.color}
              value={allocation[asset.key]}
              onChange={(v) => handleChange(asset.key, v)}
            />
          ))}
        </View>

        <Pressable
          style={[
            styles.lockButton,
            justLockedIn && styles.lockButtonDone,
            isSaving && styles.lockButtonSaving,
          ]}
          onPress={handleLockIn}
          disabled={isSaving}
        >
          <Text style={styles.lockButtonText}>
            {isSaving
              ? "Saving…"
              : justLockedIn
                ? "✓ Pulse locked in for today"
                : checkedInToday
                  ? "Update today's pulse"
                  : "Lock in today's pulse"}
          </Text>
        </Pressable>
        {saveError && (
          <Text style={styles.saveErrorText}>
            Couldn't save — check your device storage and try again.
          </Text>
        )}
      </ScrollView>

      <ShareCard
        visible={showShareCard}
        onClose={() => setShowShareCard(false)}
        pulse={pulse}
        allocation={allocation}
        streak={streak}
        ringColor={ringColor}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  centered: {
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.lg,
  },
  scroll: {
    padding: spacing.lg,
    alignItems: "center",
    paddingTop: TOP_PADDING,
    paddingBottom: 60,
  },
  heading: { ...typography.h1, color: colors.textPrimary },
  subheading: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    textAlign: "center",
  },
  message: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: spacing.md,
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  sliders: { width: "100%" },
  loadingText: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  errorEmoji: { fontSize: 40, marginBottom: spacing.sm },
  errorTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  errorSubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center",
    marginBottom: spacing.lg,
  },
  retryButton: {
    backgroundColor: colors.surfaceRaised,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  retryText: { ...typography.bodyMedium, color: colors.textPrimary },
  lockButton: {
    width: "100%",
    backgroundColor: colors.lime,
    paddingVertical: 16,
    borderRadius: radius.pill,
    alignItems: "center",
    marginTop: spacing.md,
  },
  lockButtonDone: { backgroundColor: colors.surfaceRaised },
  lockButtonSaving: { opacity: 0.6 },
  lockButtonText: { ...typography.bodyMedium, color: colors.textOnLime },
  saveErrorText: {
    ...typography.caption,
    color: colors.danger,
    textAlign: "center",
    marginTop: spacing.sm,
  },
});
