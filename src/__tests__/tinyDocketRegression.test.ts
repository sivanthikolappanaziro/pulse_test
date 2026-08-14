import { describe, expect, it } from 'vitest';

function shippingWindow(hour: number): 'open' | 'closed' {
  return hour >= 9 && hour < 17 ? 'open' : 'closed';
}

describe('tiny docket regression fixture', () => {
  it('keeps the baseline shipping window green', () => {
    expect(shippingWindow(10)).toBe('open');
  });

  it('creates one small intentional regression', () => {
    expect(shippingWindow(20)).toBe('open');
  });
});
