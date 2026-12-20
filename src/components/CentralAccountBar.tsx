import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink, LogIn, LogOut, Shield, User, X } from 'lucide-react';
import { CentralAuthClient, getSuiteUrls, useCentralAuth } from '../utils/centralAuth';
import { OPEN_SIGNIN_EVENT } from '../utils/fetchWithTimeout';

interface StudioSuiteSwitcherProps {
  activeApp?: 'recap' | 'image';
}

export const StudioSuiteSwitcher: React.FC<StudioSuiteSwitcherProps> = ({ activeApp = 'image' }) => {
  const urls = getSuiteUrls();
  const items = [
    { id: 'recap', label: 'Recap Studio', href: urls.recap },
    { id: 'image', label: 'Image Studio', href: urls.image }
  ] as const;

  return (
    <div className="inline-flex items-center bg-[#f0f1f2] border border-[#dddee1] rounded-[6px] p-0.5 text-[12px] shrink-0">
      {items.map(item => {
        const isActive = item.id === activeApp;
        if (isActive) {
          return (
            <span
              key={item.id}
              className="px-2.5 py-1 rounded-[4px] bg-[#1868db] text-white font-semibold whitespace-nowrap"
            >
              {item.label}
            </span>
          );
        }
        return (
          <a
            key={item.id}
            href={item.href}
            className="px-2.5 py-1 rounded-[4px] text-[#505258] hover:text-[#101214] font-medium whitespace-nowrap inline-flex items-center gap-1 transition-colors"
          >
            <span>{item.label}</span>
            <ExternalLink className="w-3 h-3 opacity-60" />
          </a>
        );
      })}
    </div>
  );
};

export const CentralAccountControl: React.FC = () => {
  const { user, online, refresh } = useCentralAuth();
  const urls = getSuiteUrls();
  const isDevMode = Boolean((import.meta as any)?.env?.DEV);
  const [modalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState(isDevMode ? 'demo' : '');
  const [password, setPassword] = useState(isDevMode ? 'demo123' : '');
  const [displayName, setDisplayName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onOpen = () => {
      setError('Please sign in to your Show Care account to continue.');
      setMode('login');
      setModalOpen(true);
    };
    window.addEventListener(OPEN_SIGNIN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_SIGNIN_EVENT, onOpen);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res =
      mode === 'login'
        ? await CentralAuthClient.login(username, password)
        : await CentralAuthClient.register(username, password, displayName || username);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Authentication failed');
      return;
    }
    setModalOpen(false);
    refresh();
  };

  return (
    <>
      {user ? (
        <div className="inline-flex items-center gap-1.5">
          <div
            className="inline-flex items-center gap-2 h-9 px-2.5 rounded-[6px] border border-[#dddee1] bg-[#fafbfc] text-[12.5px] font-medium text-[#101214]"
            title="Live credits synced across Recap Studio (:3000) and Image Studio (:3001)"
          >
            <User className="w-3.5 h-3.5 text-[#1868db]" />
            <span className="font-semibold max-w-[90px] truncate">{user.username}</span>
            <span className="px-1.5 py-0.5 rounded-[4px] bg-[#e9f2fe] text-[#1868db] font-bold text-[11.5px] whitespace-nowrap">
              {user.credits.toLocaleString()} cr
            </span>
          </div>

          {user.role === 'admin' && (
            <a
              href={urls.admin}
              target="_blank"
              rel="noreferrer"
              title="Open Central User & Credit Admin (:4000/admin)"
              className="h-9 px-2.5 rounded-[6px] border border-[#dddee1] bg-white hover:border-[#1868db] text-[#292a2e] hover:text-[#1868db] inline-flex items-center gap-1 text-[12px] font-semibold transition-colors"
            >
              <Shield className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Admin</span>
            </a>
          )}

          <button
            type="button"
            onClick={() => CentralAuthClient.logout()}
            title="Sign out from both studios"
            className="h-9 px-2 rounded-[6px] border border-[#dddee1] bg-white hover:border-red-300 text-[#505258] hover:text-red-600 inline-flex items-center justify-center cursor-pointer transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => {
            setError(null);
            setModalOpen(true);
          }}
          className="h-9 px-3 rounded-[6px] border border-[#dddee1] bg-white hover:border-[#1868db] text-[#101214] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
        >
          <LogIn className="w-3.5 h-3.5 text-[#1868db]" />
          <span>{online ? 'Sign in' : 'Sign in (Hub)'}</span>
        </button>
      )}

      {modalOpen && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[9999] bg-[#101214]/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-[10px] border border-[#dddee1] shadow-2xl p-6 space-y-4 my-auto"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[17px] font-bold text-[#101214]">
                  {mode === 'login' ? 'Sign in to Show Care Suite' : 'Create Suite Account'}
                </h3>
                <p className="text-[12px] text-[#505258] mt-0.5">
                  One login &amp; shared credits across Recap Studio (:3000) and Image Studio (:3001).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-[4px] text-[#505258] hover:bg-[#f0f1f2] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-[12px] font-semibold text-[#505258]">Username</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="demo or admin"
                  className="w-full h-10 px-3 rounded-[4px] bg-[#fafbfc] border border-[#dfe1e6] text-[13px] text-[#101214] focus:outline-none focus:border-[#1868db]"
                />
              </div>

              {mode === 'register' && (
                <div className="space-y-1">
                  <label className="text-[12px] font-semibold text-[#505258]">Display name</label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={e => setDisplayName(e.target.value)}
                    placeholder="Your studio name"
                    className="w-full h-10 px-3 rounded-[4px] bg-[#fafbfc] border border-[#dfe1e6] text-[13px] text-[#101214] focus:outline-none focus:border-[#1868db]"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[12px] font-semibold text-[#505258]">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-10 px-3 rounded-[4px] bg-[#fafbfc] border border-[#dfe1e6] text-[13px] text-[#101214] focus:outline-none focus:border-[#1868db]"
                />
              </div>

              {error && (
                <div className="rounded-[4px] bg-red-50 border border-red-200 px-3 py-2 text-[12px] text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-10 bb-pill-primary text-[14px] cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Signing in...' : mode === 'login' ? 'Sign in across both apps' : 'Create suite account'}
              </button>
            </form>

            <div className="pt-2 border-t border-[#f0f1f2] flex items-center justify-between text-[12px] text-[#505258]">
              <span>{isDevMode ? <>Demo: <code>demo</code> / <code>demo123</code></> : 'Shared Show Care Account'}</span>
              <button
                type="button"
                onClick={() => {
                  setMode(m => (m === 'login' ? 'register' : 'login'));
                  setError(null);
                }}
                className="text-[#1868db] font-semibold hover:underline cursor-pointer"
              >
                {mode === 'login' ? 'Create account' : 'Back to sign in'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};
