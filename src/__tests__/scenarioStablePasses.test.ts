import { describe, expect, test } from 'vitest';

import {
  bucketFor,
  netAmount,
  nextRetryDelay,
  riskScore,
  samplePayments,
} from '../flakeScenarios';

/**
 * SCENARIO 1 — the control group.
 *
 * Pure functions: no clock, no randomness, no shared state. These must pass on every attempt, in
 * any order, forever.
 *
 * Expected on the docket: NOTHING. If any of these ever appears, the detector has produced a false
 * positive, which is a far more serious result than a missed flake — it means Pulse would
 * quarantine a healthy test and silently stop running it.
 */
describe('scenario: stable passes (control group)', () => {
  test.each([
    [100, 0.025, 97.5],
    [250, 0.025, 243.75],
    [80, 0.025, 78],
    [40, 0.025, 39],
    [19.99, 0.1, 17.99],
    [5, 0, 5],
    [500, 0.2, 400],
  ])('netAmount(%d, %d) = %d', (amount, fee, expected) => {
    expect(netAmount(amount, fee)).toBe(expected);
  });

  test.each([
    [samplePayments[0], 1],
    [samplePayments[1], 16],
    [samplePayments[2], 36],
    [samplePayments[3], 42],
  ])('riskScore is deterministic for %s', (payment, expected) => {
    expect(riskScore(payment)).toBe(expected);
  });

  test.each([
    [0, 'clear'],
    [11, 'clear'],
    [12, 'watch'],
    [29, 'watch'],
    [30, 'high'],
    [42, 'high'],
  ])('bucketFor(%d) = %s', (score, expected) => {
    expect(bucketFor(score)).toBe(expected);
  });

  test.each([
    [0, 1],
    [3, 8],
    [5, 32],
    [8, 60],
  ])('nextRetryDelay(%d) clamps to %d', (retries, expected) => {
    expect(nextRetryDelay(retries)).toBe(expected);
  });
});
