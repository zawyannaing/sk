import React, { useState, useEffect, Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Language, UserProfile, MatrixSelection } from './types';
import type { NavView } from './components/Sidebar';
import type { SavedPromptItem } from './components/SavedPromptsView';
import { MainPortalHub, MainSectionType } from './components/MainPortalHub';
import type { DetailBurmeseRoom } from './components/DetailBurmeseHub';
import { StorageService } from './utils/storageService';
import { SupabaseCloudHub } from './components/SupabaseCloudHub';
import { SupabaseService } from './utils/supabaseClient';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { PWAInstallPrompt } from './components/PWAInstallPrompt';
import { AuthMode } from './components/auth/types';
import { getCentralAuthUrl, getSuiteUrls, CentralAuthClient } from './utils/centralAuth';
import { AnnouncementSystem } from './components/announcements/AnnouncementSystem';
import { MaintenanceScreen } from './components/MaintenanceScreen';
import { MaintenanceSettings } from './components/admin/types';

// Lazy-loaded Studio Workspaces & Modals (shrinks initial mobile 4G bundle drastically)
const VideoPromptStudio = lazy(() => import('./components/VideoPromptStudio').then(m => ({ default: m.VideoPromptStudio })));
const PhotoPromptStudio = lazy(() => import('./components/PhotoPromptStudio').then(m => ({ default: m.PhotoPromptStudio })));
const BurmesePromptStudio4Step = lazy(() => import('./components/BurmesePromptStudio4Step').then(m => ({ default: m.BurmesePromptStudio4Step })));
const CommunityShowcaseHub = lazy(() => import('./components/CommunityShowcaseHub').then(m => ({ default: m.CommunityShowcaseHub })));
const ProductAdStudioSimple = lazy(() => import('./components/ProductAdStudioSimple').then(m => ({ default: m.ProductAdStudioSimple })));
const WeddingStudioView = lazy(() => import('./components/wedding/WeddingStudioView').then(m => ({ default: m.WeddingStudioView })));
const UserDashboardModal = lazy(() => import('./components/dashboard/UserDashboardModal').then(m => ({ default: m.UserDashboardModal })));
const MasterLandingPage = lazy(() => import('./components/MasterLandingPage').then(m => ({ default: m.MasterLandingPage })));
const AuthPage = lazy(() => import('./components/auth/AuthPage').then(m => ({ default: m.AuthPage })));
const TopupCreditModal = lazy(() => import('./components/pricing/TopupCreditModal').then(m => ({ default: m.TopupCreditModal })));

const StudioLoadingFallback: React.FC = () => (
  <div className="min-h-screen bg-[#ffffff] flex items-center justify-center p-6">
    <div className="flex items-center gap-3 px-4 py-3 rounded-[8px] border border-[#dddee1] bg-[#fafbfc] text-[13.5px] font-medium text-[#505258]">
      <span className="w-4 h-4 rounded-full border-2 border-[#1868db] border-t-transparent animate-spin" />
      <span>Loading studio workspace...</span>
    </div>
  </div>
);

const DEFAULT_SELECTION: MatrixSelection = {
  subject: 'woman',
  customSubjectDetails: 'Bagan Royal Lady',
  event: 'thingyan',
  customEventDetails: '',
  location: 'bagan_temples',
  customLocationDetails: '',
  timeAndLighting: 'golden_hour_sunset',
  customLightingDetails: '',
  camera: 'hasselblad_x2d',
  cameraAngle: 'eye_level',
  retouching: 'ultra_realism',
  makeup: 'traditional_myanmar',
  colorGrade: 'kodak_portra',
  aspectRatio: '16:9',
  qualityProfile: '8k_uhd',
  garmentStyle: 'traditional_myanmar_royal',
  garmentFabric: 'Woven Silk with Water Droplets',
  identityLock: 'face_100',
  referenceImage: null,
  referenceImageMale: null,
  referenceImageFemale: null,
  poseExpression: 'looking_at_camera',
  customPoseDetails: '',
  ethnicity: 'burmese',
  customEthnicityDetails: '',
  includeCulturalProps: true,
  culturalPropsDetails: 'Pathein Parasol and Mogok Ruby',
  clothesSwapOption: 'in_app_preset',
  customGarmentImage: null,
  customGarmentDescription: '',
  moodEmotion: 'joyful_celebratory',
  styleStrength: 0.75,
  promptWeight: 0.8,
  customInstruction: ''
};

