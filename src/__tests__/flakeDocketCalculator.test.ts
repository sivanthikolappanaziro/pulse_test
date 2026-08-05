import { describe, expect, test } from 'vitest';

import {
  bucketFor,
  netAmount,
  nextRetryDelay,
  type Payment,
  riskScore,
  summarize,
} from '../flakeDocketCalculator';

const pulseRetryRound = Number(process.env.PULSE_RETRY_ROUND || 0);
const isPulseRetry = process.env.PULSE_TEST_RETRY === '1' || pulseRetryRound > 0;

const payments: Payment[] = [
  { id: 'p-1', amount: 100, channel: 'card', status: 'settled', retries: 0 },
  { id: 'p-2', amount: 250, channel: 'bank', status: 'new', retries: 1 },
  { id: 'p-3', amount: 80, channel: 'wallet', status: 'failed', retries: 2 },
  { id: 'p-4', amount: 40, channel: 'card', status: 'failed', retries: 3 },
];

describe('flake docket fixture stable unit cases', () => {
  test.each([
    [100, 0.025, 97.5],
    [250, 0.025, 243.75],
    [80, 0.025, 78],
    [40, 0.025, 39],
    [19.99, 0.1, 17.99],
    [5, 0, 5],
    [500, 0.2, 400],
    [1.23, 0.025, 1.2],
  ])('netAmount(%d, %d) = %d', (amount, fee, expected) => {
    expect(netAmount(amount, fee)).toBe(expected);
  });

  test.each([
    [payments[0], 1],
    [payments[1], 16],
    [payments[2], 36],
    [payments[3], 42],
  ])('riskScore computes retry/channel/status risk for %s', (payment, expected) => {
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
    [1, 2],
    [2, 4],
    [3, 8],
    [4, 16],
    [5, 32],
    [6, 60],
    [8, 60],
  ])('nextRetryDelay(%d) clamps to %d', (retries, expected) => {
    expect(nextRetryDelay(retries)).toBe(expected);
  });

  test.each([
    ['count settled payments', () => summarize(payments).byStatus.settled, 1],
    ['count new payments', () => summarize(payments).byStatus.new, 1],
    ['count failed payments', () => summarize(payments).byStatus.failed, 2],
    ['sum total amount', () => summarize(payments).total, 470],
    ['sum net amount', () => summarize(payments).net, 458.25],
    ['track max risk', () => summarize(payments).maxRisk, 42],
    ['empty summary total', () => summarize([]).total, 0],
    ['empty summary net', () => summarize([]).net, 0],
    ['empty summary max risk', () => summarize([]).maxRisk, 0],
    ['empty summary status map', () => Object.keys(summarize([]).byStatus).length, 0],
  ])('%s', (_name, readValue, expected) => {
    expect(readValue()).toBe(expected);
  });
});

describe('flake docket fixture retry-recovered cases', () => {
  test.each([
    ['clock-skew-window', 4],
    ['cache-prime-order', 8],
    ['network-jitter-path', 16],
    ['queue-race-path', 32],
  ])('%s recovers after Pulse retry', (_name, expectedDelay) => {
    expect(isPulseRetry).toBe(true);
    expect(nextRetryDelay(Math.log2(expectedDelay))).toBe(expectedDelay);
  });
});
