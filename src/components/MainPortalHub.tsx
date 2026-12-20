import React from 'react';
import {
  ArrowRight,
  Camera,
  Compass,
  Heart,
  Layers,
  ShoppingBag,
  Video
} from 'lucide-react';
import { UserProfile } from '../types';
import { QualityTierPill } from './QualityTierPill';
import { CentralAccountControl, StudioSuiteSwitcher } from './CentralAccountBar';

export type MainSectionType =
  | 'video-prompt'
  | 'photo-prompt'
  | 'detail-burmese'
  | 'community'
  | 'scenes-550'
  | 'preset-packs'
  | 'product-studio'
  | 'wedding-studio';

interface MainPortalHubProps {
  onSelectSection: (section: MainSectionType) => void;
  currentUser?: UserProfile;
  onOpenProfile?: () => void;
  onOpenLanding?: () => void;
  onOpenScenes?: () => void;
}

interface StudioCardItem {
  id: MainSectionType;
  eyebrow: string;
  title: string;
  subtitleMm: string;
  description: string;
  tags: string[];
  icon: React.ReactNode;
  recommended?: boolean;
}

const STUDIO_CARDS: StudioCardItem[] = [
  {
    id: 'wedding-studio',
    eyebrow: 'Wedding',
    title: 'Wedding Couple Studio',
    subtitleMm: 'မင်္ဂလာစုံတွဲ 35mm အလှပုံ Packages နှင့် Auto Relighting',
    description:
      'Upload a couple photo, choose a 4-scene album or template, and generate relit 35mm film portraits in one workspace.',
    tags: ['4-Scene Albums', '98% Face Lock', 'Film LUTs'],
    icon: <Heart className="w-5 h-5 text-[#1868db]" />,
    recommended: true
  },
  {
    id: 'product-studio',
    eyebrow: 'Commercial Ads',
    title: 'Online Shop Product Studio',
    subtitleMm: 'Online Shop နှင့် Brand များအတွက် ကြော်ငြာဓာတ်ပုံများ',
    description:
      'Turn product photos into studio lookbooks, marble podiums, showroom visuals, and ready-to-post Myanmar ad copy.',
    tags: ['Fashion Models', 'Podiums', 'Ad Copy'],
    icon: <ShoppingBag className="w-5 h-5 text-[#1868db]" />
  },
  {
    id: 'photo-prompt',
    eyebrow: 'Image Studio',
    title: 'Photo Prompt Studio',
    subtitleMm: 'ဓာတ်ပုံ Prompt နှင့် 35mm ရုပ်ထွက်ထုတ်လုပ်ရန်',
    description:
      'Complete photo workbench with reference image roles, face lock, background swap, skin retouching, and 4K upscaling.',
    tags: ['Text to Image', 'Face Swap', '4K Upscale'],
    icon: <Camera className="w-5 h-5 text-[#1868db]" />
  },
  {
    id: 'video-prompt',
    eyebrow: 'Motion & Cinema',
    title: 'Video Prompt Studio',
    subtitleMm: 'Cinematic Video နှင့် Camera Movement Prompt များ',
    description:
      'Build director-grade camera movements, cinema lens dynamics, and scene pacing prompts for modern AI video models.',
    tags: ['Camera Motion', 'Storyboard', 'Cinema Lenses'],
    icon: <Video className="w-5 h-5 text-[#1868db]" />
  },
  {
    id: 'detail-burmese',
    eyebrow: '4-Step Builder',
    title: 'Burmese Prompt Studio',
    subtitleMm: 'အဆင့် ၄ ဆင့်ဖြင့် မြန်မာ့ယဉ်ကျေးမှု Prompt တည်ဆောက်ရန်',
    description:
      'Simple 4-step builder for Myanmar attire, Thanaka, landmarks, and camera optics with live Gemini AI Polish.',
    tags: ['4 Simple Steps', '8 Ethnicities', 'AI Polish'],
    icon: <Layers className="w-5 h-5 text-[#1868db]" />
  },
  {
    id: 'community',
    eyebrow: 'Location Library',
    title: 'Scenes 550+ & Remix',
    subtitleMm: 'နောက်ခံမြင်ကွင်း ၅၅၀ ကျော်နှင့် Community Remix',
    description:
      'Browse over 550 curated Myanmar and international backdrops and remix studio prompts into Photo Studio in one click.',
    tags: ['550+ Scenes', '1-Click Remix', 'Heritage Sets'],
    icon: <Compass className="w-5 h-5 text-[#1868db]" />
  }
];

