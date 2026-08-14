# Wealth Pulse — BlinkMoney Frontend Assignment

A gamified diversification score for BlinkMoney's daily SIP, built in React Native (Expo).

**Live demo:** [add your Vercel link here]
**Target outcome:** Wealth gamification (also touches Engagement and Virality)

---

## What it is

BlinkMoney auto-invests users' daily SIPs across Stocks, FDs, and Gold. Most
users never think about _how_ that money is split — they just see one number
go up. Wealth Pulse makes that split visible, interactive, and something
worth coming back to check on.

The core loop:

1. **Allocate** — drag three sliders (Stocks / FD / Gold) that always sum to 100%.
2. **See your Pulse** — a live 0–100 score showing how close your split is to
   an expert-recommended balance, shown as an animated ring with a
   contextual label ("Balanced Builder", "Growth-tilted", "Under-protected", etc.)
3. **Lock it in** — confirming today's allocation builds a daily streak.
4. **Share it** — a shareable card opens the native share sheet so a locked-in
   pulse can be posted to WhatsApp/Instagram without being asked to.

This directly visualizes BlinkMoney's own "Save → Grow → Borrow" pitch rather
than inventing an unrelated mechanic, and gives a daily reason to open the
app beyond just checking a balance.

## Why this design

- **Diversification, not just returns** — BlinkMoney's actual differentiator
  over single-asset apps (Groww, Zerodha, bank FD apps) is spreading risk
  across asset classes. The Pulse score rewards _balance_, not just "number
  go up," which is the behavior worth reinforcing.
- **Native share over a custom capture library** — used RN's built-in `Share`
  API instead of adding `react-native-view-shot` to keep the dependency
  surface (and version-compatibility risk) as small as possible for a
  time-boxed assignment.
- **Local-only persistence** — no backend, by design, given the assignment
  scope. See "Known limitations" below for what that trades away.

## Tech stack

- **Expo SDK 54** / React Native 0.81 (chosen for the managed workflow — no
  native build tooling required to test on a device)
- **react-native-reanimated v4** — UI-thread animations for the ring fill and
  the animated score counter
- **react-native-svg** — the circular progress ring
- **@react-native-community/slider** — allocation controls
- **@react-native-async-storage/async-storage** — local persistence for
  allocation, streak, and check-in history
- **expo-haptics** — tactile feedback on slider drags and lock-in

## Running it

### On a phone (primary target)

```
npm install
npx expo start
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS).

### In a browser (reviewer convenience)

```
npm install
npx expo export --platform web
```

Serve the `dist` folder with any static host. Note: the native share sheet
behaves differently in a browser than on a real device — Chrome on Android
supports the Web Share API, desktop browsers may not show anything. The
native Android build via Expo Go is the intended experience.

## Project structure

```
App.js                          — top-level state machine (loading/error/success)
src/
  theme/theme.js                 — design tokens pulled from blinkmoney.in
  utils/
    pulseEngine.js                — pure scoring + rebalancing logic (no UI)
    storage.js                    — AsyncStorage wrapper (allocation, streak)
  components/
    PulseRing.js                  — animated SVG progress ring
    AllocationSlider.js           — single asset-class slider row
    StreakBadge.js                 — streak status pill
    ShareCard.js                   — post-lock-in share modal
```

Logic (`pulseEngine.js`, `storage.js`) is deliberately separated from UI —
both are plain functions with no React/RN dependency, so they're testable in
isolation and the scoring rule could change without touching any component.

## Edge cases considered

See `EDGE_CASES.md` for the full list (16 cases across bugs fixed, deliberate
design decisions, and documented trade-offs). Highlights:

- Sliders are mathematically guaranteed to always sum to exactly 100% (no
  rounding drift), including when two assets are simultaneously at 0%.
- First launch, storage read/write failures, and double-tap-on-submit are
  all explicitly handled with dedicated UI states rather than silently
  failing.
- Ring size adapts to small/older Android screens instead of a fixed pixel size.

## Known limitations

- **No backend** — the daily streak trusts the device's local clock and
  isn't server-verified. A production version would validate check-in
  timestamps server-side.
- **No auth/multi-user** — this is a single-device prototype; there's no
  concept of a logged-in user or synced data across devices.
- **Ideal allocation is a fixed constant** (60/25/15), not personalized to
  age, risk profile, or goals — a real version would pull this from
  BlinkMoney's actual advisory logic rather than a hardcoded target.
