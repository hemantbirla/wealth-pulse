// Wealth Pulse scoring engine.
//
// BlinkMoney auto-invests daily SIPs across Stocks + FD + Gold.
// We gamify diversification: how close is the user's chosen split
// to an expert-recommended balanced allocation? That closeness,
// expressed as a 0-100 "pulse", is the whole feature.

export const IDEAL_ALLOCATION = { stocks: 60, fd: 25, gold: 15 };

export const ASSETS = [
  { key: "stocks", label: "Stocks", color: "#9FE870", desc: "Growth engine" },
  { key: "fd", label: "FD", color: "#8A93A6", desc: "Stability anchor" },
  { key: "gold", label: "Gold", color: "#F4C95D", desc: "Inflation shield" },
];

export function clampAllocation(allocation) {
  // Ensures the three sliders always sum to exactly 100.
  const keys = Object.keys(allocation);
  const sum = keys.reduce((s, k) => s + allocation[k], 0);
  if (sum === 100) return allocation;
  const diff = 100 - sum;
  const largest = keys.reduce((a, b) =>
    allocation[a] > allocation[b] ? a : b,
  );
  return { ...allocation, [largest]: allocation[largest] + diff };
}

// Called whenever one slider moves. `changedKey` gets exactly `newValue`;
// the other two absorb the difference, split between them in proportion
// to their current sizes (so a 70/30 split between FD/Gold stays roughly
// 70/30 as they shrink, rather than snapping to 50/50).
export function rebalance(allocation, changedKey, newValue) {
  const clamped = Math.max(0, Math.min(100, Math.round(newValue)));
  const otherKeys = Object.keys(allocation).filter((k) => k !== changedKey);
  const remaining = 100 - clamped;
  const otherSum = otherKeys.reduce((s, k) => s + allocation[k], 0);

  const next = { ...allocation, [changedKey]: clamped };

  if (otherSum === 0) {
    // Both others are at 0 — split the remainder evenly rather than /0.
    const share = Math.floor(remaining / otherKeys.length);
    otherKeys.forEach((k, i) => {
      next[k] =
        i === otherKeys.length - 1
          ? remaining - share * (otherKeys.length - 1)
          : share;
    });
  } else {
    let assigned = 0;
    otherKeys.forEach((k, i) => {
      if (i === otherKeys.length - 1) {
        // Last one absorbs any rounding remainder so the total is exact.
        next[k] = remaining - assigned;
      } else {
        const share = Math.round((allocation[k] / otherSum) * remaining);
        next[k] = share;
        assigned += share;
      }
    });
  }

  return next;
}

export function computePulse(allocation) {
  const deviation =
    Math.abs(allocation.stocks - IDEAL_ALLOCATION.stocks) +
    Math.abs(allocation.fd - IDEAL_ALLOCATION.fd) +
    Math.abs(allocation.gold - IDEAL_ALLOCATION.gold);

  // Max possible deviation is 200 (fully concentrated in the "wrong" asset).
  // Convert to a 0-100 score, biased so small deviations barely hurt.
  const raw = 100 - deviation * 0.62;
  const score = Math.max(4, Math.min(100, Math.round(raw)));

  let tone, label, message;

  if (allocation.gold < 5 && allocation.stocks > 70) {
    tone = "warning";
    label = "Under-protected";
    message =
      "No inflation shield. A little gold goes a long way over decades.";
  } else if (allocation.fd > 60) {
    tone = "warning";
    label = "Stability-heavy";
    message = "You're playing it very safe — inflation is quietly winning.";
  } else if (allocation.stocks > 75) {
    tone = "warning";
    label = "Growth-tilted";
    message = "High growth, high swings. Great if you can stomach the dips.";
  } else if (score >= 85) {
    tone = "success";
    label = "Balanced Builder";
    message = "This is close to what our experts run. Nicely diversified.";
  } else if (score >= 65) {
    tone = "good";
    label = "On Track";
    message = "Solid mix. A small tweak and this is expert-level.";
  } else {
    tone = "warning";
    label = "Needs Rebalancing";
    message = "Your mix is off-balance. Try nudging it toward the guide line.";
  }

  return { score, tone, label, message };
}

export function toneColor(tone, colors) {
  switch (tone) {
    case "success":
      return colors.success;
    case "good":
      return colors.grow;
    case "warning":
      return colors.danger;
    default:
      return colors.textSecondary;
  }
}
