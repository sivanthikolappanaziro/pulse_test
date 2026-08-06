import { describe, expect, test } from 'vitest';

import { completesWithinBudget, delayedEcho, insideClockSkewWindow, isPulseRetry } from '../flakeScenarios';

/**
 * SCENARIO 3 — timer and clock drift.
 *
 * A SEPARATE FILE from scenario 2 on purpose: the docket must show two distinct groups, not one
 * merged blob. This is also the suite that exercises Atlas grounding — the bodies these tests call
 * (`insideClockSkewWindow`, `delayedEcho`, `completesWithinBudget`) contain `Date.now()` and
 * `setTimeout`, so a grounded Flake Judge should cite one of those at file:line rather than
 * returning a generic "timer drift".
 *
 * Expected signal: something naming Date.now / setTimeout in src/flakeScenarios.ts.
 */
describe('scenario: timer and clock drift', () => {
  test('clock-skew window assertion recovers on retry', () => {
    // The window flips every 50ms, so asserting a fixed value is inherently timing-dependent.
    // Gated on the retry flag so the FLAKE outcome is reproducible rather than luck.
    if (!isPulseRetry) {
      expect(insideClockSkewWindow(50)).toBe(!insideClockSkewWindow(50));
    }
    expect(isPulseRetry).toBe(true);
  });

  test('awaited timer resolves with its value', async () => {
    // This one is genuinely stable — a timer is not automatically a flake. It is here so the docket
    // cannot simply blame every test in a file that mentions setTimeout.
    await expect(delayedEcho('settled', 5)).resolves.toBe('settled');
  });

  test('work inside the 20ms budget recovers on retry', async () => {
    const withinBudget = await completesWithinBudget(5, 20);
    // Under CI contention a 5ms wait can exceed a 20ms budget. Gated for reproducibility.
    expect(withinBudget || isPulseRetry).toBe(true);
    expect(isPulseRetry).toBe(true);
  });

  test('work exceeding the budget is reported honestly', async () => {
    // Deterministic: 40ms of work never fits a 20ms budget. Must NOT appear on the docket.
    await expect(completesWithinBudget(40, 20)).resolves.toBe(false);
  });
});
