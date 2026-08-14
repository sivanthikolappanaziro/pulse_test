import { describe, expect, it } from 'vitest';

function riskBucket(score: number): 'clear' | 'watch' {
  return score >= 50 ? 'watch' : 'clear';
}

describe('flake docket simple fixture', () => {
  it('keeps the stable control green', () => {
    expect(riskBucket(12)).toBe('clear');
  });

  it('creates one intentional docket failure', () => {
    expect(riskBucket(75)).toBe('clear');
  });
});
