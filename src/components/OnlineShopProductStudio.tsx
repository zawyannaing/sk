import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles, ShoppingBag, ArrowLeft, Upload, Check, Download, Share2,
  Sliders, Shield, Layers, Camera, Store, Tag, CheckCircle2, AlertCircle,
  Loader2, RefreshCw, Eye, Maximize2, Palette, Sun, Flame, Box, Zap
} from 'lucide-react';
import { SupabaseService } from '../utils/supabaseClient';
import { StorageService } from '../utils/storageService';

// Demo products for instant seller testing
const DEMO_PRODUCTS = [
  {
    id: 'demo-perfume',
    name: 'Luxury Perfume Bottle',
    category: 'product',
    url: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=600&auto=format&fit=crop&q=80',
    type: 'cosmetic'
  },
  {
    id: 'demo-sneaker',
    name: 'Modern Street Sneaker',
    category: 'product',
    url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80',
    type: 'footwear'
  },
  {
    id: 'demo-dress',
    name: 'Floral Silk Dress',
    category: 'fashion',
    url: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&auto=format&fit=crop&q=80',
    type: 'apparel'
  },
  {
    id: 'demo-car',
    name: 'Sports Coupe Car',
    category: 'vehicle',
    url: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?w=600&auto=format&fit=crop&q=80',
    type: 'vehicle'
  }
];

// Commercial Backdrops for Products
const PRODUCT_BACKDROPS = [
  {
    id: 'marble-gold-podium',
    titleEn: 'Carrara Marble & Gold Foil Podium',
    titleMm: 'စကျင်ကျောက်ဖြူနှင့် ရွှေရောင် စင်မြင့်',
    badge: 'Luxury #1',
    desc: 'Pure Italian white marble podium with brushed gold metal accents, soft studio side light, and blurry luxury boutique background.',
    previewUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=500&auto=format&fit=crop&q=80',
    promptCue: 'Commercial advertising product photograph, placed on elegant white Carrara marble cylindrical podium with brushed gold brass ring, soft diffuse studio box lighting, subtle reflections on polished marble surface, blurred luxury boutique interior, 8k advertising masterwork',
    category: 'luxury'
  },
  {
    id: 'water-splash-crystals',
    titleEn: 'Dynamic Water Splash & Droplets',
    titleMm: 'ရေလှိုင်းနှင့် ရေစက်လက်ရာ စတူဒီယို',
    badge: 'Skincare',
    desc: 'High-speed frozen water droplets, crystal aquatic ripples, and glowing cyan/ice-blue backlight for skincare & beverages.',
    previewUrl: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=500&auto=format&fit=crop&q=80',
    promptCue: 'Commercial product photography with high-speed water splash photography, frozen crystalline water droplets suspended in mid-air around product, submerged reflective mirror pool, soft turquoise and fresh daylight illumination, pristine advertising fidelity',
    category: 'fresh'
  },
  {
    id: 'botanical-teakwood',
    titleEn: 'Natural Teakwood & Eucalyptus',
    titleMm: 'သဘာဝကျွန်းသစ်နှင့် သစ်ရွက်စိမ်း',
    badge: 'Organic',
    desc: 'Warm raw teakwood surface, fresh green eucalyptus leaves, and warm afternoon dappled sunlight.',
    previewUrl: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=500&auto=format&fit=crop&q=80',
    promptCue: 'Organic commercial product placement on weathered natural teakwood slab, fresh eucalyptus and monstera leaves framing the composition, warm dappled sunlight through tree leaves, soft earthy tones, peaceful clean aesthetic',
    category: 'organic'
  },
  {
    id: 'cyberpunk-neon-acrylic',
    titleEn: 'Cyberpunk Dark Acrylic & Neon',
    titleMm: 'နီယွန်မီးရောင်နှင့် အနက်ရောင် မှန်သား',
    badge: 'Streetwear',
    desc: 'Glossy black obsidian acrylic with vibrant dual-tone cyan and magenta neon edge reflections for sneakers & gadgets.',
    previewUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=500&auto=format&fit=crop&q=80',
    promptCue: 'Commercial advertising photography, product resting on glossy black reflective acrylic sheet, vibrant dual-tone cyan and hot-magenta neon tube lights in background, sharp specular rim light tracing edges of product, cinematic cyberpunk advertising style, 8k',
    category: 'tech'
  },
  {
    id: 'pastel-geometric-minimal',
    titleEn: 'Pastel Geometric Studio',
    titleMm: 'ခေတ်မီ ပါစတယ် စတူဒီယို',
    badge: 'Minimalist',
    desc: 'Clean pastel peach, cream and sage geometric arches with soft shadowless daylight for cosmetics & accessories.',
    previewUrl: 'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=500&auto=format&fit=crop&q=80',
    promptCue: 'Minimalist commercial still life photography, product centered among pastel cream and soft blush geometric podiums and arches, ultra-clean shadowless softbox illumination, modern editorial catalog aesthetic, Hasselblad crisp detail',
    category: 'minimal'
  },
  {
    id: 'mediterranean-sunlit-linen',
    titleEn: 'Sunlit Mediterranean Linen',
    titleMm: 'နေရောင်ခြည်နှင့် လင်နင်ပိတ်စ',
    badge: 'Summer',
    desc: 'Warm textured beige linen cloth, tropical palm frond shadows, and golden Mediterranean afternoon breeze.',
    previewUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500&auto=format&fit=crop&q=80',
    promptCue: 'Lifestyle commercial product shot, resting on textured beige natural linen fabric with soft folds, delicate palm leaf shadow pattern cast across surface, warm golden 3000K sunlight, coastal resort atmosphere, 8k resolution',
    category: 'lifestyle'
  }
];

