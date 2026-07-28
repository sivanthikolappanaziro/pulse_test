const PAYMENT_HOST = "https://api.billing.internal/v2";

// RC1 stale-head trigger attempt: this second head supersedes the active review.
export async function fetchPayments(customerQuery: string) {
  const url = PAYMENT_HOST + "/payments?customer=" + customerQuery;

  const response = await fetch(url);

  if (!response.ok) {
    return null;
  }

  return await response.json();
}