const CLEAN_RESET_SELECTION: MatrixSelection = {
  subject: '',
  customSubjectDetails: '',
  event: 'skip',
  customEventDetails: '',
  location: 'skip',
  customLocationDetails: '',
  timeAndLighting: 'skip',
  customLightingDetails: '',
  camera: 'skip',
  cameraAngle: 'skip',
  retouching: 'skip',
  makeup: 'skip',
  colorGrade: 'skip',
  aspectRatio: '',
  qualityProfile: 'skip',
  garmentStyle: 'skip',
  garmentFabric: '',
  identityLock: 'no_lock',
  referenceImage: null,
  referenceImageMale: null,
  referenceImageFemale: null,
  poseExpression: 'skip',
  customPoseDetails: '',
  ethnicity: '',
  customEthnicityDetails: '',
  includeCulturalProps: false,
  culturalPropsDetails: '',
  clothesSwapOption: undefined,
  customGarmentImage: null,
  customGarmentDescription: '',
  moodEmotion: 'skip',
  styleStrength: 0.75,
  promptWeight: 0.8,
  customInstruction: ''
};

export default function App() {
  const [isLandingPage, setIsLandingPage] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      if (window.location.hash === '#landing') {
        return true;
      }
    }
    // Open directly into the clean Bitbucket-styled Studio Hub
    return false;
  });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<AuthMode>('signin');
  const [authTargetSection, setAuthTargetSection] = useState<string | undefined>(undefined);
  const [activeMainSection, setActiveMainSection] = useState<'portal' | 'video-prompt' | 'photo-prompt' | 'detail-burmese' | 'community' | 'product-studio' | 'wedding-studio'>('portal');
  const [detailBurmeseRoom, setDetailBurmeseRoom] = useState<DetailBurmeseRoom>('prompt-builder');
  const [activeView, setActiveView] = useState<NavView>('portal');
  const [engine, setEngine] = useState<string>('midjourney-v6');
  const [language, setLanguage] = useState<Language>('en');
  const [selection, setSelection] = useState<MatrixSelection>(DEFAULT_SELECTION);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isUserDashboardOpen, setIsUserDashboardOpen] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<UserProfile>(StorageService.getCurrentUser());
  const [photoToTextImage, setPhotoToTextImage] = useState<string | null>(null);
  const [photoStudioInitialPrompt, setPhotoStudioInitialPrompt] = useState<string>('');
  const [photoStudioInitialRatio, setPhotoStudioInitialRatio] = useState<string | undefined>(undefined);
  const [photoStudioInitialRefPhoto, setPhotoStudioInitialRefPhoto] = useState<string | null>(null);
  const [photoStudioInitialRefPhotos, setPhotoStudioInitialRefPhotos] = useState<
    (string | { url: string; name?: string; id?: string; role?: 'character' | 'garment' | 'style' | 'background' })[]
  >([]);
  const [photoStudioChosenOptions, setPhotoStudioChosenOptions] = useState<
    { label: string; value: string; emoji?: string }[]
  >([]);
  const [maintenance, setMaintenance] = useState<MaintenanceSettings | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [isGlobalTopupOpen, setIsGlobalTopupOpen] = useState<boolean>(false);
  const [globalTopupPkgId, setGlobalTopupPkgId] = useState<'starter' | 'creator' | 'master'>('creator');

  // Global top-up modal event listener
  useEffect(() => {
    const handler = (e: any) => {
      if (e?.detail?.packageId) setGlobalTopupPkgId(e.detail.packageId);
      setIsGlobalTopupOpen(true);
    };
    window.addEventListener('open-topup-pricing', handler);
    return () => window.removeEventListener('open-topup-pricing', handler);
  }, []);

  // 🇲🇲 Sync HTML language attribute and class for Noto Sans Myanmar typography
  useEffect(() => {
    document.documentElement.lang = language;
    if (language === 'my') {
      document.documentElement.classList.add('lang-my');
      document.body.classList.add('lang-my');
    } else {
      document.documentElement.classList.remove('lang-my');
      document.body.classList.remove('lang-my');
    }
  }, [language]);

  // Check Maintenance mode & Admin status from Central Hub (:4000/api/public/settings)
  useEffect(() => {
    const checkSystemStatus = async () => {
      try {
        const [meRes, settingsRes] = await Promise.all([
          CentralAuthClient.me(),
          fetch(`${getCentralAuthUrl()}/api/public/settings`).then(r => (r.ok ? r.json() : null)).catch(() => null)
        ]);
        setIsAdmin(meRes.user?.role === 'admin');
        if (settingsRes?.settings) {
          const msg = String(settingsRes.settings.maintenanceMessage || '').trim();
          setMaintenance({
            active: Boolean(settingsRes.settings.maintenanceMode),
            notice_en: msg || 'Show Care Studio is temporarily in maintenance mode. Please check back shortly.',
            notice_my: msg || 'စနစ်ပြုပြင်ထိန်းသိမ်းနေပါသဖြင့် ခေတ္တစောင့်ဆိုင်းပေးပါ။'
          });
        }
      } catch {}
    };
    checkSystemStatus();

    const handleAuthChange = () => {
      checkSystemStatus();
    };
    window.addEventListener('showcare-central-auth-changed', handleAuthChange);
    window.addEventListener('supabase-cloud-refresh', handleAuthChange);
    return () => {
      window.removeEventListener('showcare-central-auth-changed', handleAuthChange);
      window.removeEventListener('supabase-cloud-refresh', handleAuthChange);
    };
  }, []);

  // Listen for open-user-profile event
  useEffect(() => {
    const handleOpenProfile = () => setIsUserDashboardOpen(true);
    window.addEventListener('open-user-profile', handleOpenProfile);
    return () => window.removeEventListener('open-user-profile', handleOpenProfile);
  }, []);

  // Admin panel opens only when an authenticated admin triggers open-admin-panel (no public /admin redirect)
  useEffect(() => {
    const handleOpenAdmin = () => {
      if (!isAdmin) return;
      window.open(getSuiteUrls().admin, '_blank', 'noopener,noreferrer');
    };
    window.addEventListener('open-admin-panel', handleOpenAdmin);
    return () => window.removeEventListener('open-admin-panel', handleOpenAdmin);
  }, [isAdmin]);

  // Listen for Supabase login/auth refresh to smoothly transition from landing page
  useEffect(() => {
    const handleAuthRefresh = () => {
      const session = SupabaseService.getSession();
      if (session?.user?.id) {
        setIsLandingPage(false);
      }
    };
    window.addEventListener('supabase-cloud-refresh', handleAuthRefresh);
    return () => window.removeEventListener('supabase-cloud-refresh', handleAuthRefresh);
  }, []);

  // Listen for open-supabase-auth across app & landing page
  useEffect(() => {
    const handleOpenAuth = () => {
      // Login feature removed: auto-unlock and transition to app
      setIsLandingPage(false);
      setIsAuthModalOpen(false);
    };
    window.addEventListener('open-supabase-auth', handleOpenAuth);
    return () => window.removeEventListener('open-supabase-auth', handleOpenAuth);
  }, []);

  const handleAuthSuccess = (_session: any, targetSec?: string) => {
    setIsLandingPage(false);
    setIsAuthModalOpen(false);
    setCurrentUser(StorageService.getCurrentUser());

    if (targetSec) {
      if (targetSec === 'photo-prompt') {
        setActiveMainSection('photo-prompt');
        setActiveView('photo-prompt-studio');
      } else if (targetSec === 'video-prompt') {
        setActiveMainSection('video-prompt');
        setActiveView('video-prompt-studio');
      } else if (targetSec === 'detail-burmese') {
        setActiveMainSection('detail-burmese');
        setDetailBurmeseRoom('prompt-builder');
        setActiveView('prompt-builder');
      } else if (targetSec === 'community') {
        setActiveMainSection('community');
        setActiveView('community');
      } else if (targetSec === 'preset-packs') {
        setActiveMainSection('portal');
        setActiveView('portal');
      } else if (targetSec === 'product-studio') {
        setActiveMainSection('product-studio');
        setActiveView('product-studio');
      } else if (targetSec === 'wedding-studio') {
        setActiveMainSection('wedding-studio');
        setActiveView('wedding-studio');
      } else if (targetSec === 'portal') {
        setActiveMainSection('portal');
        setActiveView('portal');
      }
    }
  };

  const handleLaunchFromLanding = () => {
    setIsLandingPage(false);
  };

  const handleSignInFromLanding = () => {
    const session = SupabaseService.getSession();
    if (session?.user?.id) {
      setIsLandingPage(false);
    } else {
      setAuthModalMode('signin');
      setIsAuthModalOpen(true);
    }
  };

  const handleSendToPhotoPromptStudio = (
    promptText: string,
    options?: {
      ratio?: string;
      referencePhoto?: string | null;
      referencePhotos?: (string | { url: string; name?: string; id?: string; role?: 'character' | 'garment' | 'style' | 'background' })[];
      chosenOptions?: { label: string; value: string; emoji?: string }[];
    }
  ) => {
    setPhotoStudioInitialPrompt(promptText);
    if (options?.ratio) setPhotoStudioInitialRatio(options.ratio);
    if (options?.referencePhoto !== undefined) setPhotoStudioInitialRefPhoto(options.referencePhoto);
    if (options?.referencePhotos && options.referencePhotos.length > 0) {
      setPhotoStudioInitialRefPhotos(options.referencePhotos);
    } else if (options?.referencePhoto) {
      setPhotoStudioInitialRefPhotos([{
        url: options.referencePhoto,
        name: 'Scene Location Plate',
        role: 'background'
      }]);
    } else {
      setPhotoStudioInitialRefPhotos([]);
    }
    if (options?.chosenOptions && options.chosenOptions.length > 0) {
      setPhotoStudioChosenOptions(options.chosenOptions);
    } else {
      setPhotoStudioChosenOptions([]);
    }
    setActiveMainSection('photo-prompt');
    setActiveView('photo-prompt-studio');
  };

  const handleSelectMainSection = (sec: MainSectionType | 'portal') => {
    if (sec === 'scenes-550') {
      setActiveMainSection('community');
      setActiveView('community' as any);
      return;
    }
    if (sec === 'preset-packs') {
      setActiveMainSection('portal');
      setActiveView('portal');
      return;
    }
    if (sec === 'product-studio') {
      setActiveMainSection('product-studio');
      setActiveView('product-studio');
      return;
    }
    if (sec === 'wedding-studio') {
      setActiveMainSection('wedding-studio');
      setActiveView('wedding-studio');
      return;
    }
    setActiveMainSection(sec);
    if (sec === 'video-prompt') setActiveView('video-prompt-studio');
    else if (sec === 'photo-prompt') setActiveView('photo-prompt-studio');
    else if (sec === 'community') setActiveView('community' as any);
    else if (sec === 'detail-burmese') {
      setActiveView('prompt-builder');
      setDetailBurmeseRoom('prompt-builder');
    } else {
      setActiveView('portal');
    }
  };

  const handleNavViewChange = (view: NavView) => {
    setActiveView(view);
    if (view === 'portal') {
      setActiveMainSection('portal');
    } else if (view === 'video-prompt-studio') {
      setActiveMainSection('video-prompt');
    } else if (view === 'photo-prompt-studio') {
      setActiveMainSection('photo-prompt');
    } else if (view === 'preset-packs') {
      setActiveMainSection('portal');
      setActiveView('portal');
    } else if (view === 'product-studio') {
      setActiveMainSection('product-studio');
    } else if (view === 'wedding-studio') {
      setActiveMainSection('wedding-studio');
    } else if (view === 'scenes-550') {
      setActiveMainSection('community');
      setActiveView('community' as any);
    } else {
      setActiveMainSection('detail-burmese');
      setDetailBurmeseRoom(view as DetailBurmeseRoom);
    }
  };

  // Saved prompts collection
  const [savedPrompts, setSavedPrompts] = useState<SavedPromptItem[]>([
    {
      id: 'saved-1',
      title: 'Mandalay Palace Moat Sunset',
      timestamp: 'Yesterday at 4:32 PM',
      prompt: 'Editorial National Geographic photography of an authentic Konbaung Royal Court Noblewoman, gentle honey-olive skin with circular Thanaka paste patterns on cheeks, adorned in Royal Velvet Yadanabon Ein Gyi, Sadon hair coiffure with fragrant Jasmine cascade, looking towards the Mandalay Palace moat at crimson sunset, illuminated by warm golden rim lighting, Hasselblad 100mm f/1.4 lens, 8k resolution --ar 16:9 --style raw --v 6.1',
      metadata: { era: 'Konbaung', ratio: '16:9' }
    },
    {
      id: 'saved-2',
      title: 'Intha Leg Rower Dawn Mist',
      timestamp: '2 days ago',
      prompt: 'National Geographic ethnographic master portrait of an authentic Intha fisherman balancing on one leg on the prow of a wooden longboat, holding a traditional conical bamboo fishing net over calm glass Inle Lake at sunrise mist, Shan misty mountains, Hasselblad 100mm f/1.4 lens --ar 4:5 --style raw --v 6.1',
      metadata: { era: 'Shan State', ratio: '4:5' }
    }
  ]);

  const handleUpdateSelection = (updates: Partial<MatrixSelection>) => {
    setSelection(prev => ({ ...prev, ...updates }));
  };

  const handleResetAll = () => {
    setSelection({ ...CLEAN_RESET_SELECTION });
  };

  // Handle saving a prompt from Prompt Matrix
  const handleSavePrompt = (promptText: string, metadata: any) => {
    const newItem: SavedPromptItem = {
      id: `saved-${Date.now()}`,
      title: `${metadata.archetype || 'Custom'} in ${metadata.setting || 'Heritage Setting'}`,
      prompt: promptText,
      timestamp: 'Just now',
      metadata
    };
    setSavedPrompts(prev => [newItem, ...prev]);
  };

  const handleDeleteSavedPrompt = (id: string) => {
    setSavedPrompts(prev => prev.filter(p => p.id !== id));
  };

  const handleClearAllSaved = () => {
    setSavedPrompts([]);
  };

  // When user clicks "Load Matrix" from Preset Library or Saved Prompts
  const handleLoadPromptToMatrix = (promptText: string) => {
    handleUpdateSelection({ customInstruction: promptText });
    setActiveView('prompt-builder');
  };

  // Generate Prompt Action via backend / API & save to Supabase Cloud
  const handleGeneratePrompt = async (promptText: string) => {
    setIsGenerating(true);
    try {
      if (SupabaseService.isConfigured()) {
        const creditRes = await SupabaseService.deductCredits(1, 'prompt_generation', 'Burmese Detail Master Prompt Generation');
        if (!creditRes.success) {
          alert(creditRes.error || 'Insufficient credits (Requires 1 Credit)');
          setIsGenerating(false);
          return;
        }
        window.dispatchEvent(new CustomEvent('supabase-cloud-refresh'));
      }

      const response = await fetch('/api/generate-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          selection,
          customInstruction: selection.customInstruction || '',
          language
        })
      });
      if (response.ok) {
        const data = await response.json();
        if (data && data.promptData) {
          const generatedMaster = data.promptData.masterPrompt || data.promptData.midjourneyFormat || promptText;
          if (generatedMaster) {
            handleSavePrompt(generatedMaster, {
              archetype: selection.customSubjectDetails || selection.subject || 'Burmese Portrait',
              setting: selection.location || 'Heritage Setting',
              ratio: selection.aspectRatio || '16:9'
            });
            if (SupabaseService.isConfigured() && SupabaseService.getSession()) {
              await SupabaseService.saveHistoryRecord({
                mode: 'burmese-detail',
                masterPrompt: generatedMaster,
                negativePrompt: data.promptData.negativePrompt || '',
                burmeseExplanation: data.promptData.burmeseExplanation || '',
                aspectRatio: selection.aspectRatio || '16:9',
                folder: 'Portraits',
                creditsUsed: 1
              });
              window.dispatchEvent(new Event('supabase-cloud-refresh'));
            }
          }
        }
      }
    } catch (err) {
      console.warn('API generation fallback to client synthesis', err);
    } finally {
      setIsGenerating(false);
    }
  };

  // Export action: prompt file download
  const handleExportPrompt = () => {
    const blob = new Blob(
      [
        `MINGALAR AI STUDIO - BURMESE PROMPT ARCHIVE\n` +
        `Engine: ${engine}\n` +
        `Export Date: ${new Date().toLocaleString()}\n` +
        `----------------------------------------\n\n` +
        savedPrompts.map((p, idx) => `[0${idx + 1}] ${p.title}\n${p.prompt}\n`).join('\n')
      ],
      { type: 'text/plain;charset=utf-8' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mingalar-burmese-prompts-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <SupabaseCloudHub 
      currentUser={currentUser} 
      onUserChange={setCurrentUser}
      isPortal={activeMainSection === 'portal'}
      onNavigateToSection={(sec) => {
        setIsLandingPage(false);
        handleSelectMainSection(sec);
      }}
      onSignOut={() => {
        setIsLandingPage(true);
        setActiveMainSection('portal');
        setActiveView('portal');
      }}
    >
      <div className="min-h-screen bg-[#090a0f] text-[#1c1c1e] font-sans antialiased selection:bg-[#ffd02f] selection:text-[#1c1c1e]">
        {/* Realtime Announcement Banner / Modal / Toast System */}
        <AnnouncementSystem
          language={language}
          isLoggedIn={!!SupabaseService.getSession()?.user?.id}
        />

        {/* Global Maintenance Mode Gate (Admins & Admin panel bypass) */}
        {maintenance?.active && !isAdmin ? (
          <MaintenanceScreen
            settings={maintenance}
            language={language}
            onOpenLogin={() => {
              setAuthModalMode('signin');
              setIsAuthModalOpen(true);
            }}
          />
        ) : (
        <AnimatePresence mode="wait">
          {isLandingPage ? (
            <motion.div
              key="landing-page"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Suspense fallback={<StudioLoadingFallback />}>
                <MasterLandingPage
                  onLaunch={handleLaunchFromLanding}
                  onSignIn={handleSignInFromLanding}
                  language={language}
                  onLanguageChange={setLanguage}
                  isLoggedIn={Boolean(SupabaseService.getSession()?.user?.id)}
                  onOpenScenes={() => {
                    setIsLandingPage(false);
                    setActiveMainSection('community');
                    setActiveView('community' as any);
                  }}
                />
              </Suspense>
            </motion.div>
          ) : (
            <motion.div
              key="studio-app"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div>
                <main className="relative min-h-screen w-full overflow-x-hidden">
                  <ScrollProgressBar />
                  <Suspense fallback={<StudioLoadingFallback />}>
                  
                  {/* SECTION 0: Portal Entry Hub */}
                  {activeMainSection === 'portal' && (
                    <MainPortalHub
                      onSelectSection={handleSelectMainSection}
                      currentUser={currentUser}
                      onOpenProfile={() => setIsUserDashboardOpen(true)}
                      onOpenLanding={() => setIsLandingPage(true)}
                      onOpenScenes={() => {
                        setActiveMainSection('community');
                        setActiveView('community' as any);
                      }}
                    />
                  )}

            {/* SECTION 1: Video Prompt Studio */}
            {activeView !== 'scenes-550' && activeMainSection === 'video-prompt' && (
              <div className="bb-theme-scope">
                <VideoPromptStudio
                  onBackToMatrix={() => {
                    setActiveMainSection('detail-burmese');
                    setDetailBurmeseRoom('prompt-builder');
                    setActiveView('prompt-builder');
                  }}
                  onBackToPortal={() => {
                    setActiveMainSection('portal');
                    setActiveView('portal');
                  }}
                />
              </div>
            )}

            {/* SECTION 2: Photo Prompt Studio */}
            {activeView !== 'scenes-550' && activeMainSection === 'photo-prompt' && (
              <div className="bb-theme-scope">
                <PhotoPromptStudio
                  initialPrompt={photoStudioInitialPrompt}
                  initialRatio={photoStudioInitialRatio}
                  initialRefPhoto={photoStudioInitialRefPhoto}
                  initialRefPhotos={photoStudioInitialRefPhotos}
                  initialChosenOptions={photoStudioChosenOptions}
                  onNavigateView={(view, photo) => {
                    if (photo) setPhotoToTextImage(photo);
                    handleNavViewChange(view);
                  }}
                  onBackToMatrix={() => {
                    setActiveMainSection('detail-burmese');
                    setDetailBurmeseRoom('prompt-builder');
                    setActiveView('prompt-builder');
                  }}
                  onBackToPortal={() => {
                    setActiveMainSection('portal');
                    setActiveView('portal');
                  }}
                  onOpenProfile={() => setIsUserDashboardOpen(true)}
                />
              </div>
            )}

            {/* SECTION 3: Clean 4-Step Burmese Prompt Studio */}
            {activeView !== 'scenes-550' && activeMainSection === 'detail-burmese' && (
              <BurmesePromptStudio4Step
                onBackToPortal={() => {
                  setActiveMainSection('portal');
                  setActiveView('portal');
                }}
                onSendToPhotoStudio={handleSendToPhotoPromptStudio}
                savedPrompts={savedPrompts}
                onSavePrompt={handleSavePrompt}
                onDeleteSavedPrompt={handleDeleteSavedPrompt}
              />
            )}

            {/* SECTION 4: Community Showcase & 1-Click Prompt Remix & 550+ Scenes */}
            {activeMainSection === 'community' && (
              <div className="bb-theme-scope">
                <CommunityShowcaseHub
                  language={language}
                  initialTab="scenes-550"
                  onBackToPortal={() => {
                    setActiveMainSection('portal');
                    setActiveView('portal');
                  }}
                  onRemixToPhotoStudio={(prompt, ratio, bgImage, extraOptions) => {
                    handleSendToPhotoPromptStudio(prompt, {
                      ratio: ratio || '16:9',
                      referencePhoto: bgImage || null,
                      referencePhotos: extraOptions?.referencePhotos || (bgImage ? [{ url: bgImage, name: 'Scene Location Plate', role: 'background' }] : []),
                      chosenOptions: extraOptions?.chosenOptions || []
                    });
                    setActiveMainSection('photo-prompt');
                    setActiveView('photo-prompt-studio');
                  }}
                  onRemixToMatrix={(prompt) => {
                    handleLoadPromptToMatrix(prompt);
                    setActiveMainSection('detail-burmese');
                    setDetailBurmeseRoom('prompt-builder');
                    setActiveView('prompt-builder');
                  }}
                />
              </div>
            )}

            {/* SECTION 5: Minimal 1-Step Product Ad Studio */}
            {activeMainSection === 'product-studio' && (
              <ProductAdStudioSimple
                onBackToPortal={() => {
                  setActiveMainSection('portal');
                  setActiveView('portal');
                }}
                onNavigateToPhotoStudio={(prompt, photo) => {
                  setPhotoStudioInitialPrompt(prompt);
                  if (photo) setPhotoStudioInitialRefPhoto(photo);
                  setActiveMainSection('photo-prompt');
                  setActiveView('photo-prompt-studio');
                }}
              />
            )}

            {/* SECTION 6: Dedicated 1-Section Wedding Couple Studio (Zero Popups) */}
            {activeMainSection === 'wedding-studio' && (
              <WeddingStudioView
                onBackToPortal={() => {
                  setActiveMainSection('portal');
                  setActiveView('portal');
                }}
                onOpenProfile={() => setIsUserDashboardOpen(true)}
                onOpenPhotoStudio={(prompt, photo) => {
                  if (prompt) setPhotoStudioInitialPrompt(prompt);
                  if (photo) setPhotoStudioInitialRefPhoto(photo);
                  setActiveMainSection('photo-prompt');
                  setActiveView('photo-prompt-studio');
                }}
              />
            )}

                  </Suspense>
                </main>
        </div>
      </motion.div>
    )}
  </AnimatePresence>
)}

        {/* User Dashboard Modal */}
        {isUserDashboardOpen && (
          <Suspense fallback={null}>
            <div className="bb-theme-scope min-h-0">
              <UserDashboardModal
                isOpen={isUserDashboardOpen}
                onClose={() => setIsUserDashboardOpen(false)}
                currentUser={currentUser}
                onUserUpdate={setCurrentUser}
                language={language}
                onSelectPromptToUse={handleLoadPromptToMatrix}
              />
            </div>
          </Suspense>
        )}

        {/* Production-Grade Auth Suite Modal */}
        {isAuthModalOpen && (
          <Suspense fallback={null}>
            <AuthPage
              isOpen={isAuthModalOpen}
              onClose={() => setIsAuthModalOpen(false)}
              initialMode={authModalMode}
              targetSection={authTargetSection}
              language={language}
              onLanguageChange={setLanguage}
              onAuthSuccess={handleAuthSuccess}
            />
          </Suspense>
        )}

        {/* User Credit Top-Up & Payment Processing Modal */}
        {isGlobalTopupOpen && (
          <Suspense fallback={null}>
            <TopupCreditModal
              isOpen={isGlobalTopupOpen}
              onClose={() => setIsGlobalTopupOpen(false)}
              language={language}
              currentUser={currentUser}
              onUserUpdate={setCurrentUser}
              initialPackageId={globalTopupPkgId}
            />
          </Suspense>
        )}

        {/* PWA Mobile Native Installation Prompt */}
        <PWAInstallPrompt />

      </div>
    </SupabaseCloudHub>
  );
}
