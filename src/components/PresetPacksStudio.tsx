import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles, Camera, ArrowLeft, Upload, Check, Download, Share2, 
  RefreshCw, Eye, EyeOff, Sliders, Shield, Award, Briefcase, GraduationCap,
  Heart, Plane, Clock, Baby, ChevronRight, Copy, CheckCircle2, AlertCircle, Loader2, Maximize2
} from 'lucide-react';
import { SupabaseService } from '../utils/supabaseClient';
import { StorageService } from '../utils/storageService';

// Demo face portraits for quick 1-click testing
const DEMO_AVATARS = [
  {
    id: 'demo-myanmar-female',
    name: 'May Thu (Myanmar)',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80',
    gender: 'female'
  },
  {
    id: 'demo-asian-male',
    name: 'Kyaw Zayar (Asian)',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop&q=80',
    gender: 'male'
  },
  {
    id: 'demo-western-female',
    name: 'Sophia (Editorial)',
    url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&auto=format&fit=crop&q=80',
    gender: 'female'
  },
  {
    id: 'demo-executive-male',
    name: 'David (Executive)',
    url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&auto=format&fit=crop&q=80',
    gender: 'male'
  }
];

// Preset Pack Categories & Presets
export interface PresetItem {
  id: string;
  category: 'headshot' | 'graduation' | 'wedding' | 'heritage' | 'travel' | 'vintage' | 'baby';
  titleEn: string;
  titleMm: string;
  badge: string;
  desc: string;
  previewUrl: string;
  prompt: string;
  aspectRatio: string;
}

