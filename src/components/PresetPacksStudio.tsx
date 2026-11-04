import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles, Camera, ArrowLeft, Upload, Check, Download, Share2, 
  RefreshCw, Eye, EyeOff, Sliders, Shield, Award, Briefcase, GraduationCap,
  Heart, Plane, Clock, Baby, ChevronRight, Copy, CheckCircle2, AlertCircle, 
  Loader2, Maximize2, ShoppingBag, Video, Image as ImageIcon, Layers, 
  Compass, Zap, Flame, Newspaper, Wand2, Sparkle, X, CheckCheck
} from 'lucide-react';
import { SupabaseService } from '../utils/supabaseClient';
import { StorageService } from '../utils/storageService';
import type { MainSectionType } from './MainPortalHub';

// Demo face portraits for quick 1-click testing
const DEMO_AVATARS = [
  {
    id: 'demo-myanmar-female',
    name: 'May Thu (Myanmar)',
    role: 'Traditional / Heritage',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80',
    gender: 'female'
  },
  {
    id: 'demo-asian-male',
    name: 'Kyaw Zayar (Asian)',
    role: 'Executive / Tech',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop&q=80',
    gender: 'male'
  },
  {
    id: 'demo-western-female',
    name: 'Sophia (Editorial)',
    role: 'Fashion Model',
    url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&auto=format&fit=crop&q=80',
    gender: 'female'
  },
  {
    id: 'demo-executive-male',
    name: 'David (Corporate)',
    role: 'CEO / Founder',
    url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&auto=format&fit=crop&q=80',
    gender: 'male'
  }
];

// Preset Pack Categories & Presets
export interface PresetItem {
  id: string;
  category: 'headshot' | 'graduation' | 'wedding' | 'heritage' | 'travel' | 'magazine' | 'fantasy' | 'vintage' | 'baby';
  titleEn: string;
  titleMm: string;
  badge: string;
  badgeColor?: string;
  desc: string;
  previewUrl: string;
  prompt: string;
  aspectRatio: '1:1' | '4:5' | '9:16' | '16:9';
  magazineOverlay?: 'vogue' | 'forbes' | 'time' | 'gq';
}