export const MainPortalHub: React.FC<MainPortalHubProps> = ({
  onSelectSection,
  currentUser,
  onOpenProfile,
  onOpenScenes
}) => {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#ffffff] text-[#292a2e] flex flex-col antialiased">
      {/* Responsive Bitbucket Sticky Navigation Bar — aligned to page container */}
      <header className="sticky top-0 z-30 w-full bb-nav bg-white/95 backdrop-blur-sm">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Left: Crisp Brand Mark + 3-Site Suite Switcher */}
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex items-center gap-2.5 shrink-0 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-[8px] bg-[#1868db] flex items-center justify-center shrink-0">
                <Camera className="w-5 h-5 text-white" />
              </div>
              <span className="text-[16px] sm:text-[17px] font-bold tracking-[-0.015em] text-[#101214] whitespace-nowrap">
                Show Care
              </span>
            </button>

            <div className="hidden lg:block">
              <StudioSuiteSwitcher activeApp="image" />
            </div>
          </div>

          {/* Right: Quality Tier + Live Central SSO Account & Credits */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <div className="hidden md:block">
              <QualityTierPill compact />
            </div>

            <CentralAccountControl />
          </div>
        </div>

        {/* Compact Sub-bar for Mobile/Tablet: 3-Site Switcher + Quality Tier */}
        <div className="lg:hidden border-t border-[#f0f1f2] bg-[#fafbfc] px-4 py-2 flex items-center justify-between gap-2 overflow-x-auto">
          <StudioSuiteSwitcher activeApp="image" />
          <div className="md:hidden shrink-0">
            <QualityTierPill compact />
          </div>
        </div>
      </header>

      {/* Hero Section on Pure White Canvas — Balanced 2-column responsive layout */}
      <section className="w-full bg-[#ffffff] border-b border-[#f0f1f2]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h1 className="text-[30px] sm:text-[40px] lg:text-[44px] xl:text-[48px] font-semibold leading-[1.12] tracking-[-0.025em] text-[#101214] text-balance">
              Wedding albums, studio photos &amp; shop ads in one place
            </h1>

            <p className="text-[15px] sm:text-[16px] leading-[1.6] text-[#505258] max-w-xl">
              Built for Myanmar wedding photographers, online shops, and creative studios. Produce 35mm wedding portraits, commercial lookbooks, and heritage visuals without clutter.
            </p>

            {/* Primary CTA + Secondary Link */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 pt-1">
              <button
                type="button"
                onClick={() => onSelectSection('wedding-studio')}
                className="w-full sm:w-auto h-11 px-6 bb-pill-primary text-[15px] cursor-pointer text-center"
              >
                Start wedding album
              </button>

              <button
                type="button"
                onClick={() => onSelectSection('photo-prompt')}
                className="inline-flex items-center justify-center sm:justify-start gap-1.5 h-11 text-[15px] font-medium text-[#1868db] hover:text-[#0052cc] cursor-pointer transition-colors"
              >
                <span>Open Photo Studio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Crisp Framed Preview Image */}
          <div className="lg:col-span-6">
            <div className="rounded-[12px] bg-white border border-[#dddee1] p-2 shadow-xs">
              <div className="rounded-[8px] overflow-hidden bg-[#f8f9fa]">
                <img
                  src="/templates/wedding-outdoor-lawn.jpg"
                  alt="Wedding Studio preview"
                  className="w-full aspect-[16/10] object-cover block"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bitbucket Blue Wash Band (#e9f2fe) — Clean Responsive 1 / 2 / 3 Column Studio Cards */}
      <section className="w-full bg-[#e9f2fe] py-10 sm:py-14 lg:py-16 flex-1">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          <div className="max-w-2xl space-y-1.5">
            <p className="text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.06em] text-[#1868db]">
              Studio workspaces
            </p>
            <h2 className="text-[26px] sm:text-[34px] lg:text-[38px] font-semibold leading-[1.18] tracking-[-0.02em] text-[#101214]">
              Choose a studio to begin
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6 items-stretch">
            {STUDIO_CARDS.map(card => (
              <article
                key={card.id}
                onClick={() => onSelectSection(card.id)}
                className={`bg-white rounded-[16px] sm:rounded-[20px] p-5 sm:p-6 flex flex-col justify-between h-full cursor-pointer transition-colors group ${
                  card.recommended
                    ? 'border border-[#101214] hover:border-[#1868db]'
                    : 'border border-[#b7b9be] hover:border-[#1868db]'
                }`}
              >
                <div className="space-y-3.5">
                  {/* Uniform Top Row (keeps every card's icon & title aligned on the exact same baseline) */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-[8px] bg-[#e9f2fe] flex items-center justify-center shrink-0">
                      {card.icon}
                    </div>
                    <div className="flex items-center gap-2 min-w-0">
                      {card.recommended ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#101214] text-white text-[11px] font-medium uppercase tracking-[0.05em] whitespace-nowrap">
                          Recommended
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#505258] truncate">
                          {card.eyebrow}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Crisp Typographic Hierarchy */}
                  <div className="space-y-1">
                    <h3 className="text-[19px] sm:text-[21px] font-bold tracking-[-0.015em] text-[#101214] leading-[1.25] group-hover:text-[#1868db] transition-colors">
                      {card.title}
                    </h3>
                    <p className="font-myanmar text-[13px] leading-[1.6] text-[#505258] line-clamp-1">
                      {card.subtitleMm}
                    </p>
                  </div>

                  <p className="text-[14px] leading-[1.6] text-[#292a2e] line-clamp-3">
                    {card.description}
                  </p>
                </div>

                {/* Aligned Footer: Single-row tag chips + hairline + CTA link */}
                <div className="mt-6 pt-4 border-t border-[#dddee1] space-y-3.5">
                  <div className="flex items-center flex-wrap gap-1.5">
                    {card.tags.map(tag => (
                      <span
                        key={tag}
                        className="px-2 py-1 rounded-[4px] bg-[#f0f1f2] text-[#505258] text-[11.5px] font-medium leading-none whitespace-nowrap"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#1868db] group-hover:text-[#0052cc]">
                    <span>Open workspace</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Bitbucket Soft-Grey Footer Panel + Legal Bar */}
      <footer className="w-full bg-[#ffffff] pt-10 pb-8">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="bg-[#f8f8f8] rounded-b-[24px] rounded-t-[8px] px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-[#dddee1]">
            <div>
              <p className="text-[13px] font-bold uppercase tracking-[0.04em] text-[#101214]">
                Show Care Studio
              </p>
              <p className="text-[14px] text-[#505258] mt-0.5">
                Clean standalone local photography, wedding, and commercial creative suite.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectSection('wedding-studio')}
              className="h-10 px-5 bb-pill-primary text-[14px] cursor-pointer shrink-0"
            >
              Launch Wedding Studio
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-[13px] text-[#505258] px-1">
            <span>Copyright © {new Date().getFullYear()} Show Care Myanmar</span>
            <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-5 gap-y-2">
              <button
                type="button"
                onClick={() => onSelectSection('photo-prompt')}
                className="text-[#292a2e] hover:text-[#1868db] cursor-pointer"
              >
                Photo Studio
              </button>
              <button
                type="button"
                onClick={() => onSelectSection('product-studio')}
                className="text-[#292a2e] hover:text-[#1868db] cursor-pointer"
              >
                Product Studio
              </button>
              <button
                type="button"
                onClick={() => onSelectSection('wedding-studio')}
                className="text-[#1868db] hover:text-[#0052cc] inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Wedding Studio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
