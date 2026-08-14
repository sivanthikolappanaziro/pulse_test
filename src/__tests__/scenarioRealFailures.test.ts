import { describe, expect, test } from 'vitest';

import { bucketFor, netAmount, riskScore, samplePayments, skipFailing } from '../flakeScenarios';

/**
 * SCENARIO 5 — deterministic REAL failures.
 *
 * These fail identically on every attempt, including all retry rounds. That is the definition of
 * REAL: the retry loop cannot rescue them, so they are genuine regressions and must block.
 *
 * Expected:
 *   verdict   fail_real (when attributed to the change) or pass (when the baseline says inherited)
 *   labels    REAL, confidence 0.9
 *   docket    ABSENT — the docket lists FLAKE only. Real failures show in the "Real failures" tile.
 *
 * That last point is the important assertion: a REAL failure must NOT be quarantinable from the
 * docket, because quarantining a genuine regression is how a bug reaches production.
 *
 * Set PULSE_FIXTURE_SKIP_FAILING=1 for a green run.
 */
describe.skipIf(skipFailing)('scenario: deterministic REAL failures', () => {
  test('netAmount is asserted against a wrong expected value', () => {
    // 100 - 2.5% = 97.5, not 95. Fails identically every time.
    expect(netAmount(100, 0.025)).toBe(95);
  });

  test('riskScore is asserted against a wrong expected value', () => {
    // p-2 scores 16 (7 retry + 4 bank + 5 new). Asserting 12 always fails.
    expect(riskScore(samplePayments[1])).toBe(12);
  });

  test('bucket boundary is asserted one step off', () => {
    // 30 is the 'high' boundary, not 'watch'.
    expect(bucketFor(30)).toBe('watch');
  });

  test('a missing property is read as if present', () => {
    const summary = { total: 470 } as Record<string, number>;
    // Undefined, never 470. A shape error rather than an arithmetic one, so the failure text
    // differs from the cases above — useful for checking the docket does not merge unlike causes.
    expect(summary.netTotal).toBe(470);
  });
});
