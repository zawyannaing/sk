import React from 'react';
import { QUALITY_TIERS, useQualityTier, type QualityTier } from '../utils/qualityTier';

interface QualityTierPillProps {
  compact?: boolean;
}

export const QualityTierPill: React.FC<QualityTierPillProps> = ({ compact = false }) => {
  const [tier, setTier] = useQualityTier();

  return (
    <div
      className="inline-flex items-center bg-[#f0f1f2] border border-[#dddee1] rounded-[6px] p-0.5 text-[12px] shrink-0"
      title={QUALITY_TIERS[tier].description}
    >
      {(['standard', 'pro_claude', 'pro_gpt'] as QualityTier[]).map(id => {
        const meta = QUALITY_TIERS[id];
        const active = tier === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setTier(id)}
            className={`px-2.5 py-1 rounded-[4px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
              active
                ? meta.isPro
                  ? 'bg-[#1868db] text-white font-semibold'
                  : 'bg-white text-[#101214] font-semibold shadow-2xs'
                : 'text-[#505258] hover:text-[#101214]'
            }`}
          >
            {compact ? (id === 'standard' ? 'Std' : id === 'pro_claude' ? 'Claude' : 'GPT-4o') : meta.shortLabel}
          </button>
        );
      })}
    </div>
  );
};
