export interface FetchTimeoutOptions extends RequestInit {
  /** Request timeout in milliseconds (default 90s for AI generation) */
  timeoutMs?: number;
  /** Automatically open Central Sign-In modal when backend responds HTTP 401 (default true) */
  autoOpenLogin?: boolean;
}

export const OPEN_SIGNIN_EVENT = 'showcare-open-signin';

export function triggerCentralSignInModal() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_SIGNIN_EVENT));
  }
}

/**
 * Fetch wrapper with AbortController timeout for slow/flaky 4G networks
 * and automatic Sign-In modal prompt on HTTP 401 responses.
 */
export async function fetchWithTimeout(
  input: RequestInfo | URL,
  options: FetchTimeoutOptions = {}
): Promise<Response> {
  const { timeoutMs = 90_000, autoOpenLogin = true, signal: externalSignal, ...fetchInit } = options;
  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const res = await fetch(input, { ...fetchInit, signal: controller.signal });
    if (res.status === 401 && autoOpenLogin) {
      triggerCentralSignInModal();
    }
    return res;
  } catch (err: any) {
    if (timedOut) {
      throw new Error('Request timed out — please check your internet connection and try again.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}
