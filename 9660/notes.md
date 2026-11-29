# Task 9660 - Diamonds match, what broke while playing

Desktop Chrome, two passes, `window.onerror` and `unhandledrejection` both hooked.
**Zero JavaScript errors were thrown in either pass.**

Findings, each reproducible in under a minute:

1. **"Start level 1" gives no state feedback.** Click it and the button label does
   not change, no counter appears, no level indicator updates. A player cannot tell
   whether the click registered except by the state it does not show.
2. **Smash does not count.** Clicking Smash five times in a row leaves the counter
   at its original value; there is no debounce reason for it, the number simply
   never moves.
3. **A disabled button shows a truncated label**: `Collecting automatically a`,
   cut mid-word, because the label overflows its box instead of wrapping.
4. **"🔀 0.05💎" appears with no balance anywhere on screen** - the player is shown
   a cost without ever being shown what they hold.
5. **Canvas is 450x450 but laid out at 385x385 CSS pixels**, no responsive rule, so
   the render is scaled down by the browser and gets soft on a 1x display.
