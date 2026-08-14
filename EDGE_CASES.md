# Wealth Pulse — Edge Cases & Design Decisions

## Handled (bugs fixed / defended against)

1. **First-time user, no saved data** — app seeds the ideal 60/25/15 split
   and shows "Set your first daily SIP split" instead of assuming a returning
   user. This is the app's explicit empty state.
2. **AsyncStorage read failure** (corrupted data, storage permission issue) —
   caught, surfaces a dedicated error screen with a "Try again" retry button
   rather than crashing or showing a broken UI.
3. **AsyncStorage write failure on check-in** — if saving the streak fails,
   the user sees a non-blocking inline message rather than silently losing
   their streak with no explanation.
4. **Double-tap on "Lock in"** — guarded with an `isSaving` flag so a fast
   double-tap can't fire two concurrent saves or double-increment the streak.
5. **Slider rounding drift** — the rebalance algorithm assigns the _last_
   asset the exact remainder (`100 - sum of others`) rather than a rounded
   share, so the three sliders are mathematically guaranteed to always sum
   to exactly 100, with no cumulative drift from repeated rounding.
6. **Two sliders at 0% simultaneously** — the rebalance math divides by the
   sum of the other two allocations; if both are 0, it falls back to an even
   split instead of dividing by zero.
7. **Ring animation jitter during fast drags** — original 900ms animation
   caused visible stutter when many `onValueChange` events fired in quick
   succession. Shortened to 300ms so each new animation smoothly interrupts
   the last instead of visibly fighting it.
8. **Small/older Android screens** — the pulse ring's fixed 220px size would
   overflow on narrow devices. It now scales down based on `Dimensions`,
   capped at 220px on normal phones.
9. **Variable Android status bar height** — notches, punch-hole cameras, and
   gesture bars all report different heights. Top padding is computed from
   `StatusBar.currentHeight` instead of a hardcoded guess, so the header
   never sits under the status bar on any device.
10. **Share sheet dismissed/cancelled** — wrapped in try/catch; a cancelled
    native share doesn't throw an error UI, it just quietly does nothing,
    matching what users expect from cancelling a share.
11. **App works fully offline** — no network calls anywhere in the feature,
    so there's no network-error state to design for; this was a deliberate
    scope decision, not an oversight.

## Intentional design decisions (not bugs)

12. **Score floor at 4, not 0** — even a maximally unbalanced allocation
    shows "4" rather than "0". A literal zero reads as broken/empty rather
    than "very bad," which undermines the gamification framing.
13. **Draft allocation isn't saved until "Lock in" is tapped** — if the user
    backgrounds or force-quits the app mid-drag without locking in, their
    unsaved slider changes are discarded and the last locked-in allocation
    reloads. This mirrors "no unsaved changes persist silently" — an
    allocation only counts once the user explicitly confirms it.
14. **Streak logic is device-local, not server-verified** — since this is a
    frontend-only prototype with no backend, the streak trusts the device's
    system clock. A user could inflate their streak by manually changing
    their device date. In a real BlinkMoney build this would be server-side
    validated against a trusted timestamp; flagged here as a known
    limitation of the prototype's scope, not something silently ignored.

## Considered, not fixed (documented trade-off)

15. **Multi-day-gap streak reset** — if a user skips more than one day, the
    streak resets to 1 rather than partially decaying. This mirrors common
    streak mechanics (Duolingo-style) rather than inventing a softer decay
    curve, to keep scope tight for the assignment window.
16. **No landscape-specific layout** — the app is portrait-first; landscape
    isn't explicitly optimized, though flexbox layout means it doesn't
    visually break, just isn't tuned for it.
