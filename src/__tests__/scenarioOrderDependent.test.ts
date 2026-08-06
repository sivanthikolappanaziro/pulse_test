import { describe, expect, test } from 'vitest';

import { cacheSize, channelKeys, primeCache, readCache } from '../flakeScenarios';

/**
 * SCENARIO 4 — order dependence via shared mutable state.
 *
 * These tests deliberately do NOT reset the module-level cache between cases. Each one leaks into
 * the next, so the outcome depends on execution ORDER — and Pulse reshuffles the failing set on
 * every retry round, which is exactly the condition designed to surface this class of bug.
 *
 * This is the one scenario where Pulse's shuffling matters. A retry harness that re-ran tests in
 * the same order would report these as deterministic REAL failures and miss the real cause.
 *
 * Expected signal: shared module state / order dependency, cited at the `primedCache` declaration
 * when Atlas grounding is on.
 */
describe('scenario: order-dependent shared state', () => {
  // NOTE: no beforeEach reset. That omission IS the fixture.

  test('a primes the cache', () => {
    primeCache('alpha', 1);
    expect(readCache('alpha')).toBe(1);
  });

  test('b sees only its own key when it runs first', () => {
    primeCache('beta', 2);
    // Passes when this case runs before 'a', fails after it — the cache still holds alpha.
    expect(cacheSize()).toBe(1);
  });

  test('c counts exactly two primed keys', () => {
    primeCache('gamma', 3);
    // Depends on how many predecessors already wrote. Stable only in one particular order.
    expect(cacheSize()).toBe(2);
  });

  test('d reads a key another case wrote', () => {
    // Passes only if 'a' already ran. Classic inter-test dependency.
    expect(readCache('alpha')).toBe(1);
  });

  test('channel keys come back in insertion order', () => {
    // Deterministic given a literal, but asserts an unsorted order — the pattern that breaks as
    // soon as the producing code changes how it builds the object.
    expect(channelKeys({ card: 2, bank: 1, wallet: 3 })).toEqual(['card', 'bank', 'wallet']);
  });
});