// Fashion Model Types
const FASHION_MODELS = [
  {
    id: 'model-myanmar-female',
    name: 'Myanmar Female Model',
    nameMm: 'မြန်မာ မော်ဒယ် (မ)',
    desc: 'Graceful Myanmar beauty, warm golden ivory skin tone, natural elegant poise.',
    previewUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
    promptCue: 'Stunning professional Myanmar fashion model, natural golden ivory skin tone, graceful confident high-fashion pose, natural hair styling'
  },
  {
    id: 'model-asian-female',
    name: 'Modern K-Fashion Asian Model',
    nameMm: 'ကိုရီးယား/အာရှ မော်ဒယ် (မ)',
    desc: 'Modern East Asian runway model, glass skin, chic contemporary aesthetic.',
    previewUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500&auto=format&fit=crop&q=80',
    promptCue: 'Chic Asian fashion model, radiant flawless skin, modern editorial lookbook pose, sleek contemporary hair, high-fashion styling'
  },
  {
    id: 'model-western-female',
    name: 'Western High-Fashion Model',
    nameMm: 'အနောက်တိုင်း မော်ဒယ် (မ)',
    desc: 'International runway model, sculpted cheekbones, Vogue editorial aura.',
    previewUrl: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=500&auto=format&fit=crop&q=80',
    promptCue: 'International high-fashion female model, striking sculpted cheekbones, editorial Vogue catalog pose, studio key lighting'
  },
  {
    id: 'model-asian-male',
    name: 'Modern Asian Male Model',
    nameMm: 'ခေတ်မီ အာရှ မော်ဒယ် (ကျား)',
    desc: 'Chiseled jawline, athletic tailored build for suits, streetwear & menswear.',
    previewUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=500&auto=format&fit=crop&q=80',
    promptCue: 'Handsome Asian male fashion model, athletic physique, strong jawline, confident stylish stance, tailored clothing fit'
  }
];

