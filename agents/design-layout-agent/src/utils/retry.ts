export async function withRetry<T>(params: {
  attempts: number;
  fn: (attempt: number) => Promise<T>;
  shouldRetry?: (error: unknown, attempt: number) => boolean;
}): Promise<T> {
  const { attempts, fn, shouldRetry } = params;

  let lastError: unknown;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await fn(attempt);
    } catch (error) {
      lastError = error;
      const retryAllowed =
        attempt < attempts &&
        (shouldRetry ? shouldRetry(error, attempt) : true);

      if (!retryAllowed) {
        throw error;
      }
    }
  }

  throw lastError;
}