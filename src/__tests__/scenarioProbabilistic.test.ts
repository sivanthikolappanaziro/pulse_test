import { describe, expect, test } from 'vitest';

import { probabilisticEnabled, unstableRoll } from '../flakeScenarios';

/**
 * SCENARIO 6 — genuinely probabilistic flakes. OPT-IN: PULSE_FIXTURE_PROBABILISTIC=1
 *
 * Every other scenario is deterministic, which is right for validating the VERDICT but useless for
 * validating the SCORE. `flake_stats` computes a fail rate, a retry-recovery rate and a 14-day
 * trend — and those need genuine variance across runs to produce anything but 0 or 1.
 *
 * Each case has a different failure probability, so after a dozen runs the docket should show a
 * SPREAD of scores and rank them accordingly. That spread is the thing to look at: before Prototype
 * A every row displayed the same 0.9, and the column carried no information at all.
 *
 * Kept opt-in because non-deterministic tests in a fixture repo are a nuisance by default.
 *
 * Expected once enabled, over ~10 runs:
 *   near-always-fails  high score, "worsening" or "steady" trend
 *   coin-flip          mid score
 *   rarely-fails       low score, damped further while runs_seen < 5
 */
describe.skipIf(!probabilisticEnabled)('scenario: probabilistic flakes', () => {
  test.each([
    ['near-always-fails', 90],
    ['fails-often', 70],
    ['coin-flip', 50],
    ['fails-sometimes', 30],
    ['rarely-fails', 10],
  ])('%s (%d%% failure rate)', (_name, failPercent) => {
    expect(unstableRoll(failPercent)).toBe(true);
  });
});