export const PRESET_PACKS: PresetItem[] = [
  // 👔 1. LinkedIn & Executive Headshots
  {
    id: 'headshot-glass-office',
    category: 'headshot',
    titleEn: 'Modern Glass Office Blazer',
    titleMm: 'ခေတ်မီရုံးခန်း စတိုင် ကုတ်အင်္ကျီ',
    badge: 'Trending #1',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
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
    badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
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
    badge: 'Startup',
    badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    desc: 'Modern tech startup founder aesthetic with premium cashmere crewneck, warm Scandinavian wooden loft interior, and soft sunbeams.',
    previewUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=600&auto=format&fit=crop&q=80',
    prompt: 'Modern tech entrepreneur casual portrait, warm natural light inside modern wooden loft, premium minimalist dark crewneck, relaxed natural posture, genuine friendly smile, Leica M11 documentary aesthetic, 8k',
    aspectRatio: '4:5'
  },

  // 📰 2. Magazine Editorial Covers
  {
    id: 'magazine-forbes-cover',
    category: 'magazine',
    titleEn: 'Forbes 30 Under 30 Cover',
    titleMm: 'Forbes မဂ္ဂဇင်း မျက်နှာဖုံး စတိုင်',
    badge: 'Viral Cover',
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    desc: 'Prestigious Forbes business magazine cover aesthetic with bold editorial rim lighting, tailored bespoke blazer, and powerhouse gaze.',
    previewUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&auto=format&fit=crop&q=80',
    prompt: 'Prestigious high-fashion business magazine cover portrait, bold editorial rim lighting and subtle warm gold key light, wearing luxury tailored dark blazer, confident visionary leader expression, dark textured studio backdrop with dramatic contrast, Vanity Fair and Forbes magazine lighting, 8k crisp detail',
    aspectRatio: '4:5',
    magazineOverlay: 'forbes'
  },
  {
    id: 'magazine-vogue-editorial',
    category: 'magazine',
    titleEn: 'Vogue Haute Couture Editorial',
    titleMm: 'Vogue ဖက်ရှင် မဂ္ဂဇင်း စတိုင်',
    badge: 'Haute Fashion',
    badgeColor: 'bg-pink-500/20 text-pink-300 border-pink-500/30',
    desc: 'High-fashion international Paris runway cover with sculptural avant-garde garment, dramatic chiaroscuro lighting, and high-fashion model poise.',
    previewUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&auto=format&fit=crop&q=80',
    prompt: 'Haute couture high-fashion editorial magazine cover portrait, wearing avant-garde sculptural designer garment, dramatic chiaroscuro lighting, deep artistic shadows, high-fashion model poise and magnetic gaze, minimalist studio setting, Annie Leibovitz and Mario Testino aesthetic, 8k resolution',
    aspectRatio: '4:5',
    magazineOverlay: 'vogue'
  },

  // 🎓 3. Graduation Ceremony
  {
    id: 'graduation-oxford-gown',
    category: 'graduation',
    titleEn: 'Honor Gown & Mortarboard',
    titleMm: 'ဘွဲ့ဂါဝန်နှင့် ဘွဲ့ဦးထုပ် စတိုင်',
    badge: 'Milestone',
    badgeColor: 'bg-teal-500/20 text-teal-300 border-teal-500/30',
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
    badge: 'Outdoor',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    desc: 'Joyous outdoor convocation on lush university campus lawn with golden sunset backlight and flying festive ribbons.',
    previewUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=600&auto=format&fit=crop&q=80',
    prompt: 'Joyful outdoor graduation portrait on historic university campus green lawn, wearing tailored graduation sash and elegant gown, holding leather-bound degree folder, warm golden hour sunbeams filtering through campus trees, authentic emotional pride, 85mm f/1.4 creamy bokeh',
    aspectRatio: '4:5'
  },

  // 👰 4. Pre-Wedding & Couple Studio
  {
    id: 'wedding-sunset-beach',
    category: 'wedding',
    titleEn: 'Romantic Sunset Beach Bridal',
    titleMm: 'ကမ်းခြေ နေဝင်ချိန် မင်္ဂလာစတိုင်',
    badge: 'Dreamy',
    badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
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
    badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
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
    badge: 'Heritage',
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    desc: 'Regal Myanmar wedding attire in authentic gold-threaded Luntaya Acheik silk htamein, matching Yinzi blouse, and delicate jasmine garlands.',
    previewUrl: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=600&auto=format&fit=crop&q=80',
    prompt: 'Regal traditional Burmese wedding portrait, wearing authentic heavy Luntaya Acheik handwoven silk wrap with shimmering gold Zardosi thread embroidery, tailored silk yinzi jacket, traditional Myanmar high chignon adorned with fragrant white jasmine flowers, warm teakwood palace pavilion background with glowing brass lanterns, 8k',
    aspectRatio: '4:5'
  },

  // 🇲🇲 5. Myanmar Royal & Heritage
  {
    id: 'heritage-bagan-sunset',
    category: 'heritage',
    titleEn: 'Bagan Terracotta Sunset & Thanaka',
    titleMm: 'ပုဂံနေဝင်ဆည်းဆာနှင့် သနပ်ခါးပါးကွက်',
    badge: 'Authentic 🇲🇲',
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    desc: 'Authentic Myanmar cultural portrait with circular leaf-pattern Thanaka on cheeks, pure cotton handwoven pin-ni jacket, and Bagan evening sun.',
    previewUrl: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=600&auto=format&fit=crop&q=80',
    prompt: 'Authentic Burmese cultural portrait, natural fragrant Thanaka paste applied in delicate circular brush strokes on cheeks, wearing traditional handwoven raw cotton Pin-ni eingyi jacket, warm golden hour sun over ancient Pagan red terracotta brick temples in soft background distance, gentle respectful serene expression, 8k National Geographic documentary realism',
    aspectRatio: '4:5'
  },
  {
    id: 'heritage-inle-sunset',
    category: 'heritage',
    titleEn: 'Inle Lake Golden Shan Silk',
    titleMm: 'အင်းလေးကန် နေဝင်ဆည်းဆာနှင့် ရှမ်းပိုးထည်',
    badge: 'Shan Silk',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    desc: 'Peaceful Inle Lake wooden boat terrace at twilight, wearing shimmering Lotus silk shawl, calm mountain reflections, and floating gardens.',
    previewUrl: 'https://images.unsplash.com/photo-1546874177-9e664107314e?w=600&auto=format&fit=crop&q=80',
    prompt: 'Serene portrait on wooden terrace overlooking Inle Lake at twilight, wearing genuine Inle lotus root handwoven silk shawl and Shan traditional jacket, calm mirrored water surface reflecting blue mountains and floating hyacinth gardens, warm lantern glow, 8k crisp realism',
    aspectRatio: '4:5'
  },

  // ✈️ 6. Luxury Travel & Vacation
  {
    id: 'travel-paris-balcony',
    category: 'travel',
    titleEn: 'Paris Haussmann Balcony & Croissant',
    titleMm: 'ပါရီ အီဖယ်မျှော်စင် ရှုခင်း လသာဆောင်',
    badge: 'Wanderlust',
    badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
    desc: 'Chic Parisian morning on ornate wrought-iron balcony with Eiffel Tower view, white linen robe, espresso cup, and soft morning mist.',
    previewUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&auto=format&fit=crop&q=80',
    prompt: 'Chic Parisian lifestyle portrait sitting on wrought iron balcony of classic Haussmann apartment, clear view of Eiffel Tower in soft morning golden light, wearing cozy cream cashmere knitwear, holding porcelain espresso cup on marble bistro table, romantic Paris morning ambience, 35mm cinematic film grain, 8k',
    aspectRatio: '4:5'
  },
  {
    id: 'travel-swiss-alps',
    category: 'travel',
    titleEn: 'Swiss Alps Luxury Chalet & Snow',
    titleMm: 'ဆွစ်ဇာလန် နှင်းတောင်နှင့် ဇိမ်ခံစတိုင်',
    badge: 'Alpine Lux',
    badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
    desc: 'Winter wonderland luxury chalet terrace surrounded by snow-capped alpine peaks, cozy Moncler puffer, steaming cup, and crisp mountain sun.',
    previewUrl: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?w=600&auto=format&fit=crop&q=80',
    prompt: 'Luxury winter vacation portrait on sunlit wooden terrace of five-star Swiss alpine chalet, snow-covered Matterhorn mountain peaks in crisp blue sky, wearing glossy designer winter puffer jacket and wool beanie, holding steaming mug of cocoa, radiant sun flare, crisp ultra-sharp detail, 8k',
    aspectRatio: '4:5'
  },

  // 🧙‍♂️ 7. Fantasy & Sci-Fi Cinematics
  {
    id: 'fantasy-cyberpunk-samurai',
    category: 'fantasy',
    titleEn: 'Cyberpunk 2077 Neon Samurai',
    titleMm: 'ဆိုက်ဘာပန့် နီယွန် စစ်သည်တော်',
    badge: 'Cyberpunk',
    badgeColor: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/30',
    desc: 'Futuristic Neo-Tokyo night street in rain, glowing holographic cyber-katanas, wet asphalt reflections, and neon visor reflections.',
    previewUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80',
    prompt: 'Cinematic futuristic cyberpunk portrait in rain-slicked Neo-Tokyo alleyway, vibrant magenta and cyan holographic neon billboards reflecting in wet asphalt, wearing high-tech matte-black carbon fiber tactical jacket with glowing circuit trims, intense heroic expression, Blade Runner 2049 volumetric fog, 8k resolution',
    aspectRatio: '4:5'
  },

  // 🌸 8. Vintage & Retro Film
  {
    id: 'vintage-kodak-portra',
    category: 'vintage',
    titleEn: 'Kodak Portra 400 90s Golden Nostalgia',
    titleMm: '၁၉၉၀ ခုနှစ်များ ဖလင်ဓာတ်ပုံ စတိုင်',
    badge: 'Analog Vibe',
    badgeColor: 'bg-amber-600/20 text-amber-300 border-amber-600/30',
    desc: 'Warm analog nostalgia with subtle film grain, organic pastel greens, gentle halation, and golden summer memory aesthetic.',
    previewUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80',
    prompt: 'Nostalgic 1990s authentic analog 35mm film photograph, Kodak Portra 400 color science, subtle organic film grain, warm pastel tones and soft highlight halation, golden sunlit meadow, casual vintage 90s wardrobe, spontaneous natural laughter, Leica Summicron 50mm look',
    aspectRatio: '4:5'
  },

  // 👶 9. Milestone & Baby Studio
  {
    id: 'baby-cloud-angel',
    category: 'baby',
    titleEn: 'Ethereal Cloud Angel & Golden Halo',
    titleMm: 'ကလေးငယ် နတ်သမီးလေး စတူဒီယို',
    badge: 'Angel Baby',
    badgeColor: 'bg-rose-400/20 text-rose-300 border-rose-400/30',
    desc: 'Dreamy fairy-tale newborn or baby studio setting with fluffy soft white cloud cushions, miniature feather angel wings, and warm starlight.',
    previewUrl: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=600&auto=format&fit=crop&q=80',
    prompt: 'Enchanting baby studio portrait, nestled gently in fluffy cloud-like soft ivory sheepskin cushions, wearing miniature delicate white feather angel wings, glowing warm starlight fairy lights in dreamy blurred pastel background, innocent sweet peaceful expression, Anne Geddes fine art photography, 8k',
    aspectRatio: '4:5'
  }
];