// Fashion Stages / Settings
const FASHION_STAGES = [
  {
    id: 'stage-white-cyclorama',
    name: 'Clean White Cyclorama',
    nameMm: 'စတူဒီယို အဖြူရောင်နောက်ခံ (Catalog)',
    desc: 'Clean seamless infinity white background with dual diffused softboxes for e-commerce website listings.',
    promptCue: 'in professional infinity white cyclorama commercial photography studio, seamless pure white backdrop, diffuse softbox lighting, soft contact shadows on white floor'
  },
  {
    id: 'stage-sunlit-loft',
    name: 'Sunlit Urban Loft',
    nameMm: 'ခေတ်မီ ကွန်ဒို လူနေခန်း စတိုင်',
    desc: 'Exposed concrete, large steel-frame windows, natural sunlight, and potted fiddle-leaf fig.',
    promptCue: 'inside modern sunlit architectural loft apartment with exposed polished concrete floor, black steel factory windows with warm sunlight pouring through, architectural house plants'
  },
  {
    id: 'stage-street-tokyo',
    name: 'Urban Streetwear Sidewalk',
    nameMm: 'မြို့ပြ လမ်းမပေါ် လမ်းလျှောက်စတိုင်',
    desc: 'Contemporary city avenue with sleek storefronts, soft street bokeh, and natural daylight.',
    promptCue: 'walking naturally down contemporary chic city street, blurred modern boutique storefronts in background, natural flattering daylight, 35mm street style fashion aesthetic'
  },
  {
    id: 'stage-luxury-boutique',
    name: 'Luxury Boutique & Velvet',
    nameMm: 'အဆင့်မြင့် အရောင်းပြခန်း စတိုင်',
    desc: 'Golden brass clothing racks, deep emerald velvet curtains, and warm interior chandelier light.',
    promptCue: 'inside lavish high-end fashion boutique showroom, warm ambient crystal chandelier illumination, brushed brass display rails and emerald velvet curtains in soft background bokeh'
  }
];

// Vehicle / Car Showroom Backdrops
const CAR_SHOWROOMS = [
  {
    id: 'car-glass-showroom',
    name: 'Architectural Glass Showroom',
    nameMm: 'ခေတ်မီ မှန်သား ကားအရောင်းပြခန်း',
    desc: 'Pristine polished concrete floor, reflective ceiling LED panel lights, and clean glass architecture.',
    previewUrl: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=500&auto=format&fit=crop&q=80',
    promptCue: 'placed inside ultra-modern architectural automotive showroom, polished epoxy mirror floor reflecting wheels and body contours, overhead continuous linear LED light panels, expansive glass facade showing daytime city skyline, master commercial car photography'
  },
  {
    id: 'car-wet-tokyo-night',
    name: 'Wet Tokyo Night Avenue',
    nameMm: 'မိုးရွာထားသော ညဘက် လမ်းမ',
    desc: 'Rain-slicked asphalt street reflecting vibrant turquoise and amber neon city lights.',
    previewUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=500&auto=format&fit=crop&q=80',
    promptCue: 'parked on rain-slicked wet asphalt city street at night, ground puddle reflections of colorful neon signs and streetlights, dramatic low-angle commercial automotive framing, subtle rain mist, 8k resolution'
  },
  {
    id: 'car-sunset-coastal',
    name: 'Golden Hour Coastal Highway',
    nameMm: 'ကမ်းခြေ နေဝင်ချိန် လမ်းမစတိုင်',
    desc: 'Scenic winding ocean highway with low amber sunbeams and sparkling Pacific horizon.',
    previewUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=500&auto=format&fit=crop&q=80',
    promptCue: 'parked beside scenic coastal ocean cliff highway at sunset golden hour, dramatic warm directional sunlight catching vehicle paintwork, sparkling ocean waves in background, 8k commercial car campaign'
  }
];

interface OnlineShopProductStudioProps {
  onBackToPortal: () => void;
  onOpenProfile?: () => void;
}

