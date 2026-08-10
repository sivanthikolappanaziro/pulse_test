/**
 * Fixture module for validating the Pulse Flake Docket.
 *
 * Each export is a DELIBERATE source of non-determinism, named after the cause the Flake Judge is
 * expected to report. With Atlas grounding enabled the Judge reads these bodies, so the constructs
 * here are the evidence it should cite: `Date.now()`, `setTimeout`, `Math.random()`, module-level
 * mutable state, and unordered iteration.
 *
 * Nothing here is production code. It exists so the docket has real, reproducible material.
 */

/* ------------------------------------------------------------------------ *
 * Pulse retry context
 *
 * The runner sets these on retry rounds only (agent-bridge/runner.js). A test that asserts
 * `isPulseRetry` therefore FAILS on the first attempt and PASSES on the re-run — which is exactly
 * the definition Pulse uses for FLAKE: same commit, two different outcomes.
 * ------------------------------------------------------------------------ */

export const pulseRetryRound = Number(process.env.PULSE_RETRY_ROUND || 0);
export const isPulseRetry = process.env.PULSE_TEST_RETRY === '1' || pulseRetryRound > 0;

/** Opt-in: genuinely random flakes, for exercising the SCORE rather than the verdict. */
export const probabilisticEnabled = process.env.PULSE_FIXTURE_PROBABILISTIC === '1';

/** Opt-out: skip the always-failing REAL fixtures to get a green run. */
export const skipFailing = process.env.PULSE_FIXTURE_SKIP_FAILING === '1';

/* ------------------------------------------------------------------------ *
 * Cause: timer / clock drift
 * ------------------------------------------------------------------------ */

/**
 * Returns true only inside an even-numbered 50ms window. Wall-clock dependent, so the result
 * depends on when it is called rather than on its inputs.
 */
export function insideClockSkewWindow(windowMs = 50): boolean {
  const now = Date.now();
  return Math.floor(now / windowMs) % 2 === 0;
}

/** Resolves after a real delay. A fixed wait is the classic source of timeout flakiness. */
export function delayedEcho<T>(value: T, ms = 25): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), ms);
  });
}

/**
 * Races a fixed 20ms budget against a variable amount of work. Whether the budget wins depends on
 * machine load, which is why timing assertions like this flake under CI contention.
 */
export async function completesWithinBudget(workMs: number, budgetMs = 20): Promise<boolean> {
  const started = Date.now();
  await delayedEcho(null, workMs);
  return Date.now() - started <= budgetMs;
}

/* ------------------------------------------------------------------------ *
 * Cause: shared mutable module state / order dependence
 * ------------------------------------------------------------------------ */

/**
 * Module-level mutable state. Any test that mutates this leaks into every test that runs after it
 * in the same process — so the outcome depends on ORDER, and Pulse reshuffles on retry.
 */
const primedCache: Record<string, number> = {};

export function primeCache(key: string, value: number): void {
  primedCache[key] = value;
}

export function readCache(key: string): number | undefined {
  return primedCache[key];
}

export function cacheSize(): number {
  return Object.keys(primedCache).length;
}

export function resetCache(): void {
  for (const key of Object.keys(primedCache)) {
    delete primedCache[key];
  }
}

/* ------------------------------------------------------------------------ *
 * Cause: unordered iteration
 * ------------------------------------------------------------------------ */

/**
 * Returns keys in insertion order and does NOT sort. Callers that assume a stable order are relying
 * on an implementation detail — a frequent source of order-dependent assertion failures.
 */
export function channelKeys(counts: Record<string, number>): string[] {
  return Object.keys(counts);
}

/* ------------------------------------------------------------------------ *
 * Cause: randomness
 * ------------------------------------------------------------------------ */

/**
 * Fails a given percentage of the time. Used only by the opt-in probabilistic suite: genuine
 * variance across runs is what gives `flake_stats` a spread of fail rates to score.
 */
export function unstableRoll(failPercent: number): boolean {
  return Math.random() * 100 >= failPercent;
}

/* ------------------------------------------------------------------------ *
 * Deterministic business logic — the control group
 *
 * No clocks, no randomness, no shared state. These must ALWAYS pass, so a docket entry for any of
 * them means the detector produced a false positive.
 * ------------------------------------------------------------------------ */

export type Payment = {
  id: string;
  amount: number;
  channel: 'card' | 'bank' | 'wallet';
  status: 'new' | 'settled' | 'failed';
  retries: number;
};

export function netAmount(amount: number, feeRate = 0.025): number {
  return Number((amount - amount * feeRate).toFixed(2));
}

export function riskScore(payment: Payment): number {
  const retryRisk = payment.retries * 7;
  const channelRisk = payment.channel === 'bank' ? 4 : payment.channel === 'wallet' ? 2 : 1;
  const statusRisk = payment.status === 'failed' ? 20 : payment.status === 'new' ? 5 : 0;
  return retryRisk + channelRisk + statusRisk;
}

export function bucketFor(score: number): 'high' | 'watch' | 'clear' {
  if (score >= 30) return 'high';
  if (score >= 12) return 'watch';
  return 'clear';
}

export function nextRetryDelay(retries: number): number {
  return Math.min(60, Math.pow(2, retries));
}

export const samplePayments: Payment[] = [
  { id: 'p-1', amount: 100, channel: 'card', status: 'settled', retries: 0 },
  { id: 'p-2', amount: 250, channel: 'bank', status: 'new', retries: 1 },
  { id: 'p-3', amount: 80, channel: 'wallet', status: 'failed', retries: 2 },
  { id: 'p-4', amount: 40, channel: 'card', status: 'failed', retries: 3 },
];