interface PresetPacksStudioProps {
  onBackToPortal: () => void;
  onOpenProfile?: () => void;
  onNavigateToSection?: (section: MainSectionType) => void;
  onNavigateToPhotoStudio?: (prompt: string, refPhoto?: string) => void;
}

export const PresetPacksStudio: React.FC<PresetPacksStudioProps> = ({
  onBackToPortal,
  onOpenProfile,
  onNavigateToSection,
  onNavigateToPhotoStudio
}) => {
  // State
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPreset, setSelectedPreset] = useState<PresetItem>(PRESET_PACKS[0]);
  const [userPhoto, setUserPhoto] = useState<string | null>(DEMO_AVATARS[0].url);
  const [userPhotoName, setUserPhotoName] = useState<string>(DEMO_AVATARS[0].name);
  const [isFaceLockActive, setIsFaceLockActive] = useState<boolean>(true);
  const [faceLockStrength, setFaceLockStrength] = useState<number>(95);
  const [resolutionTier, setResolutionTier] = useState<'1k' | '2k' | '4k'>('2k');
  const [editorialCover, setEditorialCover] = useState<'none' | 'vogue' | 'forbes' | 'time'>('none');
  const [watermarkEnabled, setWatermarkEnabled] = useState<boolean>(false);
  const [userCredits, setUserCredits] = useState<number>(2500);

  // Generation status
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationStep, setGenerationStep] = useState<string>('Ready');
  const [generationProgress, setGenerationProgress] = useState<number>(0);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [copiedCaption, setCopiedCaption] = useState<boolean>(false);

  // Split Comparison Slider
  const [sliderPosition, setSliderPosition] = useState<number>(50);
  const [isDraggingSlider, setIsDraggingSlider] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'split' | 'result' | 'original'>('split');
  const sliderContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  // Upload handler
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
        setSuccessNotice('Photo uploaded successfully! Choose a preset and transform.');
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
    setGenerationProgress(15);
    setGenerationStep('Extracting 100% facial landmarks & eye geometry...');

    try {
      const creditCost = resolutionTier === '4k' ? 12 : resolutionTier === '2k' ? 8 : 5;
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

      setGenerationProgress(45);
      setGenerationStep(`Rendering ${preset.titleEn} lighting & styling...`);

      // Build 100% Face Lock directive
      let compositePrompt = preset.prompt;
      if (isFaceLockActive) {
        compositePrompt = `100% exact facial likeness (identity lock strength: ${faceLockStrength}%), identical eyes nose lips, preserved facial bone structure, natural skin micro-pores and authentic skin tone from reference Image #1, zero face alteration, same subject person, ${compositePrompt}`;
      }

      // Editorial Cover prompt augment
      if (editorialCover === 'forbes' || preset.magazineOverlay === 'forbes') {
        compositePrompt += `, bold Forbes magazine typography layout aesthetic, authoritative CEO portrait lighting`;
      } else if (editorialCover === 'vogue' || preset.magazineOverlay === 'vogue') {
        compositePrompt += `, Vogue haute-couture editorial typography and magazine cover composition`;
      }

      setGenerationProgress(75);
      setGenerationStep('Finalizing 2K/4K high-res studio composite...');

      const res = await fetch('/api/photo-studio/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: compositePrompt,
          model: 'nano-banana-2',
          aspectRatio: preset.aspectRatio || '4:5',
          resolution: resolutionTier,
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

      setGenerationProgress(100);
      setGenerationStep('Done!');
      setGeneratedImage(data.images[0]);
      setSliderPosition(50);
      setViewMode('split');
      setSuccessNotice(`🎉 ${preset.titleEn} generated with 100% face likeness!`);
    } catch (err: any) {
      console.error('[PresetPacksStudio] Generation error:', err);
      setErrorNotice(err?.message || 'Generation failed. Check your network or API status.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Slider Drag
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
  const handleDownloadImage = () => {
    if (!generatedImage) return;
    const a = document.createElement('a');
    a.href = generatedImage;
    a.download = `show-ai-portrait-${selectedPreset.id}-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Copy Viral Social Caption in Burmese + English
  const handleCopyCaption = () => {
    const caption = `✨ ${selectedPreset.titleEn} (${selectedPreset.titleMm})
🇲🇲 SHOW AI Studio ဖြင့် မျက်နှာရုပ်သွင်ပြင် ၁၀၀% မပြောင်းလဲစေဘဲ ထုတ်ယူထားသော Professional Studio ဓာတ်ပုံ။

🔥 Style: ${selectedPreset.desc}
💎 Face Identity: 100% Locked (${selectedPreset.aspectRatio})
🚀 Generated at SHOW AI Studio (ShowAi.mm)

#ShowAI #MyanmarAI #ProfessionalHeadshot #ViralPhoto #AIStudio #${selectedPreset.category.toUpperCase()}`;
    navigator.clipboard.writeText(caption);
    setCopiedCaption(true);
    setTimeout(() => setCopiedCaption(false), 3000);
  };

  return (
    <div className="min-h-screen bg-[#07080c] text-white flex flex-col relative selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[160px]" />
        <div className="absolute top-1/3 right-10 w-[500px] h-[500px] bg-emerald-600/10 rounded-full blur-[160px]" />
      </div>

      {/* ========== TOP NAVIGATION DOCK ========== */}
      <header className="sticky top-0 z-40 bg-[#0a0b10]/95 backdrop-blur-xl border-b border-zinc-800/80 px-3 sm:px-6 py-2.5">
        <div className="max-w-[1700px] mx-auto flex items-center justify-between gap-3">
          
          {/* Left: Back & Breadcrumb */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToPortal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-700/80 text-xs font-semibold transition-all cursor-pointer shadow-sm active:scale-95 shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Portal Hub</span>
            </button>

            <div className="h-4 w-px bg-zinc-800 hidden sm:block" />

            {/* Quick Cross-Studio Navigation Switcher */}
            <div className="flex items-center gap-1 bg-black/40 p-1 rounded-full border border-zinc-800 overflow-x-auto max-w-[200px] sm:max-w-none scrollbar-none">
              <button
                type="button"
                className="px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-purple-500/20 to-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1.5 shrink-0"
              >
                <Sparkles className="w-3 h-3 text-emerald-400" />
                <span>1-Click Presets</span>
              </button>

              {onNavigateToSection && (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigateToSection('product-studio')}
                    className="px-3 py-1 rounded-full text-xs font-semibold text-zinc-400 hover:text-white hover:bg-zinc-800/80 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <ShoppingBag className="w-3 h-3 text-teal-400" />
                    <span>Shop Studio</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigateToSection('photo-prompt')}
                    className="px-3 py-1 rounded-full text-xs font-semibold text-zinc-400 hover:text-white hover:bg-zinc-800/80 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer hidden md:flex"
                  >
                    <Camera className="w-3 h-3 text-pink-400" />
                    <span>Pro Studio</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigateToSection('community')}
                    className="px-3 py-1 rounded-full text-xs font-semibold text-zinc-400 hover:text-white hover:bg-zinc-800/80 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer hidden lg:flex"
                  >
                    <Compass className="w-3 h-3 text-emerald-400" />
                    <span>550+ Scenes</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Right: Credits Balance & Profile */}
          <div className="flex items-center gap-2 shrink-0">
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
        </div>
      </header>

      {/* ========== TWO-COLUMN RESPONSIVE STUDIO WORKSPACE ========== */}
      <main className="relative z-10 flex-1 max-w-[1700px] w-full mx-auto px-3 sm:px-6 py-4 lg:py-6">
        
        {/* Notices */}
        {errorNotice && (
          <div className="mb-4 p-3 rounded-xl bg-rose-950/70 border border-rose-800 text-rose-200 text-xs sm:text-sm flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{errorNotice}</span>
            </div>
            <button type="button" onClick={() => setErrorNotice(null)} className="text-rose-400 hover:text-white text-xs font-bold px-2 py-0.5">✕</button>
          </div>
        )}
        {successNotice && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-950/70 border border-emerald-800 text-emerald-200 text-xs sm:text-sm flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{successNotice}</span>
            </div>
            <button type="button" onClick={() => setSuccessNotice(null)} className="text-emerald-400 hover:text-white text-xs font-bold px-2 py-0.5">✕</button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          
          {/* ========================================================= */}
          {/* LEFT COLUMN: CONTROL DECK & PRESET SELECTOR (5 Cols)     */}
          {/* ========================================================= */}
          <div className="lg:col-span-5 space-y-4">
            
            {/* CARD 1: PORTRAIT PHOTO VAULT & DEMO MODELS */}
            <div className="bg-[#0f1118] border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs border border-emerald-500/40">1</div>
                  <h2 className="text-sm font-bold text-white tracking-tight">Your Portrait Photo</h2>
                  <span className="text-[11px] text-zinc-500">(မျက်နှာပုံ)</span>
                </div>

                {/* 100% Face Lock Badge */}
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-[11px] font-semibold">
                  <Shield className="w-3 h-3 text-emerald-400" />
                  <span>100% Face Lock</span>
                </div>
              </div>

              {/* Upload Dropzone */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />

              <div
                onClick={() => fileInputRef.current?.click()}
                className="group border-2 border-dashed border-zinc-700/80 hover:border-emerald-500 rounded-xl p-3 sm:p-4 flex items-center gap-3.5 cursor-pointer bg-black/40 hover:bg-emerald-950/10 transition-all"
              >
                {userPhoto ? (
                  <div className="relative shrink-0">
                    <img
                      src={userPhoto}
                      alt="Uploaded Portrait"
                      className="w-14 h-14 rounded-xl object-cover border-2 border-emerald-500 shadow-md"
                    />
                    <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-slate-950 rounded-full p-0.5">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  </div>
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-zinc-800/80 flex items-center justify-center text-zinc-400 group-hover:text-emerald-400 shrink-0">
                    <Upload className="w-5 h-5" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-white group-hover:text-emerald-300 truncate">
                    {userPhoto ? userPhotoName : 'Click to Upload Your Photo'}
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    Clear front portrait recommended (PNG / JPG / WebP)
                  </p>
                </div>
                <button
                  type="button"
                  className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold shrink-0"
                >
                  Change
                </button>
              </div>

              {/* Demo Models Quick Switcher */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-2">Or Try With Demo Avatars:</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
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
                        className={`flex items-center gap-2 p-1.5 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-500/15 border-emerald-500 shadow-sm shadow-emerald-500/20 text-white ring-1 ring-emerald-500/40'
                            : 'bg-zinc-900/60 border-zinc-800 hover:bg-zinc-800/80 text-zinc-300'
                        }`}
                      >
                        <img
                          src={avatar.url}
                          alt={avatar.name}
                          className="w-7 h-7 rounded-lg object-cover border border-zinc-700 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold truncate leading-tight">{avatar.name.split(' ')[0]}</p>
                          <p className="text-[9px] text-zinc-500 truncate leading-tight">{avatar.role.split(' ')[0]}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* CARD 2: PRESET PACKS EXPLORER */}
            <div className="bg-[#0f1118] border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs border border-emerald-500/40">2</div>
                  <h2 className="text-sm font-bold text-white tracking-tight">Choose Studio Preset</h2>
                  <span className="text-[11px] text-zinc-500">({filteredPresets.length} Packs)</span>
                </div>

                <span className="text-[10px] uppercase font-bold text-zinc-400 px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800">
                  {selectedPreset.aspectRatio}
                </span>
              </div>

              {/* Category Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-none">
                {[
                  { id: 'all', label: 'All', icon: Sparkles },
                  { id: 'headshot', label: '👔 LinkedIn', icon: Briefcase },
                  { id: 'magazine', label: '📰 Magazine', icon: Newspaper },
                  { id: 'graduation', label: '🎓 Convocation', icon: GraduationCap },
                  { id: 'wedding', label: '👰 Wedding', icon: Heart },
                  { id: 'heritage', label: '🇲🇲 Heritage', icon: Award },
                  { id: 'travel', label: '✈️ Travel', icon: Plane },
                  { id: 'fantasy', label: '🧙‍♂️ Sci-Fi', icon: Wand2 },
                  { id: 'vintage', label: '🎞️ 90s Film', icon: Clock },
                  { id: 'baby', label: '👶 Baby', icon: Baby },
                ].map(tab => {
                  const isActive = selectedCategory === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSelectedCategory(tab.id)}
                      className={`px-2.5 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1 ${
                        isActive
                          ? 'bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20'
                          : 'bg-zinc-900/90 hover:bg-zinc-800 text-zinc-400 border border-zinc-800/80'
                      }`}
                    >
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Presets Visual Cards Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-2 gap-2.5 max-h-[360px] overflow-y-auto pr-1">
                {filteredPresets.map(preset => {
                  const isSelected = selectedPreset.id === preset.id;
                  return (
                    <div
                      key={preset.id}
                      onClick={() => setSelectedPreset(preset)}
                      className={`group rounded-xl border overflow-hidden cursor-pointer transition-all flex flex-col justify-between relative bg-black/40 ${
                        isSelected
                          ? 'border-emerald-500 shadow-lg shadow-emerald-500/15 ring-2 ring-emerald-500/40'
                          : 'border-zinc-800/90 hover:border-zinc-700 hover:bg-zinc-850'
                      }`}
                    >
                      {/* Image Preview & Badge */}
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-900">
                        <img
                          src={preset.previewUrl}
                          alt={preset.titleEn}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
                        
                        <span className={`absolute top-2 left-2 px-1.5 py-0.5 rounded text-[9px] font-extrabold border ${preset.badgeColor || 'bg-black/60 text-white border-zinc-700'}`}>
                          {preset.badge}
                        </span>

                        {isSelected && (
                          <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shadow-md">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="p-2.5">
                        <h3 className="text-xs font-bold text-white line-clamp-1 group-hover:text-emerald-300 transition-colors">
                          {preset.titleEn}
                        </h3>
                        <p className="font-myanmar text-[11px] text-zinc-400 line-clamp-1 mt-0.5">
                          {preset.titleMm}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CARD 3: STUDIO PARAMETERS & HIGH-IMPACT TRANSFORM ACTION */}
            <div className="bg-[#0f1118] border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-xl">
              <div className="flex items-center justify-between text-xs text-zinc-400 font-semibold">
                <span>Resolution:</span>
                <div className="flex items-center gap-1">
                  {(['1k', '2k', '4k'] as const).map(tier => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setResolutionTier(tier)}
                      className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase transition-all cursor-pointer ${
                        resolutionTier === tier
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
                      }`}
                    >
                      {tier} ({tier === '4k' ? '12 Cr' : tier === '2k' ? '8 Cr' : '5 Cr'})
                    </button>
                  ))}
                </div>
              </div>

              {/* Face Identity Slider */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Face Likeness Strictness:</span>
                  <span className="text-emerald-400 font-bold">{faceLockStrength}% Exact Match</span>
                </div>
                <input
                  type="range"
                  min="60"
                  max="100"
                  value={faceLockStrength}
                  onChange={(e) => setFaceLockStrength(Number(e.target.value))}
                  className="w-full accent-emerald-500 h-1.5 bg-zinc-800 rounded-lg cursor-pointer"
                />
              </div>

              {/* PRIMARY ACTION BUTTON */}
              <button
                type="button"
                onClick={() => handleGeneratePack()}
                disabled={isGenerating || !userPhoto}
                className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm tracking-wide flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xl ${
                  isGenerating || !userPhoto
                    ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 shadow-emerald-500/25 active:scale-[0.98]'
                }`}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                    <span>{generationStep} ({generationProgress}%)</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 fill-slate-950" />
                    <span>Transform Into {selectedPreset.titleEn}</span>
                    <span className="px-2 py-0.5 rounded-full bg-black/20 text-[11px] font-extrabold">
                      {resolutionTier === '4k' ? '12 Credits' : resolutionTier === '2k' ? '8 Credits' : '5 Credits'}
                    </span>
                  </>
                )}
              </button>
            </div>

          </div>

          {/* ========================================================= */}
          {/* RIGHT COLUMN: HERO INTERACTIVE STAGE & RESULTS (7 Cols)   */}
          {/* ========================================================= */}
          <div className="lg:col-span-7 space-y-4">
            
            <div className="bg-[#0f1118] border border-zinc-800 rounded-2xl p-4 sm:p-5 shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[580px]">
              
              {/* Header inside canvas */}
              <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80 gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <h3 className="text-sm font-bold text-white tracking-tight">Interactive Production Canvas</h3>
                </div>

                {/* View Mode Switcher (Split vs Result vs Original) */}
                {generatedImage && (
                  <div className="flex items-center gap-1 bg-black/50 p-1 rounded-lg border border-zinc-800">
                    <button
                      type="button"
                      onClick={() => setViewMode('split')}
                      className={`px-2 py-1 rounded text-xs font-semibold cursor-pointer ${
                        viewMode === 'split' ? 'bg-emerald-500 text-slate-950' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Split Slider
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('result')}
                      className={`px-2 py-1 rounded text-xs font-semibold cursor-pointer ${
                        viewMode === 'result' ? 'bg-emerald-500 text-slate-950' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      AI Result
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('original')}
                      className={`px-2 py-1 rounded text-xs font-semibold cursor-pointer ${
                        viewMode === 'original' ? 'bg-emerald-500 text-slate-950' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Original
                    </button>
                  </div>
                )}
              </div>

              {/* MAIN STAGE CONTENT */}
              <div className="py-4 flex-1 flex items-center justify-center">
                
                {/* STATE A: GENERATING PROGRESS */}
                {isGenerating && (
                  <div className="w-full max-w-md py-12 flex flex-col items-center justify-center text-center space-y-5">
                    <div className="relative w-24 h-24">
                      <div className="absolute inset-0 rounded-full border-4 border-emerald-500/20 animate-ping" />
                      <div className="w-24 h-24 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin flex items-center justify-center">
                        <Sparkles className="w-8 h-8 text-emerald-400 animate-pulse" />
                      </div>
                    </div>
                    <div className="space-y-1.5 w-full">
                      <p className="text-base font-bold text-white">{generationStep}</p>
                      <p className="text-xs text-zinc-400">Locking facial geometry & rendering 8K lighting...</p>
                      {/* Progress bar */}
                      <div className="w-full bg-zinc-800 rounded-full h-2 mt-3 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-300"
                          style={{ width: `${generationProgress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* STATE B: GENERATED RESULT WITH SPLIT COMPARISON SLIDER */}
                {!isGenerating && generatedImage && userPhoto && (
                  <div className="w-full max-w-lg mx-auto space-y-3">
                    <div
                      ref={sliderContainerRef}
                      onMouseMove={handleMouseMove}
                      onTouchMove={handleTouchMove}
                      onMouseUp={() => setIsDraggingSlider(false)}
                      onTouchEnd={() => setIsDraggingSlider(false)}
                      className="relative aspect-[4/5] w-full rounded-2xl overflow-hidden border-2 border-emerald-500/60 shadow-2xl select-none cursor-ew-resize bg-black"
                    >
                      {/* View Mode: Original Only */}
                      {viewMode === 'original' && (
                        <img src={userPhoto} alt="Original Face" className="w-full h-full object-cover" />
                      )}

                      {/* View Mode: Result Only */}
                      {viewMode === 'result' && (
                        <div className="relative w-full h-full">
                          <img src={generatedImage} alt="AI Portrait" className="w-full h-full object-cover" />
                          {watermarkEnabled && (
                            <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded bg-black/60 backdrop-blur-sm text-[10px] text-white/80 font-mono">
                              SHOW AI STUDIO 2026
                            </div>
                          )}
                        </div>
                      )}

                      {/* View Mode: Interactive Split Slider */}
                      {viewMode === 'split' && (
                        <>
                          {/* Right Layer: Generated Photo */}
                          <img
                            src={generatedImage}
                            alt="Generated AI Portrait"
                            className="absolute inset-0 w-full h-full object-cover"
                          />

                          {/* Left Layer: User Original Photo Clipped */}
                          <div
                            className="absolute inset-y-0 left-0 overflow-hidden"
                            style={{ width: `${sliderPosition}%` }}
                          >
                            <img
                              src={userPhoto}
                              alt="Original User Face"
                              className="absolute inset-0 w-full h-full object-cover"
                              style={{ width: sliderContainerRef.current?.clientWidth || '100%' }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-black/20" />
                          </div>

                          {/* Split Handle Divider Line */}
                          <div
                            onMouseDown={() => setIsDraggingSlider(true)}
                            onTouchStart={() => setIsDraggingSlider(true)}
                            style={{ left: `${sliderPosition}%` }}
                            className="absolute inset-y-0 w-1 bg-emerald-400 cursor-ew-resize shadow-[0_0_15px_rgba(52,211,153,0.8)] flex items-center justify-center -translate-x-1/2"
                          >
                            <div className="w-8 h-8 rounded-full bg-emerald-400 text-slate-950 flex items-center justify-center shadow-lg font-black text-[10px]">
                              ⇄
                            </div>
                          </div>

                          {/* Floating Labels */}
                          <div className="absolute top-3 left-3 px-2 py-1 rounded-md bg-black/70 backdrop-blur-md text-[10px] font-bold text-white border border-white/10 pointer-events-none">
                            Original Face
                          </div>
                          <div className="absolute top-3 right-3 px-2 py-1 rounded-md bg-emerald-500/90 text-[10px] font-extrabold text-slate-950 shadow-md pointer-events-none">
                            100% Likeness AI Pack
                          </div>
                        </>
                      )}
                    </div>

                    <p className="text-center text-[11px] text-zinc-400">
                      Drag slider left/right to inspect 100% face likeness retention
                    </p>
                  </div>
                )}

                {/* STATE C: IDLE EMPTY CANVAS WITH TARGET PRESET PROJECTION */}
                {!isGenerating && !generatedImage && (
                  <div className="w-full max-w-md py-6 text-center space-y-4">
                    <div className="relative aspect-[4/5] w-64 mx-auto rounded-2xl overflow-hidden border border-zinc-800 shadow-xl group">
                      <img
                        src={selectedPreset.previewUrl}
                        alt={selectedPreset.titleEn}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent flex flex-col justify-end p-4 text-left">
                        <span className={`inline-block self-start px-2 py-0.5 rounded text-[10px] font-extrabold border mb-1 ${selectedPreset.badgeColor || 'bg-black/60 text-white'}`}>
                          {selectedPreset.badge}
                        </span>
                        <h4 className="text-sm font-bold text-white">{selectedPreset.titleEn}</h4>
                        <p className="font-myanmar text-xs text-emerald-400">{selectedPreset.titleMm}</p>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <p className="text-sm font-bold text-zinc-300">Ready to transform your photo</p>
                      <p className="text-xs text-zinc-500">
                        Click &quot;Transform Now&quot; on the left deck to synthesize with 100% face likeness.
                      </p>
                    </div>
                  </div>
                )}

              </div>

              {/* ACTION TOOLBAR AT BOTTOM OF CANVAS */}
              {generatedImage && (
                <div className="pt-3 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadImage}
                      className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-500/20 cursor-pointer active:scale-95 transition-all"
                    >
                      <Download className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>Download Clean 4K</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyCaption}
                      className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold text-xs flex items-center gap-1.5 border border-zinc-700 cursor-pointer active:scale-95 transition-all"
                      title="Copy viral Facebook / TikTok caption in Burmese"
                    >
                      {copiedCaption ? <CheckCheck className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedCaption ? 'Copied Caption!' : 'Copy Caption (🇲🇲)'}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {onNavigateToPhotoStudio && (
                      <button
                        type="button"
                        onClick={() => onNavigateToPhotoStudio(selectedPreset.prompt, generatedImage)}
                        className="px-3 py-2 rounded-xl bg-purple-950/60 hover:bg-purple-900/80 border border-purple-500/40 text-purple-300 font-semibold text-xs flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                      >
                        <Wand2 className="w-3.5 h-3.5 text-purple-400" />
                        <span>Remix in Pro Studio</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleGeneratePack()}
                      disabled={isGenerating}
                      className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white font-semibold text-xs flex items-center gap-1.5 border border-zinc-700 cursor-pointer active:scale-95 transition-all"
                      title="Re-generate another variation"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Variation</span>
                    </button>
                  </div>
                </div>
              )}

            </div>

          </div>

        </div>

      </main>

    </div>
  );
};