export const OnlineShopProductStudio: React.FC<OnlineShopProductStudioProps> = ({
  onBackToPortal,
  onOpenProfile
}) => {
  const [activeTab, setActiveTab] = useState<'product' | 'fashion' | 'vehicle'>('product');
  const [productPhoto, setProductPhoto] = useState<string | null>(DEMO_PRODUCTS[0].url);
  const [productPhotoName, setProductPhotoName] = useState<string>(DEMO_PRODUCTS[0].name);

  // Selections
  const [selectedBackdrop, setSelectedBackdrop] = useState(PRODUCT_BACKDROPS[0]);
  const [selectedModel, setSelectedModel] = useState(FASHION_MODELS[0]);
  const [selectedStage, setSelectedStage] = useState(FASHION_STAGES[0]);
  const [selectedCarShowroom, setSelectedCarShowroom] = useState(CAR_SHOWROOMS[0]);
  const [aspectRatio, setAspectRatio] = useState<'1:1' | '4:5' | '9:16'>('1:1');
  const [productTagline, setProductTagline] = useState<string>('');

  // Generation state
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [sliderPosition, setSliderPosition] = useState<number>(50);
  const [userCredits, setUserCredits] = useState<number>(() => StorageService.getCurrentUser()?.credits ?? 2500);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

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
        setProductPhoto(result);
        setProductPhotoName(file.name);
        setGeneratedImage(null);
        setErrorNotice(null);
      }
    };
    reader.readAsDataURL(file);
  };

  // Generate Commercial Shoot
  const handleGenerateShoot = async () => {
    if (!productPhoto) {
      setErrorNotice('Please upload or select a product photo first!');
      return;
    }
    if (isGenerating) return;

    setErrorNotice(null);
    setSuccessNotice(null);
    setIsGenerating(true);

    try {
      const creditCost = 8; // 2K High-Res Commercial Studio
      const session = SupabaseService.getSession();
      if (session && SupabaseService.isConfigured()) {
        const deductRes = await SupabaseService.deductCredits(
          creditCost,
          'photo_generation',
          `Online Shop Studio (${activeTab.toUpperCase()})`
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

      // Build Commercial Prompt based on active tab
      let finalCommercialPrompt = '';
      let assignedRole: 'product' | 'garment' | 'vehicle' = 'product';

      if (activeTab === 'product') {
        assignedRole = 'product';
        finalCommercialPrompt = `[MASTER E-COMMERCE PRODUCT ADVERTISING SHOOT]:
Generate an ultra-photorealistic commercial advertisement showcasing the exact physical product, bottle, packaging, cosmetics, shoe, watch, or item from Image #1 as the primary hero subject.
1. 100% PRODUCT FIDELITY & GEOMETRY LOCK:
- Preserve 100% of the physical design, exact proportions, brand labels, typography, bottle curves, materials, and colors shown in Image #1.
- STRICT NEGATIVE: Do NOT add any random people, human faces, hands, or women models unless explicitly specified. Focus is 100% on the product.
2. COMMERCIAL STAGE & BACKDROP:
- Setting: ${selectedBackdrop.promptCue}.
- Ground contact shadow, accurate surface reflections on the podium, balanced commercial fill light.
3. Framing Aspect Ratio: STRICT ${aspectRatio} aspect ratio composition. 8k commercial resolution.`;
      } else if (activeTab === 'fashion') {
        assignedRole = 'garment';
        finalCommercialPrompt = `[MASTER COMMERCIAL FASHION ON-MODEL SHOOT]:
Generate a commercial lookbook photograph showcasing the clothing, dress, shirt, jacket, or outfit from Image #1 worn naturally on a professional fashion model.
1. 100% WARDROBE & CLOTHING FIDELITY:
- Extract and preserve 100% of the exact clothing design, pattern, color, textile weave, embroidery, and cut from Image #1.
- Place the clothing naturally fitted onto the model with realistic fabric drape, gravitational weight, and authentic wrinkles.
2. MODEL & POSE:
- Model: ${selectedModel.promptCue}.
- Pose: Natural graceful catalog lookbook stance, confident aesthetic expression.
3. ENVIRONMENT & LIGHTING:
- Stage: ${selectedStage.promptCue}.
- Professional studio lighting, flattering catchlights in eyes, clean subject-background separation.
4. Framing Aspect Ratio: STRICT ${aspectRatio} aspect ratio composition. 8k resolution.`;
      } else if (activeTab === 'vehicle') {
        assignedRole = 'vehicle';
        finalCommercialPrompt = `[MASTER AUTOMOTIVE ADVERTISING SHOOT]:
Generate a magazine-grade commercial car advertisement showcasing the exact car/vehicle from Image #1 as the primary hero subject.
1. 100% VEHICLE IDENTITY & GEOMETRY LOCK:
- Preserve 100% of the physical vehicle body curves, headlights, rims, paint color, reflections, and design from Image #1.
- STRICT NEGATIVE: Do NOT add any random pedestrians, people, or models around the car.
2. SHOWROOM SETTING:
- Setting: ${selectedCarShowroom.promptCue}.
- Ground contact tire contact shadows, realistic surface reflections.
3. Framing Aspect Ratio: STRICT ${aspectRatio} aspect ratio composition. 8k resolution.`;
      }

      if (productTagline.trim()) {
        finalCommercialPrompt += ` Marketing Theme: ${productTagline.trim()}.`;
      }

      const res = await fetch('/api/photo-studio/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: finalCommercialPrompt,
          model: 'nano-banana-2',
          aspectRatio,
          resolution: '2k',
          count: 1,
          referenceImage: productPhoto,
          referenceImages: [productPhoto],
          referenceImagesWithRoles: [
            {
              url: productPhoto,
              name: productPhotoName || 'Product Asset',
              role: assignedRole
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
      setSuccessNotice(`🎉 Commercial shot generated successfully! Ready for Facebook / TikTok Ads.`);
    } catch (err: any) {
      console.error('[OnlineShopProductStudio] Error:', err);
      setErrorNotice(err?.message || 'Generation failed. Check your network or API status.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Split Slider Movement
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

  const handleDownload = () => {
    if (!generatedImage) return;
    const a = document.createElement('a');
    a.href = generatedImage;
    a.download = `show-ai-product-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="min-h-screen bg-[#07080c] text-white flex flex-col relative selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Background Lighting */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 right-1/4 w-[450px] h-[450px] bg-teal-600/10 rounded-full blur-[160px]" />
        <div className="absolute top-1/2 left-10 w-[450px] h-[450px] bg-emerald-600/10 rounded-full blur-[160px]" />
      </div>

      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#0c0d12]/90 backdrop-blur-xl border-b border-zinc-800/80 px-4 sm:px-6 py-3.5 flex items-center justify-between">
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
            <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
            <h1 className="text-sm sm:text-base font-bold text-white tracking-wide flex items-center gap-1.5">
              <span>Online Shop Product Studio</span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase bg-teal-500/15 text-teal-400 border border-teal-500/30">
                B2B Commercial
              </span>
            </h1>
          </div>
        </div>

        {/* Right Credits & Topup */}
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
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 lg:py-8 space-y-7">
        
        {/* Banner Hero for Sellers */}
        <div className="rounded-2xl p-6 sm:p-8 bg-gradient-to-r from-teal-950/40 via-zinc-900/90 to-emerald-950/40 border border-zinc-800 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="max-w-3xl space-y-2.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-xs font-semibold">
              <ShoppingBag className="w-3 h-3" />
              <span>Online Shop၊ အထည်ရောင်းသူနှင့် Brand များအတွက် Commercial Studio</span>
            </div>
            <h2 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight">
              Turn Raw Product Photos into High-Converting Commercial Ads
            </h2>
            <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
              ဖုန်းဖြင့် ရိုးရိုးရိုက်ထားသော ပစ္စည်း၊ အလှကုန်၊ ဖိနပ် (သို့) အင်္ကျီပုံကို တင်လိုက်ရုံဖြင့် Luxury စကျင်ကျောက်စင်၊ ရေလှိုင်း၊ သို့မဟုတ် Professional Fashion မော်ဒယ်များပေါ်သို့ အလိုအလျောက် တင်ဆက်ပေးပါမည်။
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

        {/* MAIN MODE SELECTOR TABS */}
        <div className="grid grid-cols-3 gap-2 p-1.5 bg-zinc-900/90 rounded-2xl border border-zinc-800 max-w-2xl mx-auto shadow-lg">
          <button
            type="button"
            onClick={() => {
              setActiveTab('product');
              setProductPhoto(DEMO_PRODUCTS[0].url);
              setProductPhotoName(DEMO_PRODUCTS[0].name);
              setGeneratedImage(null);
            }}
            className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'product'
                ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'
            }`}
          >
            <Box className="w-4 h-4" />
            <span>Product & Cosmetics</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('fashion');
              setProductPhoto(DEMO_PRODUCTS[2].url);
              setProductPhotoName(DEMO_PRODUCTS[2].name);
              setGeneratedImage(null);
            }}
            className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'fashion'
                ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Fashion On-Model</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('vehicle');
              setProductPhoto(DEMO_PRODUCTS[3].url);
              setProductPhotoName(DEMO_PRODUCTS[3].name);
              setGeneratedImage(null);
            }}
            className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'vehicle'
                ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>Car & Vehicle Showroom</span>
          </button>
        </div>

        {/* STEP 1: UPLOAD PRODUCT / ITEM */}
        <section className="bg-zinc-900/60 rounded-2xl border border-zinc-800 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-teal-500/20 text-teal-400 font-bold text-xs flex items-center justify-center border border-teal-500/40">1</span>
              <h3 className="text-sm sm:text-base font-bold text-white">
                {activeTab === 'fashion' ? 'Upload Clothing / Outfit Photo' : activeTab === 'vehicle' ? 'Upload Car / Vehicle Photo' : 'Upload Product / Item Photo'}
              </h3>
              <span className="text-zinc-500 text-xs hidden sm:inline">(ရောင်းချလိုသော ပစ္စည်းပုံ တင်ပါ)</span>
            </div>

            {/* Aspect Ratio for Social Selling */}
            <div className="flex items-center gap-1.5 bg-black/40 p-1 rounded-xl border border-zinc-800">
              <span className="text-[11px] font-medium text-zinc-400 px-2">Format:</span>
              {[
                { id: '1:1', label: '1:1 Square (Feed)' },
                { id: '4:5', label: '4:5 Portrait (FB Best)' },
                { id: '9:16', label: '9:16 Story (TikTok)' },
              ].map(ar => (
                <button
                  key={ar.id}
                  type="button"
                  onClick={() => setAspectRatio(ar.id as any)}
                  className={`px-2 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    aspectRatio === ar.id ? 'bg-teal-500 text-slate-950 shadow-xs' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {ar.id}
                </button>
              ))}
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
                className="group border-2 border-dashed border-zinc-700 hover:border-teal-500/80 rounded-xl p-4 flex items-center gap-4 cursor-pointer bg-black/30 hover:bg-teal-950/10 transition-all"
              >
                {productPhoto ? (
                  <img
                    src={productPhoto}
                    alt="Uploaded Asset"
                    className="w-16 h-16 rounded-lg object-contain bg-zinc-950 p-1 border border-teal-500/60 shadow-md shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-teal-400 shrink-0">
                    <Upload className="w-6 h-6" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-white group-hover:text-teal-300 truncate">
                    {productPhoto ? productPhotoName : 'Click to Upload Product Photo'}
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">Phone photo on white table or clear background is perfect</p>
                </div>
              </div>
            </div>

            {/* Quick Demo Products */}
            <div className="sm:col-span-7">
              <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-2">Or Test With Sample Item:</p>
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {DEMO_PRODUCTS.map(item => {
                  const isSelected = productPhoto === item.url;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setProductPhoto(item.url);
                        setProductPhotoName(item.name);
                        setGeneratedImage(null);
                        if (item.category === 'fashion') setActiveTab('fashion');
                        else if (item.category === 'vehicle') setActiveTab('vehicle');
                        else setActiveTab('product');
                      }}
                      className={`flex items-center gap-2 p-1.5 pr-3 rounded-full border transition-all cursor-pointer shrink-0 ${
                        isSelected
                          ? 'bg-teal-500/20 border-teal-500 shadow-sm shadow-teal-500/20 text-white'
                          : 'bg-zinc-800/60 border-zinc-700/60 hover:bg-zinc-800 text-zinc-300'
                      }`}
                    >
                      <img
                        src={item.url}
                        alt={item.name}
                        className="w-7 h-7 rounded-full object-cover border border-zinc-600"
                      />
                      <span className="text-xs font-medium">{item.name.split(' ')[0]}</span>
                      {isSelected && <Check className="w-3 h-3 text-teal-400" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* STEP 2: STAGE & BACKDROP SELECTION ACCORDING TO ACTIVE TAB */}
        {activeTab === 'product' && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-teal-500/20 text-teal-400 font-bold text-xs flex items-center justify-center border border-teal-500/40">2</span>
                <h3 className="text-sm sm:text-base font-bold text-white">Choose Commercial Backdrop</h3>
                <span className="text-zinc-500 text-xs hidden sm:inline">(ရောင်းချလိုသော နောက်ခံစင် ရွေးချယ်ပါ)</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {PRODUCT_BACKDROPS.map(bd => {
                const isSelected = selectedBackdrop.id === bd.id;
                return (
                  <div
                    key={bd.id}
                    onClick={() => setSelectedBackdrop(bd)}
                    className={`group rounded-xl border p-4 cursor-pointer transition-all flex flex-col justify-between relative bg-zinc-900/80 ${
                      isSelected
                        ? 'border-teal-500 shadow-xl shadow-teal-500/10 ring-1 ring-teal-500/50 bg-teal-950/10'
                        : 'border-zinc-800/80 hover:border-zinc-700 hover:bg-zinc-850'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-teal-500/15 text-teal-400 border border-teal-500/30">
                          {bd.badge}
                        </span>
                        {isSelected && <Check className="w-4 h-4 text-teal-400" />}
                      </div>
                      <h4 className="text-sm font-bold text-white group-hover:text-teal-300 transition-colors">
                        {bd.titleEn}
                      </h4>
                      <p className="font-myanmar text-xs text-zinc-400">{bd.titleMm}</p>
                      <p className="text-xs text-zinc-500 leading-relaxed">{bd.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* FASHION TAB: MODEL & STAGE SELECTION */}
        {activeTab === 'fashion' && (
          <section className="space-y-6">
            {/* Model Selection */}
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-teal-500/20 text-teal-400 font-bold text-xs flex items-center justify-center border border-teal-500/40">2</span>
                <h3 className="text-sm sm:text-base font-bold text-white">Select Fashion Model</h3>
                <span className="text-zinc-500 text-xs hidden sm:inline">(အဝတ်အစား ဝတ်ဆင်ပြသပေးမည့် မော်ဒယ် ရွေးချယ်ပါ)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {FASHION_MODELS.map(m => {
                  const isSelected = selectedModel.id === m.id;
                  return (
                    <div
                      key={m.id}
                      onClick={() => setSelectedModel(m)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center gap-3 bg-zinc-900/80 ${
                        isSelected
                          ? 'border-teal-500 shadow-md shadow-teal-500/10 ring-1 ring-teal-500/40 bg-teal-950/20'
                          : 'border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      <img
                        src={m.previewUrl}
                        alt={m.name}
                        className="w-12 h-12 rounded-full object-cover border border-zinc-700 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-white truncate">{m.name}</p>
                        <p className="font-myanmar text-[11px] text-zinc-400 truncate">{m.nameMm}</p>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-teal-400 shrink-0" />}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Stage Selection */}
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-teal-500/20 text-teal-400 font-bold text-xs flex items-center justify-center border border-teal-500/40">3</span>
                <h3 className="text-sm sm:text-base font-bold text-white">Select Lookbook Setting</h3>
                <span className="text-zinc-500 text-xs hidden sm:inline">(စတူဒီယို သို့မဟုတ် ပြင်ပရှုခင်း)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {FASHION_STAGES.map(s => {
                  const isSelected = selectedStage.id === s.id;
                  return (
                    <div
                      key={s.id}
                      onClick={() => setSelectedStage(s)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between bg-zinc-900/80 ${
                        isSelected
                          ? 'border-teal-500 shadow-md shadow-teal-500/10 ring-1 ring-teal-500/40 bg-teal-950/20'
                          : 'border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-bold text-white">{s.name}</p>
                          {isSelected && <Check className="w-3.5 h-3.5 text-teal-400" />}
                        </div>
                        <p className="font-myanmar text-[11px] text-zinc-400 mt-0.5">{s.nameMm}</p>
                        <p className="text-[11px] text-zinc-500 mt-1 leading-relaxed">{s.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* VEHICLE TAB: SHOWROOM SELECTION */}
        {activeTab === 'vehicle' && (
          <section className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-teal-500/20 text-teal-400 font-bold text-xs flex items-center justify-center border border-teal-500/40">2</span>
              <h3 className="text-sm sm:text-base font-bold text-white">Choose Automotive Environment</h3>
              <span className="text-zinc-500 text-xs hidden sm:inline">(ကားအရောင်းပြခန်း သို့မဟုတ် လမ်းမနောက်ခံ)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {CAR_SHOWROOMS.map(c => {
                const isSelected = selectedCarShowroom.id === c.id;
                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedCarShowroom(c)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between bg-zinc-900/80 ${
                      isSelected
                        ? 'border-teal-500 shadow-md shadow-teal-500/10 ring-1 ring-teal-500/40 bg-teal-950/20'
                        : 'border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-bold text-white">{c.name}</p>
                        {isSelected && <Check className="w-4 h-4 text-teal-400" />}
                      </div>
                      <p className="font-myanmar text-xs text-zinc-400 mt-0.5">{c.nameMm}</p>
                      <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">{c.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* STEP 3: ACTION BAR / GENERATE BUTTON */}
        <section className="bg-gradient-to-r from-teal-950/30 via-zinc-900 to-emerald-950/30 rounded-2xl border border-teal-500/30 p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
          <div className="space-y-1 text-center sm:text-left flex-1">
            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <span className="text-sm font-bold text-white">Commercial Setup:</span>
              <span className="text-sm font-bold text-teal-400">
                {activeTab === 'fashion' ? `${selectedModel.name} • ${selectedStage.name}` : activeTab === 'vehicle' ? selectedCarShowroom.name : selectedBackdrop.titleEn}
              </span>
              <span className="text-xs text-zinc-400 font-mono">({aspectRatio})</span>
            </div>
            <p className="text-xs text-zinc-400">
              Preserves 100% of physical product/clothing identity with realistic ground reflections and optical lighting.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGenerateShoot}
            disabled={isGenerating || !productPhoto}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-teal-500 via-emerald-500 to-teal-400 hover:from-teal-400 hover:to-emerald-300 text-slate-950 font-black text-sm tracking-wide transition-all shadow-lg shadow-teal-500/25 flex items-center justify-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                <span>Shooting Product Ad...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-slate-950" />
                <span>Generate Commercial Photo (8 Credits)</span>
              </>
            )}
          </button>
        </section>

        {/* STEP 4: INTERACTIVE BEFORE / AFTER SLIDER */}
        {generatedImage && (
          <section className="bg-zinc-900/80 rounded-2xl border border-zinc-800 p-5 sm:p-7 space-y-5 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <span>✨ Finished Commercial Advertisement</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-400 font-semibold border border-teal-500/30">
                    2K Advertising Grade
                  </span>
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">Drag slider to compare raw product photo with commercial studio placement.</p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="px-3.5 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Ad Photo (Clean)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    setSuccessNotice('Link copied! Share your creation with clients.');
                  }}
                  className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-all cursor-pointer"
                  title="Share"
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
              className="relative aspect-square sm:aspect-[4/3] max-h-[550px] w-full mx-auto rounded-xl overflow-hidden select-none cursor-ew-resize border border-zinc-800 bg-black shadow-2xl"
            >
              {/* After (Generated Commercial Photo) */}
              <img
                src={generatedImage}
                alt="Commercial Output"
                className="absolute inset-0 w-full h-full object-contain pointer-events-none"
              />

              {/* Before (Original Product Photo) clipped */}
              {productPhoto && (
                <div
                  className="absolute inset-0 overflow-hidden pointer-events-none"
                  style={{ width: `${sliderPosition}%` }}
                >
                  <img
                    src={productPhoto}
                    alt="Original Product"
                    className="absolute inset-0 w-full h-full object-contain max-w-none bg-zinc-950"
                    style={{ width: sliderContainerRef.current ? `${sliderContainerRef.current.clientWidth}px` : '100%' }}
                  />
                  <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/70 backdrop-blur-md text-[10px] font-bold text-white uppercase border border-zinc-700">
                    Original Product
                  </div>
                </div>
              )}

              {/* After Badge */}
              <div className="absolute top-3 right-3 px-2 py-0.5 rounded bg-teal-500/90 text-slate-950 text-[10px] font-extrabold uppercase shadow-md pointer-events-none">
                AI Commercial Shoot
              </div>

              {/* Divider Line */}
              <div
                className="absolute top-0 bottom-0 w-1 bg-white shadow-[0_0_12px_rgba(255,255,255,0.8)] pointer-events-none"
                style={{ left: `${sliderPosition}%` }}
              >
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white text-slate-950 flex items-center justify-center shadow-lg font-bold text-xs pointer-events-none">
                  ↔
                </div>
              </div>
            </div>
          </section>
        )}

      </main>
    </div>
  );
};