export const PRESET_PACKS: PresetItem[] = [
  // 👔 1. LinkedIn & Executive Headshots
  {
    id: 'headshot-glass-office',
    category: 'headshot',
    titleEn: 'Modern Glass Office Blazer',
    titleMm: 'ခေတ်မီရုံးခန်း စတိုင် ကုတ်အင်္ကျီ',
    badge: 'Best Seller',
    desc: 'High-end CEO / Executive profile with blurred architectural glass high-rise backdrop, warm rim light, and tailored navy blazer.',
    previewUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&auto=format&fit=crop&q=80',
    prompt: 'Professional corporate executive portrait, modern architectural glass office with soft natural bokeh, tailored navy executive blazer, confident warm smile, 85mm portrait lens, f/2.0 aperture, cinematic key lighting, crisp sharp eyes, 8k resolution, authentic skin micro-pores',
    aspectRatio: '4:5'
  },
  {
    id: 'headshot-charcoal-studio',
    category: 'headshot',
    titleEn: 'Charcoal Minimalist Studio Suit',
    titleMm: 'စတူဒီယို အနက်ရောင် ကုတ်အင်္ကျီ',
    badge: 'Executive',
    desc: 'Classic Peter Lindbergh style studio headshot with textured charcoal backdrop, crisp beauty-dish lighting, and sharp tailored suit.',
    previewUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=600&auto=format&fit=crop&q=80',
    prompt: 'Editorial studio business portrait, deep textured charcoal gray backdrop, tailored bespoke wool suit, subtle rim separation light, Rembrandt portrait illumination, commanding confident expression, 100MP Hasselblad quality, tack-sharp focus',
    aspectRatio: '4:5'
  },
  {
    id: 'headshot-tech-founder',
    category: 'headshot',
    titleEn: 'Silicon Valley Founder Casual',
    titleMm: 'နည်းပညာလုပ်ငန်းရှင် စတိုင်',
    badge: 'Popular',
    desc: 'Modern tech startup founder aesthetic with premium cashmere crewneck, warm Scandinavian wooden loft interior, and soft sunbeams.',
    previewUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=600&auto=format&fit=crop&q=80',
    prompt: 'Modern tech entrepreneur casual portrait, warm natural light inside modern wooden loft, premium minimalist dark crewneck, relaxed natural posture, genuine friendly smile, Leica M11 documentary aesthetic, 8k',
    aspectRatio: '4:5'
  },

  // 🎓 2. Graduation Ceremony
  {
    id: 'graduation-oxford-gown',
    category: 'graduation',
    titleEn: 'Honor Gown & Mortarboard',
    titleMm: 'ဘွဲ့ဂါဝန်နှင့် ဘွဲ့ဦးထုပ် စတိုင်',
    badge: 'Milestone',
    desc: 'Proud graduation moment in black velvet academic regalia, mortarboard cap with golden tassel, and red ribbon diploma.',
    previewUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=600&auto=format&fit=crop&q=80',
    prompt: 'Celebratory academic graduation portrait, wearing traditional black velvet graduation gown and mortarboard cap with golden tassel, holding rolled diploma tied with red satin ribbon, university sandstone colonnade background with sunburst flare, radiant joyful smile, crisp optical clarity',
    aspectRatio: '4:5'
  },
  {
    id: 'graduation-campus-lawn',
    category: 'graduation',
    titleEn: 'Convocation Lawn Golden Hour',
    titleMm: 'တက္ကသိုလ်ပရဝုဏ် ဘွဲ့နှင်းသဘင်',
    badge: 'Festive',
    desc: 'Joyous outdoor convocation on lush university campus lawn with golden sunset backlight and flying festive ribbons.',
    previewUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=600&auto=format&fit=crop&q=80',
    prompt: 'Joyful outdoor graduation portrait on historic university campus green lawn, wearing tailored graduation sash and elegant gown, holding leather-bound degree folder, warm golden hour sunbeams filtering through campus trees, authentic emotional pride, 85mm f/1.4 creamy bokeh',
    aspectRatio: '4:5'
  },

  // 👰 3. Pre-Wedding & Couple Studio
  {
    id: 'wedding-sunset-beach',
    category: 'wedding',
    titleEn: 'Romantic Sunset Beach Bridal',
    titleMm: 'ကမ်းခြေ နေဝင်ချိန် မင်္ဂလာစတိုင်',
    badge: 'Dreamy',
    desc: 'Ethereal sunset beach romance with sweeping flowing white lace bridal gown, rose-gold horizon glow, and ocean breeze.',
    previewUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&auto=format&fit=crop&q=80',
    prompt: 'Breathtaking bridal pre-wedding portrait on tropical white sand beach at golden hour sunset, wearing sweeping ivory lace gown with flowing veil catching sea breeze, calm gentle waves with rose-gold light reflections, warm romantic atmosphere, 8k master cinematography',
    aspectRatio: '4:5'
  },
  {
    id: 'wedding-floral-archway',
    category: 'wedding',
    titleEn: 'Luxury Floral Arch & Fairylights',
    titleMm: 'ပန်းမုခ်ဝနှင့် မီးရောင်စုံ စတူဒီယို',
    badge: 'Luxury',
    desc: 'Opulent evening bridal hall framed by pastel English roses, white orchids, and hundred glowing amber fairy lights.',
    previewUrl: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=600&auto=format&fit=crop&q=80',
    prompt: 'Opulent evening wedding photography, framed under lavish grand archway of fresh ivory roses, blush peonies, and weeping wisteria, twinkling warm fairy lights and hanging crystal chandeliers, elegant formal attire, soft volumetric rim glow, Hasselblad medium-format detail',
    aspectRatio: '4:5'
  },
  {
    id: 'wedding-burmese-royal',
    category: 'wedding',
    titleEn: 'Traditional Burmese Royal Wedding',
    titleMm: 'မြန်မာ့ရိုးရာ ရွှေချည်ထိုး မင်္ဂလာဝတ်စုံ',
    badge: 'Cultural',
    desc: 'Regal Myanmar wedding attire in authentic gold-threaded Luntaya Acheik silk htamein, matching Yinzi blouse, and delicate jasmine garlands.',
    previewUrl: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=600&auto=format&fit=crop&q=80',
    prompt: 'Regal traditional Burmese wedding portrait, wearing authentic heavy Luntaya Acheik handwoven silk wrap with shimmering gold Zardosi thread embroidery, tailored silk yinzi jacket, traditional Myanmar high chignon adorned with fragrant white jasmine flowers, warm teakwood palace pavilion background with glowing brass lanterns, 8k',
    aspectRatio: '4:5'
  },

  // 🇲🇲 4. Myanmar Royal & Heritage
  {
    id: 'heritage-bagan-sunset',
    category: 'heritage',
    titleEn: 'Bagan Terracotta Sunset & Thanaka',
    titleMm: 'ပုဂံနေဝင်ချိန် သနပ်ခါးပါးကွက်စတိုင်',
    badge: 'Heritage',
    desc: 'Enchanting Bagan panoramic plain at golden hour with ancient terracotta brick textures, circular Thanaka on cheeks, and silk Acheik longyi.',
    previewUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&auto=format&fit=crop&q=80',
    prompt: 'Photorealistic Myanmar cultural heritage portrait situated at ancient Bagan archaeological plain, wearing traditional Burmese patterned silk htamein and sheer silk shawl, delicate authentic circular Thanaka paste brushed onto cheeks, warm golden hour sunset light casting elongated shadows across terracotta brickwork, 85mm f/1.8 lens, 8k',
    aspectRatio: '4:5'
  },
  {
    id: 'heritage-mandalay-palace',
    category: 'heritage',
    titleEn: 'Mandalay Palace Gilded Court',
    titleMm: 'မန္တလေးနန်းတော် ရွှေရောင်နန်းတွင်း',
    badge: 'Regal',
    desc: 'Royal Konbaung court elegance with crimson lacquered teakwood pillars, ornate gold foil carvings, and royal silk drape.',
    previewUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80',
    prompt: 'Majestic Myanmar Konbaung royal court portrait, standing beside crimson lacquered and gilded teakwood columns of Mandalay palace, wearing intricate royal embroidered silk robe with Dona-Yone winged collar, regal dignified posture, warm volumetric key lighting, ultra-high resolution',
    aspectRatio: '4:5'
  },

  // ✈️ 5. Luxury Travel & Jetsetter
  {
    id: 'travel-paris-eiffel',
    category: 'travel',
    titleEn: 'Parisian Morning at Trocadéro',
    titleMm: 'ပါရီ အီဖယ်မျှော်စင် ကော်ဖီဆိုင်စတိုင်',
    badge: 'Wanderlust',
    desc: 'Chic Parisian lifestyle portrait on Parisian terrace cafe overlooking Eiffel Tower in soft morning sunrise mist.',
    previewUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&auto=format&fit=crop&q=80',
    prompt: 'Chic Parisian lifestyle travel portrait sitting at quaint bistro sidewalk cafe terrace overlooking distant Eiffel Tower, drinking porcelain cup of cafe au lait, wearing tailored beige trench coat and chic sunglasses, soft morning dawn light with Paris cobblestone reflections, 35mm street photography film aesthetic',
    aspectRatio: '4:5'
  },
  {
    id: 'travel-swiss-alps',
    category: 'travel',
    titleEn: 'Swiss Alps Luxury Winter Chalet',
    titleMm: 'ဆွစ်ဇာလန် နှင်းတောင်အပန်းဖြေစတိုင်',
    badge: 'Winter',
    desc: 'Cozy winter luxury on snowy timber balcony of Zermatt chalet with snow-capped Matterhorn peaks and warm cashmere coat.',
    previewUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80',
    prompt: 'Luxury winter travel portrait standing on rustic timber chalet balcony in Swiss Alps, snow-covered pine trees and majestic snowy mountain peaks in background, wearing plush cream cashmere puffer jacket and wool scarf, holding steaming mug, crisp crystalline winter sunlight with gentle lens flare, 8k',
    aspectRatio: '4:5'
  },
  {
    id: 'travel-santorini-aegean',
    category: 'travel',
    titleEn: 'Santorini Blue Dome & Aegean Sea',
    titleMm: 'ဂရိ စန်တိုရီနီ ကျွန်းအလှစတိုင်',
    badge: 'Summer',
    desc: 'Crisp whitewashed cliffside balcony in Oia Santorini overlooking sapphire Aegean sea with vibrant pink bougainvillea.',
    previewUrl: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=600&auto=format&fit=crop&q=80',
    prompt: 'Vibrant Mediterranean summer travel portrait in Oia Santorini, standing against brilliant whitewashed stucco terrace with iconic cobalt blue domes and deep azure Aegean Sea, cascading fuchsia bougainvillea flowers, wearing flowing linen resort attire, clear radiant Mediterranean sunlight, 8k',
    aspectRatio: '4:5'
  },

  // 🌸 6. Vintage 1950s Yangon Retro
  {
    id: 'vintage-1950s-rangoon',
    category: 'vintage',
    titleEn: '1950s Golden Era Classic Yangon',
    titleMm: '၁၉၅၀ အတိတ်လွမ်း ရန်ကုန်စတိုင်',
    badge: 'Retro',
    desc: 'Timeless mid-century portraiture with warm Kodak Portra archival film grain, vintage wooden louvers, and nostalgic smile.',
    previewUrl: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=600&auto=format&fit=crop&q=80',
    prompt: 'Nostalgic 1950s mid-century vintage portrait, classic teakwood tea shop setting in historic Rangoon, warm sepia and amber film grain, Kodak Portra 160 color grading, tailored vintage cotton shirt and silk wrap, gentle halation around vintage tungsten lamps, soulful emotional depth, 8k',
    aspectRatio: '4:5'
  },

  // 👶 7. Milestone & Family
  {
    id: 'baby-pastel-dream',
    category: 'baby',
    titleEn: '1st Birthday Pastel Balloon Studio',
    titleMm: 'ကလေး ၁ နှစ်ပြည့် အမှတ်တရ စတူဒီယို',
    badge: 'Adorable',
    desc: 'Charming milestone baby photo in soft pastel cream, peach and sage balloons with gentle warm studio daylight.',
    previewUrl: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=600&auto=format&fit=crop&q=80',
    prompt: 'Delightful 1st birthday milestone portrait studio, surrounded by organic pastel balloons, delicate wooden toys, and soft warm fleece carpet, soft gentle studio window light, adorable joyful sparkling eyes and natural sweet baby smile, clean shallow depth of field, 8k master photography',
    aspectRatio: '1:1'
  }
];

