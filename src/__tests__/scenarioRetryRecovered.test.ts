import { describe, expect, test } from 'vitest';

import { isPulseRetry, nextRetryDelay, pulseRetryRound } from '../flakeScenarios';

/**
 * SCENARIO 2 — retry-recovered flakes. The primary detection path.
 *
 * Each case asserts it is running inside a Pulse RETRY. The runner only sets PULSE_TEST_RETRY on
 * retry rounds, so every case here fails its first attempt and passes on the re-run: the same
 * commit producing two different outcomes, which is precisely Pulse's definition of FLAKE.
 *
 * Expected:
 *   verdict   fail_flake_quarantined (when nothing else fails REAL)
 *   labels    FLAKE, confidence 0.93
 *   docket    ONE group for this file, six cases beneath it
 *
 * The six cases exist to exercise Prototype B's grouping: before that change these arrived as six
 * independent rows demanding six separate decisions, when they are one problem.
 */
describe('scenario: retry-recovered flakes', () => {
  test.each([
    ['clock-skew-window', 4],
    ['cache-prime-order', 8],
    ['network-jitter-path', 16],
    ['queue-race-path', 32],
    ['connection-pool-warmup', 2],
    ['lazy-index-hydration', 60],
    ['pr-flake-docket-verification', 1],
    ['branch-flake-docket-verification', 1],
  ])('%s recovers on the Pulse retry', (_name, expectedDelay) => {
    // Fails on attempt 1 (round 0), passes from round 1 onward.
    expect(isPulseRetry).toBe(true);
    // A real assertion alongside it, so the case is not purely a harness probe.
    expect(nextRetryDelay(Math.log2(expectedDelay))).toBe(expectedDelay);
  });

  test('reports which retry round recovered it', () => {
    expect(isPulseRetry).toBe(true);
    expect(pulseRetryRound).toBeGreaterThanOrEqual(0);
  });
});
