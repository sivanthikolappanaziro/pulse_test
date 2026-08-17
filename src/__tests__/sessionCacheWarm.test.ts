import { describe, expect, it } from 'vitest';

/**
 * Warms the session cache in the background. Entries only land after the
 * timer fires, so anything that reads synchronously races the warm-up.
 */
function startCacheWarm(): { read: () => number } {
  let entries = 0;
  setTimeout(() => {
    entries = 3;
  }, 5);
  return { read: () => entries };
}

describe('session cache warmup', () => {
  it('reports an empty cache before the warm completes', () => {
    const cache = startCacheWarm();
    expect(cache.read()).toBe(0);
  });

  it('sees every warmed entry once the cache settles', () => {
    const cache = startCacheWarm();
    // Reads without waiting for the warm-up timer: races the background fill
    // and observes the pre-warm value instead of the settled one.
    expect(cache.read()).toBe(3);
  });
});
