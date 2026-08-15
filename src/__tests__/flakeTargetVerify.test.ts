import { describe, expect, it } from 'vitest';

function priceTier(amount: number): 'standard' | 'premium' {
  return amount >= 100 ? 'premium' : 'standard';
}

describe('flake target verify fixture', () => {
  it('keeps the stable control green', () => {
    expect(priceTier(20)).toBe('standard');
  });

  it('creates one intentional flake target failure', () => {
    expect(priceTier(250)).toBe('standard');
  });
});
