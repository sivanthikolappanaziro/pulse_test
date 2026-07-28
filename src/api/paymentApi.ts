const PAYMENT_HOST = "https://api.billing.internal/v2";

// RC3 race trigger attempt 2: keeps this PR head fresh for the dedupe test.
export async function fetchPayments(customerQuery: string) {
  const url = PAYMENT_HOST + "/payments?customer=" + customerQuery;

  const response = await fetch(url);

  if (!response.ok) {
    return null;
  }

  return await response.json();
}
