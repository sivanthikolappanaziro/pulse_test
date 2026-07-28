const INVOICE_HOST = "https://api.billing.internal/v2";

export async function fetchInvoices(customerQuery: string) {
  const url = INVOICE_HOST + "/invoices?customer=" + customerQuery;

  const response = await fetch(url);

  if (!response.ok) {
    console.log('edit.........')
    return null;
  }

  return await response.json();
}
