import { useEffect, useState, useCallback } from 'react';
import { fetchWithTimeout } from './fetchWithTimeout';

export interface CentralUser {
  id: number;
  username: string;
  displayName: string;
  role: 'admin' | 'user' | string;
  plan: 'standard' | 'pro' | string;
  credits: number;
  isActive: boolean;
}

const CHANGE_EVENT = 'showcare-central-auth-changed';

/**
 * Derives sibling studio subdomain URLs from the current browser hostname in production
 * (e.g. `image.show-ai-studio.com` -> `auth.show-ai-studio.com`, `recap.show-ai-studio.com`).
 */
function inferDomainOrigin(subdomain: 'auth' | 'recap' | 'image'): string | null {
  if (typeof window === 'undefined') return null;
  const host = window.location.hostname.toLowerCase();
  if (!host || host === 'localhost' || host === '127.0.0.1' || host.endsWith('.localhost') || /^\d+\.\d+\.\d+\.\d+$/.test(host)) {
    return null;
  }
  const proto = window.location.protocol === 'http:' ? 'http:' : 'https:';
  const baseDomain = host.replace(/^(www|image|recap|auth)\./, '');
  return `${proto}//${subdomain}.${baseDomain}`;
}

/**
 * Picks build-time VITE_CENTRAL_AUTH_URL first, then auto-detects `https://auth.<domain>`
 * in production, and falls back to `localhost:4000` only during local development.
 */
export function getCentralAuthUrl(): string {
  const envUrl = import.meta.env.VITE_CENTRAL_AUTH_URL;
  if (envUrl && String(envUrl).trim()) return String(envUrl).trim().replace(/\/$/, '');
  const inferred = inferDomainOrigin('auth');
  if (inferred) return inferred;
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('.localhost')) {
    return 'http://auth.localhost:4000';
  }
  return 'http://localhost:4000';
}

export function getSuiteUrls() {
  const useSubdomainLocal =
    typeof window !== 'undefined' && window.location.hostname.endsWith('.localhost');

  const envRecap = import.meta.env.VITE_RECAP_STUDIO_URL;
  const envImage = import.meta.env.VITE_IMAGE_STUDIO_URL;
  const envAdminPath = import.meta.env.VITE_ADMIN_PATH;

  const rawAdminPath = String(envAdminPath || '/admin').trim();
  const adminPath = rawAdminPath.startsWith('/') ? rawAdminPath : `/${rawAdminPath}`;

  const recapUrl =
    (envRecap && String(envRecap).trim()) ||
    inferDomainOrigin('recap') ||
    (useSubdomainLocal ? 'http://recap.localhost:3000' : 'http://localhost:3000');

  const imageUrl =
    (envImage && String(envImage).trim()) ||
    inferDomainOrigin('image') ||
    (useSubdomainLocal ? 'http://image.localhost:3001' : 'http://localhost:3001');

  return {
    recap: recapUrl.replace(/\/$/, ''),
    image: imageUrl.replace(/\/$/, ''),
    admin: `${getCentralAuthUrl()}${adminPath}`
  };
}

function notifyAuthChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
  }
}

export const CentralAuthClient = {
  async me(): Promise<{ online: boolean; user: CentralUser | null }> {
    try {
      const r = await fetchWithTimeout(`${getCentralAuthUrl()}/api/auth/me`, {
        credentials: 'include',
        timeoutMs: 8_000,
        autoOpenLogin: false
      });
      if (!r.ok) return { online: false, user: null };
      const d = await r.json();
      return { online: true, user: d?.authenticated ? d.user : null };
    } catch {
      return { online: false, user: null };
    }
  },

  async login(username: string, password: string): Promise<{ ok: boolean; user?: CentralUser; error?: string }> {
    try {
      const r = await fetchWithTimeout(`${getCentralAuthUrl()}/api/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
        timeoutMs: 10_000,
        autoOpenLogin: false
      });
      const d = await r.json();
      if (!r.ok || !d?.success) return { ok: false, error: d?.error || 'Invalid login' };
      notifyAuthChanged();
      return { ok: true, user: d.user };
    } catch {
      return { ok: false, error: 'Central Hub (:4000) is offline or timed out.' };
    }
  },

  async register(username: string, password: string, displayName?: string): Promise<{ ok: boolean; user?: CentralUser; error?: string }> {
    try {
      const r = await fetchWithTimeout(`${getCentralAuthUrl()}/api/auth/register`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, displayName }),
        timeoutMs: 10_000,
        autoOpenLogin: false
      });
      const d = await r.json();
      if (!r.ok || !d?.success) return { ok: false, error: d?.error || 'Registration failed' };
      notifyAuthChanged();
      return { ok: true, user: d.user };
    } catch {
      return { ok: false, error: 'Central Hub (:4000) is offline or timed out.' };
    }
  },

  async logout(): Promise<void> {
    try {
      await fetchWithTimeout(`${getCentralAuthUrl()}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include',
        timeoutMs: 8_000,
        autoOpenLogin: false
      });
    } finally {
      notifyAuthChanged();
    }
  },

  async deductCredits(amount: number, appSource: string, reason: string): Promise<{ ok: boolean; credits?: number; error?: string }> {
    try {
      const r = await fetchWithTimeout(`${getCentralAuthUrl()}/api/credits/deduct`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, appSource, reason }),
        timeoutMs: 10_000
      });
      const d = await r.json();
      if (!r.ok || !d?.success) return { ok: false, credits: d?.credits, error: d?.error || 'Credit deduction failed' };
      notifyAuthChanged();
      return { ok: true, credits: d.credits };
    } catch {
      return { ok: false, error: 'Central Hub (:4000) unreachable' };
    }
  }
};

// Shared deduplicated auth store to prevent duplicate /api/auth/me storms & out-of-order overwrites
let sharedAuthState: { online: boolean; user: CentralUser | null; loading: boolean } = {
  online: false,
  user: null,
  loading: true
};
let inflightMePromise: Promise<{ online: boolean; user: CentralUser | null }> | null = null;
let authRequestSeq = 0;
const authSubscribers = new Set<() => void>();

function emitAuthState() {
  for (const fn of authSubscribers) {
    try { fn(); } catch {}
  }
}

async function fetchSharedMe(force = false): Promise<{ online: boolean; user: CentralUser | null }> {
  if (!force && inflightMePromise) return inflightMePromise;
  const seq = ++authRequestSeq;
  const promise = CentralAuthClient.me().then(res => {
    if (seq === authRequestSeq) {
      sharedAuthState = { online: res.online, user: res.user, loading: false };
      emitAuthState();
    }
    return res;
  }).finally(() => {
    if (inflightMePromise === promise) inflightMePromise = null;
  });
  inflightMePromise = promise;
  return promise;
}

export function useCentralAuth() {
  const [state, setState] = useState(sharedAuthState);

  const refresh = useCallback(async () => {
    await fetchSharedMe(true);
  }, []);

  useEffect(() => {
    let mounted = true;
    const sync = () => {
      if (mounted) setState({ ...sharedAuthState });
    };
    authSubscribers.add(sync);
    fetchSharedMe(false);

    const onChange = () => { void fetchSharedMe(true); };
    const onFocus = () => { void fetchSharedMe(false); };
    window.addEventListener(CHANGE_EVENT, onChange);
    window.addEventListener('focus', onFocus);
    return () => {
      mounted = false;
      authSubscribers.delete(sync);
      window.removeEventListener(CHANGE_EVENT, onChange);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  return { user: state.user, online: state.online, loading: state.loading, refresh };
}
