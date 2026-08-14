// Theme tokens derived from BlinkMoney's brand (blinkmoney.in):
// signature lime-green accent, dark "liquid wealth" surfaces,
// and the Save(green) / Grow(yellow) / Borrow(gray) loop palette.

export const colors = {
  // Brand
  lime: "#9FE870",
  limeDim: "#7FD14F",
  limeGlow: "rgba(159, 232, 112, 0.18)",

  // Loop colors (Save / Grow / Borrow)
  save: "#9FE870",
  grow: "#F4C95D",
  borrow: "#8A93A6",

  // Surfaces
  bg: "#0B0F0C",
  surface: "#141A15",
  surfaceRaised: "#1B231C",
  surfaceBorder: "#232B24",

  // Text
  textPrimary: "#F5F7F3",
  textSecondary: "#A6B0A8",
  textTertiary: "#6E786F",
  textOnLime: "#0B0F0C",

  // Status
  success: "#9FE870",
  warning: "#F4C95D",
  danger: "#E8776A",

  overlay: "rgba(6, 9, 6, 0.72)",
};

export const typography = {
  hero: { fontSize: 34, fontWeight: "700", letterSpacing: -0.5 },
  h1: { fontSize: 26, fontWeight: "700", letterSpacing: -0.3 },
  h2: { fontSize: 20, fontWeight: "600" },
  body: { fontSize: 15, fontWeight: "400" },
  bodyMedium: { fontSize: 15, fontWeight: "600" },
  caption: { fontSize: 13, fontWeight: "400" },
  captionMedium: { fontSize: 13, fontWeight: "600" },
  tiny: { fontSize: 11, fontWeight: "600", letterSpacing: 0.5 },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 10,
  md: 16,
  lg: 24,
  pill: 999,
};
