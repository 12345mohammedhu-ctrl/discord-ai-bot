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

/**
 * Send an OpenAI-compatible request, trying configured keys in order. Keys
 * are never included in errors or logs. A failed key is skipped for this call.
 */
async function fetchWithKeyFallback(url, options = {}) {
  const keys = getApiKeys();
  if (!keys.length) {
    const error = new Error('No AI API keys are configured. Set AI_API_KEYS or AI_API_KEY.');
    error.code = 'AI_KEYS_EXHAUSTED';
    throw error;
  }

  let lastFailure;
  for (let index = 0; index < keys.length; index += 1) {
    const headers = new Headers(options.headers || {});
    headers.set('Authorization', `Bearer ${keys[index]}`);
    try {
      const response = await fetch(url, { ...options, headers });
      if (response.ok) return response;

      const status = response.status;
      // Retry with another configured credential for auth, quota, rate-limit,
      // and provider errors. Do not expose provider response bodies or secrets.
      lastFailure = new Error(`AI provider returned HTTP ${status}.`);
      lastFailure.status = status;
      if (!RETRYABLE_STATUSES.has(status) && status < 500) break;
    } catch (error) {
      lastFailure = error;
      // Network failures and request timeouts should also try the next key.
    }
  }

  const failure = new Error(`All ${keys.length} configured AI API key attempt(s) failed or were exhausted${lastFailure?.status ? ` (last HTTP status ${lastFailure.status})` : ''}.`);
  failure.code = 'AI_KEYS_EXHAUSTED';
  failure.cause = lastFailure;
  throw failure;
}

module.exports = { fetchWithKeyFallback, getApiKeys };
