import AsyncStorage from "@react-native-async-storage/async-storage";

const KEYS = {
  ALLOCATION: "wealthPulse:allocation",
  STREAK: "wealthPulse:streak",
  LAST_CHECKIN: "wealthPulse:lastCheckIn",
  BEST_SCORE: "wealthPulse:bestScore",
};

function todayStamp() {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}

function daysBetween(a, b) {
  const d1 = new Date(a + "T00:00:00");
  const d2 = new Date(b + "T00:00:00");
  return Math.round((d2 - d1) / 86400000);
}

export async function loadState() {
  try {
    const [allocationRaw, streakRaw, lastCheckIn, bestScoreRaw] =
      await Promise.all([
        AsyncStorage.getItem(KEYS.ALLOCATION),
        AsyncStorage.getItem(KEYS.STREAK),
        AsyncStorage.getItem(KEYS.LAST_CHECKIN),
        AsyncStorage.getItem(KEYS.BEST_SCORE),
      ]);

    return {
      allocation: allocationRaw ? JSON.parse(allocationRaw) : null,
      streak: streakRaw ? parseInt(streakRaw, 10) : 0,
      lastCheckIn: lastCheckIn || null,
      bestScore: bestScoreRaw ? parseInt(bestScoreRaw, 10) : 0,
      checkedInToday: lastCheckIn === todayStamp(),
    };
  } catch (e) {
    // Surface as "first time" state rather than crashing the app.
    return {
      allocation: null,
      streak: 0,
      lastCheckIn: null,
      bestScore: 0,
      checkedInToday: false,
      loadError: true,
    };
  }
}

export async function saveAllocation(allocation) {
  try {
    await AsyncStorage.setItem(KEYS.ALLOCATION, JSON.stringify(allocation));
    return true;
  } catch (e) {
    return false;
  }
}

// Called when user taps "Lock in today's pulse". Returns the updated streak info.
export async function checkIn(score) {
  try {
    const today = todayStamp();
    const [lastCheckIn, streakRaw, bestScoreRaw] = await Promise.all([
      AsyncStorage.getItem(KEYS.LAST_CHECKIN),
      AsyncStorage.getItem(KEYS.STREAK),
      AsyncStorage.getItem(KEYS.BEST_SCORE),
    ]);

    if (lastCheckIn === today) {
      // Already checked in today — no double counting.
      return {
        streak: streakRaw ? parseInt(streakRaw, 10) : 1,
        bestScore: bestScoreRaw ? parseInt(bestScoreRaw, 10) : score,
        alreadyCheckedIn: true,
      };
    }

    let newStreak = 1;
    if (lastCheckIn) {
      const gap = daysBetween(lastCheckIn, today);
      newStreak = gap === 1 ? (streakRaw ? parseInt(streakRaw, 10) : 0) + 1 : 1;
    }

    const bestScore = Math.max(
      bestScoreRaw ? parseInt(bestScoreRaw, 10) : 0,
      score,
    );

    await Promise.all([
      AsyncStorage.setItem(KEYS.LAST_CHECKIN, today),
      AsyncStorage.setItem(KEYS.STREAK, String(newStreak)),
      AsyncStorage.setItem(KEYS.BEST_SCORE, String(bestScore)),
    ]);

    return { streak: newStreak, bestScore, alreadyCheckedIn: false };
  } catch (e) {
    return {
      streak: 0,
      bestScore: score,
      alreadyCheckedIn: false,
      error: true,
    };
  }
}

export async function resetAll() {
  try {
    await AsyncStorage.multiRemove(Object.values(KEYS));
    return true;
  } catch (e) {
    return false;
  }
}
