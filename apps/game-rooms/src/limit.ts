/**
 * Whether an error means that the account's free daily allowance is used up. Cloudflare does not document
 * the wording, only that such calls fail until midnight UTC, so this looks for the words it uses elsewhere.
 */
export function isLimit(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  // One request that took too long is a fault of ours, not the end of the day.
  return /exceeded|free tier|free plan|daily .*limit/i.test(message) && !/cpu|memory/i.test(message);
}