interface PresetPacksStudioProps {
  onBackToPortal: () => void;
  onOpenProfile?: () => void;
  onNavigateToPhotoStudio?: (prompt: string, refPhoto: string) => void;
}

export const PresetPacksStudio: React.FC<PresetPacksStudioProps> = ({
  onBackToPortal,
  onOpenProfile,
  onNavigateToPhotoStudio
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPreset, setSelectedPreset] = useState<PresetItem>(PRESET_PACKS[0]);
  const [userPhoto, setUserPhoto] = useState<string | null>(DEMO_AVATARS[0].url);
  const [userPhotoName, setUserPhotoName] = useState<string>(DEMO_AVATARS[0].name);
  const [isFaceLockActive, setIsFaceLockActive] = useState<boolean>(true);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [sliderPosition, setSliderPosition] = useState<number>(50);
  const [userCredits, setUserCredits] = useState<number>(() => {
    return StorageService.getCurrentUser()?.credits ?? 2500;
  });
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [showWatermark, setShowWatermark] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const sliderContainerRef = useRef<HTMLDivElement>(null);
  const [isDraggingSlider, setIsDraggingSlider] = useState<boolean>(false);

  // Sync user credits
  useEffect(() => {
    const session = SupabaseService.getSession();
    if (session?.user?.id) {
      SupabaseService.getUserProfile(session.user.id).then(res => {
        if (res?.credits !== undefined) setUserCredits(res.credits);
      });
    }
  }, []);

  // Filter presets
  const filteredPresets = selectedCategory === 'all'
    ? PRESET_PACKS
    : PRESET_PACKS.filter(p => p.category === selectedCategory);

  // File upload handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorNotice('Please upload a valid image file (PNG, JPG, WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        setUserPhoto(result);
        setUserPhotoName(file.name);
        setGeneratedImage(null);
        setErrorNotice(null);
      }
    };
    reader.readAsDataURL(file);
  };

  // 1-Click Generate Action
  const handleGeneratePack = async (targetPreset?: PresetItem) => {
    const preset = targetPreset || selectedPreset;
    if (!userPhoto) {
      setErrorNotice('Please select or upload your portrait photo first!');
      return;
    }
    if (isGenerating) return;

    setErrorNotice(null);
    setSuccessNotice(null);
    setIsGenerating(true);

    try {
      const creditCost = 8; // 2K High-Res Pack Cost
      const session = SupabaseService.getSession();
      if (session && SupabaseService.isConfigured()) {
        const deductRes = await SupabaseService.deductCredits(
          creditCost,
          'photo_generation',
          `1-Click Pack: ${preset.titleEn}`
        );
        if (!deductRes.success) {
          setErrorNotice(deductRes.error || `Insufficient credits. Requires ${creditCost} Credits.`);
          setIsGenerating(false);
          return;
        }
        setUserCredits(prev => Math.max(0, prev - creditCost));
      } else {
        const currentUser = StorageService.getCurrentUser();
        if ((currentUser.credits || 0) < creditCost) {
          setErrorNotice(`Insufficient credits. Requires ${creditCost} Credits.`);
          setIsGenerating(false);
          return;
        }
        currentUser.credits = Math.max(0, (currentUser.credits || 0) - creditCost);
        StorageService.setCurrentUser(currentUser);
        setUserCredits(currentUser.credits);
      }

      // Build 100% Face Lock directive
      let compositePrompt = preset.prompt;
      if (isFaceLockActive) {
        compositePrompt = `100% exact facial likeness, identical eyes nose lips, preserved facial bone structure and natural skin micro-pores from the reference photo, zero face alteration, same subject, ${compositePrompt}`;
      }

      const res = await fetch('/api/photo-studio/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: compositePrompt,
          model: 'nano-banana-2',
          aspectRatio: preset.aspectRatio || '4:5',
          resolution: '2k',
          count: 1,
          referenceImage: userPhoto,
          referenceImages: [userPhoto],
          referenceImagesWithRoles: [
            {
              url: userPhoto,
              name: userPhotoName || 'User Portrait Photo',
              role: 'character'
            }
          ]
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success || !data.images?.[0]) {
        throw new Error(data?.error || 'Generation failed. Please try again.');
      }

      setGeneratedImage(data.images[0]);
      setSliderPosition(50);
      setSuccessNotice(`🎉 ${preset.titleEn} generated successfully!`);
    } catch (err: any) {
      console.error('[PresetPacksStudio] Generation error:', err);
      setErrorNotice(err?.message || 'Generation failed. Check your network or API status.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Interactive Split Slider Drag Handlers
  const handleSliderMove = (clientX: number) => {
    if (!sliderContainerRef.current) return;
    const rect = sliderContainerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(percentage);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length > 0) handleSliderMove(e.touches[0].clientX);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDraggingSlider) handleSliderMove(e.clientX);
  };

  // Download Output
  const handleDownloadImage = (withWatermark: boolean = false) => {
    if (!generatedImage) return;
    const a = document.createElement('a');
    a.href = generatedImage;
    a.download = `show-ai-${selectedPreset.id}-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="min-h-screen bg-[#08080c] text-white flex flex-col relative selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[140px]" />
        <div className="absolute top-1/3 right-10 w-96 h-96 bg-emerald-600/10 rounded-full blur-[140px]" />
        <div className="absolute bottom-10 left-1/3 w-96 h-96 bg-amber-600/5 rounded-full blur-[140px]" />
      </div>

      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#0d0d12]/90 backdrop-blur-xl border-b border-zinc-800/80 px-4 sm:px-6 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToPortal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-700/80 text-xs font-semibold transition-all cursor-pointer shadow-sm active:scale-95"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Portal Hub</span>
          </button>
          <div className="h-4 w-px bg-zinc-700 hidden sm:block" />
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <h1 className="text-sm sm:text-base font-bold text-white tracking-wide flex items-center gap-1.5">
              <span>1-Click Preset Packs</span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-400 border border-emerald-500/30">
                Instant Viral
              </span>
            </h1>
          </div>
        </div>

        {/* Right Credits & Profile Pill */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('open-topup-pricing'))}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95"
            title="Claim Free Credits or Top-Up"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>🪙 {userCredits.toLocaleString()}</span>
            <span className="text-[10px] text-amber-400/80 font-normal hidden sm:inline">+ Top-Up</span>
          </button>
          {onOpenProfile && (
            <button
              type="button"
              onClick={onOpenProfile}
              className="p-1.5 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white transition-all cursor-pointer"
              title="User Profile"
            >
              <Award className="w-4 h-4 text-emerald-400" />
            </button>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 lg:py-8 space-y-8">
        
        {/* Banner Hero */}
        <div className="rounded-2xl p-6 sm:p-8 bg-gradient-to-r from-purple-950/40 via-zinc-900/90 to-emerald-950/40 border border-zinc-800 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="max-w-3xl space-y-2.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
              <Sparkles className="w-3 h-3" />
              <span>Prompt ရေးစရာမလိုဘဲ ကလစ်တစ်ချက်ဖြင့် ထုတ်နိုင်သော Viral ဓာတ်ပုံ Pack များ</span>
            </div>
            <h2 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight">
              One Portrait In. Stunning Professional Photos Out.
            </h2>
            <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
              သင့်မျက်နှာပုံ (သို့) မိသားစုပုံ ၁ ပုံ တင်လိုက်ရုံဖြင့် LinkedIn Profile ကုတ်အင်္ကျီ၊ ဘွဲ့နှင်းသဘင်၊ မင်္ဂလာဆောင် စုံတွဲပုံမှသည် ကမ္ဘာလှည့် ခရီးသွားပုံများအထိ 100% မျက်နှာမပြောင်းလဲဘဲ ချက်ချင်း ထုတ်ယူလိုက်ပါ။
            </p>
          </div>
        </div>

        {/* Notices */}
        {errorNotice && (
          <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs sm:text-sm flex items-center justify-between animate-fade-in shadow-lg">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{errorNotice}</span>
            </div>
            <button type="button" onClick={() => setErrorNotice(null)} className="text-rose-400 hover:text-white text-xs font-bold px-2 py-0.5">✕</button>
          </div>
        )}
        {successNotice && (
          <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-800/80 text-emerald-300 text-xs sm:text-sm flex items-center justify-between animate-fade-in shadow-lg">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{successNotice}</span>
            </div>
            <button type="button" onClick={() => setSuccessNotice(null)} className="text-emerald-400 hover:text-white text-xs font-bold px-2 py-0.5">✕</button>
          </div>
        )}

        {/* STEP 1: UPLOAD / SELECT PORTRAIT */}
        <section className="bg-zinc-900/60 rounded-2xl border border-zinc-800 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center border border-emerald-500/40">1</span>
              <h3 className="text-sm sm:text-base font-bold text-white">Choose or Upload Your Portrait Photo</h3>
              <span className="text-zinc-500 text-xs hidden sm:inline">(သင့်မျက်နှာပုံ ရွေးချယ်ပါ)</span>
            </div>

            {/* 100% Face Lock Toggle */}
            <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-full border border-zinc-800">
              <Shield className={`w-3.5 h-3.5 ${isFaceLockActive ? 'text-emerald-400' : 'text-zinc-500'}`} />
              <span className="text-xs font-medium text-zinc-300">100% Face Identity Lock</span>
              <button
                type="button"
                onClick={() => setIsFaceLockActive(!isFaceLockActive)}
                className={`w-8 h-4 rounded-full relative transition-colors cursor-pointer ${isFaceLockActive ? 'bg-emerald-500' : 'bg-zinc-700'}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform ${isFaceLockActive ? 'translate-x-4' : 'translate-x-0'}`} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            {/* Upload Area */}
            <div className="sm:col-span-5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <div
                onClick={() => fileInputRef.current?.click()}
                className="group border-2 border-dashed border-zinc-700 hover:border-emerald-500/80 rounded-xl p-4 flex items-center gap-4 cursor-pointer bg-black/30 hover:bg-emerald-950/10 transition-all"
              >
                {userPhoto ? (
                  <img
                    src={userPhoto}
                    alt="Uploaded Portrait"
                    className="w-16 h-16 rounded-lg object-cover border border-emerald-500/60 shadow-md shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-emerald-400 shrink-0">
                    <Upload className="w-6 h-6" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-white group-hover:text-emerald-300 truncate">
                    {userPhoto ? userPhotoName : 'Click to Upload Your Photo'}
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">Clear front-facing portrait photo recommended</p>
                </div>
              </div>
            </div>

            {/* Quick Demo Models */}
            <div className="sm:col-span-7">
              <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-2">Or Try With Demo Avatars:</p>
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {DEMO_AVATARS.map(avatar => {
                  const isSelected = userPhoto === avatar.url;
                  return (
                    <button
                      key={avatar.id}
                      type="button"
                      onClick={() => {
                        setUserPhoto(avatar.url);
                        setUserPhotoName(avatar.name);
                        setGeneratedImage(null);
                      }}
                      className={`flex items-center gap-2 p-1.5 pr-3 rounded-full border transition-all cursor-pointer shrink-0 ${
                        isSelected
                          ? 'bg-emerald-500/20 border-emerald-500 shadow-sm shadow-emerald-500/20 text-white'
                          : 'bg-zinc-800/60 border-zinc-700/60 hover:bg-zinc-800 text-zinc-300'
                      }`}
                    >
                      <img
                        src={avatar.url}
                        alt={avatar.name}
                        className="w-7 h-7 rounded-full object-cover border border-zinc-600"
                      />
                      <span className="text-xs font-medium">{avatar.name.split(' ')[0]}</span>
                      {isSelected && <Check className="w-3 h-3 text-emerald-400" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* STEP 2: CATEGORY FILTER TABS & PRESET GRID */}
        <section className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center border border-emerald-500/40">2</span>
              <h3 className="text-sm sm:text-base font-bold text-white">Select a Preset Pack</h3>
              <span className="text-zinc-500 text-xs hidden sm:inline">(ရယူလိုသော ပုံစတိုင် ရွေးချယ်ပါ)</span>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {[
              { id: 'all', label: 'All Packs', icon: Sparkles },
              { id: 'headshot', label: '👔 LinkedIn & Office', icon: Briefcase },
              { id: 'graduation', label: '🎓 Graduation', icon: GraduationCap },
              { id: 'wedding', label: '👰 Wedding Studio', icon: Heart },
              { id: 'heritage', label: '🇲🇲 Myanmar Royal', icon: Award },
              { id: 'travel', label: '✈️ Luxury Travel', icon: Plane },
              { id: 'vintage', label: '🌸 Retro 1950s', icon: Clock },
              { id: 'baby', label: '👶 Milestone & Baby', icon: Baby },
            ].map(tab => {
              const isActive = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20'
                      : 'bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 border border-zinc-800'
                  }`}
                >
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Presets Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredPresets.map(preset => {
              const isSelected = selectedPreset.id === preset.id;
              return (
                <div
                  key={preset.id}
                  onClick={() => setSelectedPreset(preset)}
                  className={`group rounded-xl border overflow-hidden cursor-pointer transition-all flex flex-col justify-between relative bg-zinc-900/80 ${
                    isSelected
                      ? 'border-emerald-500 shadow-xl shadow-emerald-500/10 ring-1 ring-emerald-500/50'
                      : 'border-zinc-800/80 hover:border-zinc-700 hover:bg-zinc-850'
                  }`}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-black">
                    <img
                      src={preset.previewUrl}
                      alt={preset.titleEn}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                      {preset.badge}
                    </span>
                    {isSelected && (
                      <span className="absolute top-2.5 left-2.5 w-6 h-6 rounded-full bg-emerald-500 text-black flex items-center justify-center font-bold shadow-md">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    )}
                  </div>

                  <div className="p-3.5 space-y-1.5 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                        {preset.titleEn}
                      </h4>
                      <p className="font-myanmar text-[11px] text-zinc-400 mt-0.5 line-clamp-1">
                        {preset.titleMm}
                      </p>
                      <p className="text-[11px] text-zinc-500 mt-1 line-clamp-2 leading-relaxed">
                        {preset.desc}
                      </p>
                    </div>

                    <div className="pt-2 flex items-center justify-between border-t border-zinc-800/60 mt-2">
                      <span className="text-[10px] font-mono text-zinc-400">Aspect Ratio: {preset.aspectRatio}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedPreset(preset);
                          handleGeneratePack(preset);
                        }}
                        disabled={isGenerating}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px] transition-all cursor-pointer flex items-center gap-1 shadow-xs active:scale-95"
                      >
                        {isGenerating && isSelected ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Sparkles className="w-3 h-3" />
                        )}
                        <span>1-Click</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* STEP 3: ACTION BAR / GENERATE BUTTON */}
        <section className="bg-gradient-to-r from-emerald-950/30 via-zinc-900 to-teal-950/30 rounded-2xl border border-emerald-500/30 p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
          <div className="space-y-1 text-center sm:text-left">
            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <span className="text-sm font-bold text-white">Selected Pack:</span>
              <span className="text-sm font-bold text-emerald-400">{selectedPreset.titleEn}</span>
              <span className="text-xs text-zinc-400 font-myanmar">({selectedPreset.titleMm})</span>
            </div>
            <p className="text-xs text-zinc-400">
              Generates ultra-high resolution photo with 100% facial likeness locking onto your uploaded portrait.
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleGeneratePack()}
            disabled={isGenerating || !userPhoto}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-sm tracking-wide transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                <span>AI Generating Masterpiece...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-slate-950" />
                <span>Generate Photo Now (8 Credits)</span>
              </>
            )}
          </button>
        </section>

        {/* STEP 4: INTERACTIVE BEFORE / AFTER SPLIT SLIDER RESULT */}
        {generatedImage && (
          <section className="bg-zinc-900/80 rounded-2xl border border-zinc-800 p-5 sm:p-7 space-y-5 shadow-2xl animate-fade-in" id="preset-pack-result">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <span>✨ Interactive Before / After Comparison</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-semibold border border-emerald-500/30">
                    2K High-Res
                  </span>
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">Drag the center slider left and right to inspect facial fidelity & lighting transformation.</p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadImage(false)}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Clean 4K</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    setSuccessNotice('Link copied! Share your creation with friends.');
                  }}
                  className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-all cursor-pointer"
                  title="Share Creation"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Split Comparison Slider Component */}
            <div
              ref={sliderContainerRef}
              onMouseDown={() => setIsDraggingSlider(true)}
              onMouseUp={() => setIsDraggingSlider(false)}
              onMouseLeave={() => setIsDraggingSlider(false)}
              onMouseMove={handleMouseMove}
              onTouchMove={handleTouchMove}
              className="relative aspect-[4/5] sm:aspect-[16/9] max-h-[550px] w-full mx-auto rounded-xl overflow-hidden select-none cursor-ew-resize border border-zinc-800 bg-black shadow-2xl"
            >
              {/* After (Generated AI Photo) */}
              <img
                src={generatedImage}
                alt="AI Generated"
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              />

              {/* Before (Original Uploaded Portrait) clipped to sliderPosition */}
              {userPhoto && (
                <div
                  className="absolute inset-0 overflow-hidden pointer-events-none"
                  style={{ width: `${sliderPosition}%` }}
                >
                  <img
                    src={userPhoto}
                    alt="Original Upload"
                    className="absolute inset-0 w-full h-full object-cover max-w-none"
                    style={{ width: sliderContainerRef.current ? `${sliderContainerRef.current.clientWidth}px` : '100%' }}
                  />
                  <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/70 backdrop-blur-md text-[10px] font-bold text-white uppercase border border-zinc-700">
                    Before (Original)
                  </div>
                </div>
              )}

              {/* After Badge */}
              <div className="absolute top-3 right-3 px-2 py-0.5 rounded bg-emerald-500/90 text-slate-950 text-[10px] font-extrabold uppercase shadow-md pointer-events-none">
                After ({selectedPreset.titleEn})
              </div>

              {/* Center Divider Line */}
              <div
                className="absolute top-0 bottom-0 w-1 bg-white shadow-[0_0_12px_rgba(255,255,255,0.8)] pointer-events-none"
                style={{ left: `${sliderPosition}%` }}
              >
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white text-slate-950 flex items-center justify-center shadow-lg font-bold text-xs pointer-events-none">
                  ↔
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-zinc-500 px-1">
              <span>Original Photo</span>
              <span>Slide to Compare</span>
              <span>AI Masterpiece</span>
            </div>
          </section>
        )}

      </main>
    </div>
  );
};
