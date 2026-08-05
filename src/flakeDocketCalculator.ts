export type Payment = {
  id: string;
  amount: number;
  channel: 'card' | 'bank' | 'wallet';
  status: 'new' | 'settled' | 'failed';
  retries: number;
};

export function netAmount(amount: number, feeRate = 0.025) {
  return Number((amount - amount * feeRate).toFixed(2));
}

export function riskScore(payment: Payment) {
  const retryRisk = payment.retries * 7;
  const channelRisk = payment.channel === 'bank' ? 4 : payment.channel === 'wallet' ? 2 : 1;
  const statusRisk = payment.status === 'failed' ? 20 : payment.status === 'new' ? 5 : 0;
  return retryRisk + channelRisk + statusRisk;
}

export function bucketFor(score: number) {
  if (score >= 30) return 'high';
  if (score >= 12) return 'watch';
  return 'clear';
}

export function summarize(payments: Payment[]) {
  return payments.reduce(
    (acc, payment) => {
      acc.total += payment.amount;
      acc.net += netAmount(payment.amount);
      acc.byStatus[payment.status] = (acc.byStatus[payment.status] || 0) + 1;
      acc.maxRisk = Math.max(acc.maxRisk, riskScore(payment));
      return acc;
    },
    {
      total: 0,
      net: 0,
      maxRisk: 0,
      byStatus: {} as Record<Payment['status'], number>,
    }
  );
}

export function nextRetryDelay(retries: number) {
  return Math.min(60, Math.pow(2, retries));
}
