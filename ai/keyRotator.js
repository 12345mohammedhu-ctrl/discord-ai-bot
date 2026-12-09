const RETRYABLE_STATUSES = new Set([401, 402, 403, 429]);

function getApiKeys() {
  const configured = (process.env.AI_API_KEYS || '')
    .split(',')
    .map(key => key.trim())
    .filter(Boolean);
  if (configured.length) return [...new Set(configured)];

  const fallback = (process.env.AI_API_KEY || '').trim();
  return fallback ? [fallback] : [];
}

/** Send an OpenAI-compatible request, trying configured keys in order. */
async function fetchWithKeyFallback(url, options = {}) {
  const keys = getApiKeys();
  if (!keys.length) {
    const error = new Error('No AI API keys are configured. Set AI_API_KEYS or AI_API_KEY.');
    error.code = 'AI_KEYS_EXHAUSTED';
    throw error;
  }

  let lastFailure;
  for (const key of keys) {
    try {
      const headers = new Headers(options.headers || {});
      headers.set('Authorization', `Bearer ${key}`);
      const response = await fetch(url, { ...options, headers });
      if (response.ok) return response;

      lastFailure = new Error(`AI provider returned HTTP ${response.status}.`);
      lastFailure.status = response.status;
      // Retry the explicitly recoverable credential/quota/rate-limit and server failures.
      if (!RETRYABLE_STATUSES.has(response.status) && response.status < 500) break;
      if (response.body) await response.body.cancel().catch(() => {});
    } catch (error) {
      // Network failures and request timeouts should also try the next key.
      lastFailure = error;
    }
  }

  const failure = new Error(
    `All ${keys.length} configured AI API key attempt(s) failed or were exhausted${lastFailure?.status ? ` (last HTTP status ${lastFailure.status})` : ''}.`
  );
  failure.code = 'AI_KEYS_EXHAUSTED';
  failure.cause = lastFailure;
  throw failure;
}

module.exports = { fetchWithKeyFallback, getApiKeys };
