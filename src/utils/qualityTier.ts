import { useEffect, useState } from 'react';

export type QualityTier = 'standard' | 'pro_claude' | 'pro_gpt';

const STORAGE_KEY = 'showcare_quality_tier_v1';
const EVENT_NAME = 'showcare-quality-tier-changed';

export interface QualityTierMeta {
  id: QualityTier;
  shortLabel: string;
  label: string;
  description: string;
  isPro: boolean;
  defaultImageResolution: '1k' | '2k';
  openRouterModel: string | null;
}

export const QUALITY_TIERS: Record<QualityTier, QualityTierMeta> = {
  standard: {
    id: 'standard',
    shortLabel: 'Standard',
    label: 'Standard (Fast)',
    description: 'Gemini 2.5 Flash + 1K Smart Draft (lowest cost)',
    isPro: false,
    defaultImageResolution: '1k',
    openRouterModel: null
  },
  pro_claude: {
    id: 'pro_claude',
    shortLabel: 'Pro · Claude',
    label: 'Pro · Claude Sonnet',
    description: 'OpenRouter Claude Sonnet 4 + 2K Pro Rendering + Prompt Director',
    isPro: true,
    defaultImageResolution: '2k',
    openRouterModel: 'anthropic/claude-sonnet-4'
  },
  pro_gpt: {
    id: 'pro_gpt',
    shortLabel: 'Pro · GPT-4o',
    label: 'Pro · GPT-4o Vision',
    description: 'OpenRouter GPT-4o Vision + 2K Pro Rendering + Prompt Director',
    isPro: true,
    defaultImageResolution: '2k',
    openRouterModel: 'openai/gpt-4o'
  }
};

export function getQualityTier(): QualityTier {
  if (typeof window === 'undefined') return 'standard';
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as QualityTier | null;
    if (saved && saved in QUALITY_TIERS) return saved;
  } catch {}
  return 'standard';
}

export function setQualityTier(tier: QualityTier): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, tier);
  } catch {}
  window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: { tier } }));
}

export function useQualityTier(): [QualityTier, (tier: QualityTier) => void, QualityTierMeta] {
  const [tier, setTierState] = useState<QualityTier>(() => getQualityTier());

  useEffect(() => {
    const handler = (ev: Event) => {
      const next = (ev as CustomEvent)?.detail?.tier as QualityTier | undefined;
      if (next && next in QUALITY_TIERS) {
        setTierState(next);
      } else {
        setTierState(getQualityTier());
      }
    };
    window.addEventListener(EVENT_NAME, handler);
    return () => window.removeEventListener(EVENT_NAME, handler);
  }, []);

  const update = (next: QualityTier) => {
    setTierState(next);
    setQualityTier(next);
  };

  return [tier, update, QUALITY_TIERS[tier]];
}
