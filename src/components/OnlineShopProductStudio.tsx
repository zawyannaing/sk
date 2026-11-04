import React, { useState, useRef, useEffect } from 'react';
import {
  ShoppingBag, Camera, ArrowLeft, Upload, Check, Download, Share2, 
  RefreshCw, Eye, EyeOff, Sliders, Shield, Award, Sparkles, Layers,
  ChevronRight, Copy, CheckCircle2, AlertCircle, Loader2, Maximize2,
  Tag, Compass, Zap, Flame, Utensils, Car, Shirt, Package, Wand2,
  CheckCheck, Sun, Moon, MoveHorizontal, Grid3X3
} from 'lucide-react';
import { SupabaseService } from '../utils/supabaseClient';
import { StorageService } from '../utils/storageService';
import type { MainSectionType } from './MainPortalHub';

// -------------------------------------------------------------
// Quick Demo Product Assets for 1-Click Testing
// -------------------------------------------------------------
const DEMO_PRODUCTS = [
  {
    id: 'demo-perfume',
    name: 'French Floral Perfume',
    mode: 'product' as const,
    url: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=600&auto=format&fit=crop&q=80',
    type: 'Cosmetics / Fragrance'
  },
  {
    id: 'demo-silk-dress',
    name: 'Myanmar Silk Attire',
    mode: 'fashion' as const,
    url: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=600&auto=format&fit=crop&q=80',
    type: 'Apparel / Garment'
  },
  {
    id: 'demo-sports-car',
    name: 'Red Modern Sports Car',
    mode: 'vehicle' as const,
    url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=600&auto=format&fit=crop&q=80',
    type: 'Automotive / Vehicle'
  },
  {
    id: 'demo-iced-coffee',
    name: 'Artisanal Iced Matcha',
    mode: 'food' as const,
    url: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=600&auto=format&fit=crop&q=80',
    type: 'Food & Beverage'
  }
];

// -------------------------------------------------------------
// Backdrops & Podium Options per Mode
// -------------------------------------------------------------
export interface BackdropItem {
  id: string;
  nameEn: string;
  nameMm: string;
  category: 'product' | 'fashion' | 'vehicle' | 'food';
  tag: string;
  previewUrl: string;
  promptCue: string;
}

export const BACKDROP_OPTIONS: BackdropItem[] = [
  // 🧴 1. Product Podiums
  {
    id: 'carrara-marble',
    nameEn: 'Carrara White Marble Podium',
    nameMm: 'စကျင်ကျောက်ဖြူ စင်မြင့်',
    category: 'product',
    tag: 'Luxury',
    previewUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&auto=format&fit=crop&q=80',
    promptCue: 'placed gracefully on pristine geometric Carrara white marble slab podium, soft directional daylight, delicate organic botanical leaf shadows in background, ultra-clean high-end luxury cosmetics commercial'
  },
  {
    id: 'water-splash',
    nameEn: 'Crystal Water Splash & Ripples',
    nameMm: 'ကြည်လင်သော ရေလှိုင်းအသွင်',
    category: 'product',
    tag: 'Fresh / Summer',
    previewUrl: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=600&auto=format&fit=crop&q=80',
    promptCue: 'emerging out of crystal-clear turquoise shallow water with dynamic high-speed water splash droplets frozen in mid-air, caustic sunlight reflections, refreshing hydrating skincare advertisement'
  },
  {
    id: 'pure-white-studio',
    nameEn: 'Amazon Pure White Studio',
    nameMm: 'အဖြူရောင်သန့် စတူဒီယို (Amazon/Shopee)',
    category: 'product',
    tag: 'E-Commerce Standard',
    previewUrl: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=600&auto=format&fit=crop&q=80',
    promptCue: 'pure seamless 100% white infinity cyclorama background, balanced softbox studio lighting, crisp contact shadow underneath, professional Amazon and Shopee catalog standard'
  },
  {
    id: 'natural-teakwood',
    nameEn: 'Natural Burmese Teakwood & Sunlight',
    nameMm: 'သဘာဝကျွန်းသစ်သားနှင့် နေရောင်ခြည်',
    category: 'product',
    tag: 'Organic / Eco',
    previewUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&auto=format&fit=crop&q=80',
    promptCue: 'resting on textured raw Burmese golden teakwood table, warm golden hour sunbeams casting long soft shadows, blurred green tropical monstera foliage background'
  },
  {
    id: 'cyberpunk-neon',
    nameEn: 'Cyberpunk Neon Glass & Acrylic',
    nameMm: 'ဆိုက်ဘာပန့် နီယွန် မှန်စင်မြင့်',
    category: 'product',
    tag: 'Gadgets / Audio',
    previewUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&auto=format&fit=crop&q=80',
    promptCue: 'elevated on dark translucent smoked glass podium, vibrant electric cyan and magenta rim light, dark moody tech studio atmosphere, high-end electronics showcase'
  },

  // 👗 2. Fashion Stages
  {
    id: 'cyclorama-white',
    nameEn: 'White Studio Cyclorama Lookbook',
    nameMm: 'စတူဒီယို အဖြူရောင် Lookbook',
    category: 'fashion',
    tag: 'Catalog',
    previewUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&auto=format&fit=crop&q=80',
    promptCue: 'fashion model posing against seamless white infinity studio backdrop, crisp beauty-dish fill lighting, clean e-commerce clothing catalog lookbook'
  },
  {
    id: 'sunlit-loft',
    nameEn: 'Sunlit Minimalist Loft Interior',
    nameMm: 'နေရောင်ခြည်ရရှိသော အခန်းကျယ်',
    category: 'fashion',
    tag: 'Lifestyle',
    previewUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=600&auto=format&fit=crop&q=80',
    promptCue: 'model in spacious modern minimalist architectural apartment, polished concrete floors, floor-to-ceiling glass windows streaming warm soft daylight, high-end lifestyle fashion'
  },
  {
    id: 'streetwear-urban',
    nameEn: 'Downtown City Streetwear Runway',
    nameMm: 'မြို့ပြလမ်းမ ဖက်ရှင် စတိုင်',
    category: 'fashion',
    tag: 'Streetwear',
    previewUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80',
    promptCue: 'model walking confidently through modern city downtown avenue, blurred urban architecture, golden hour backlight creating subtle rim halo, dynamic street style photography'
  },

  // 🚗 3. Car Showrooms
  {
    id: 'glass-showroom',
    nameEn: 'Ultra-Modern Glass Showroom',
    nameMm: 'ခေတ်မီ မှန်ခန်း ပြခန်း',
    category: 'vehicle',
    tag: 'Luxury Dealership',
    previewUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=600&auto=format&fit=crop&q=80',
    promptCue: 'parked on reflective polished dark marble floor inside state-of-the-art automotive glass showroom, linear overhead LED strip lighting creating sharp body reflections, automotive magazine cover'
  },
  {
    id: 'wet-tokyo-night',
    nameEn: 'Wet Neon Tokyo Night Street',
    nameMm: 'မိုးရေစို နီယွန် မြို့ပြလမ်းမ',
    category: 'vehicle',
    tag: 'Cinematic',
    previewUrl: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=600&auto=format&fit=crop&q=80',
    promptCue: 'parked on glistening wet asphalt after rain in neon-lit Tokyo street, vibrant turquoise and orange neon reflections cascading across car bodywork, cinematic shallow depth of field'
  },
  {
    id: 'coastal-sunset-highway',
    nameEn: 'Coastal Sunset Ocean Highway',
    nameMm: 'ကမ်းခြေ နေဝင်ဆည်းဆာ ကားလမ်း',
    category: 'vehicle',
    tag: 'Epic Journey',
    previewUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80',
    promptCue: 'cruising along dramatic winding coastal highway cliffside at golden sunset, warm orange sunlight gleaming off car curves, deep blue ocean waves crashing below, epic automotive campaign'
  },

  // 🍔 4. Food & Gourmet Beverage
  {
    id: 'cafe-marble-counter',
    nameEn: 'Artisanal Cafe Marble Counter',
    nameMm: 'ကော်ဖီဆိုင် စကျင်ကျောက် ကောင်တာ',
    category: 'food',
    tag: 'Cafe Vibe',
    previewUrl: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600&auto=format&fit=crop&q=80',
    promptCue: 'displayed on white bistro marble counter, delicate morning sun flare streaming through cafe window, blurred espresso machine and warm cafe ambience in background, food magazine styling'
  },
  {
    id: 'rustic-dark-slate',
    nameEn: 'Rustic Dark Slate & Gourmet Herbs',
    nameMm: 'အနက်ရောင် ကျောက်ပြားနှင့် ဟင်းခတ်စတိုင်',
    category: 'food',
    tag: 'Fine Dining',
    previewUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=80',
    promptCue: 'presented on matte charcoal slate slab, scattered fresh culinary herb sprigs, subtle dramatic side lighting accentuating texture and warmth, gourmet restaurant campaign'
  }
];

// Models for Fashion Mode
const FASHION_MODELS = [
  { id: 'myanmar-female', name: 'Myanmar Female Model', cue: 'stunning elegant young Myanmar Burmese fashion model with graceful posture, silky black hair' },
  { id: 'k-fashion-female', name: 'K-Fashion Asian Model', cue: 'chic South Korean fashion model with natural glass skin makeup and effortless high-fashion pose' },
  { id: 'western-female', name: 'Western Editorial Model', cue: 'tall European runway fashion model with striking facial features and dynamic editorial poise' },
  { id: 'asian-male', name: 'Asian Male Model', cue: 'handsome confident Asian male model with athletic build and tailored modern haircut' }
];

interface OnlineShopProductStudioProps {
  onBackToPortal: () => void;
  onOpenProfile?: () => void;
  onNavigateToSection?: (section: MainSectionType) => void;
  onNavigateToPhotoStudio?: (prompt: string, refPhoto?: string) => void;
}

export const OnlineShopProductStudio: React.FC<OnlineShopProductStudioProps> = ({
  onBackToPortal,
  onOpenProfile,
  onNavigateToSection,
  onNavigateToPhotoStudio
}) => {
  // Mode selection
  const [activeTab, setActiveTab] = useState<'product' | 'fashion' | 'vehicle' | 'food'>('product');
  
  // Product state
  const [productPhoto, setProductPhoto] = useState<string | null>(DEMO_PRODUCTS[0].url);
  const [productPhotoName, setProductPhotoName] = useState<string>(DEMO_PRODUCTS[0].name);
  const [selectedBackdrop, setSelectedBackdrop] = useState<BackdropItem>(BACKDROP_OPTIONS[0]);
  const [selectedModel, setSelectedModel] = useState(FASHION_MODELS[0]);
  
  // Studio parameters
  const [aspectRatio, setAspectRatio] = useState<'1:1' | '4:5' | '9:16' | '16:9'>('4:5');
  const [lightingStyle, setLightingStyle] = useState<'softbox' | 'dramatic' | 'sunlight' | 'neon'>('softbox');
  const [cameraAngle, setCameraAngle] = useState<'eye-level' | 'dynamic-45' | 'top-down' | 'macro'>('eye-level');
  const [productTagline, setProductTagline] = useState<string>('');
  const [userCredits, setUserCredits] = useState<number>(2500);

  // Generation status
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationStep, setGenerationStep] = useState<string>('Ready');
  const [generationProgress, setGenerationProgress] = useState<number>(0);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [copiedCaption, setCopiedCaption] = useState<boolean>(false);

  // Split comparison slider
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

  // Filter backdrops based on mode
  const currentBackdrops = BACKDROP_OPTIONS.filter(b => b.category === activeTab);

  // Switch backdrop if category changes
  useEffect(() => {
    const matched = BACKDROP_OPTIONS.find(b => b.category === activeTab);
    if (matched) setSelectedBackdrop(matched);
  }, [activeTab]);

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
        setSuccessNotice('Product uploaded! Select a backdrop and generate your commercial shoot.');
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
    setGenerationProgress(20);
    setGenerationStep('Locking 100% product geometry, labels & materials...');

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

      setGenerationProgress(50);
      setGenerationStep(`Rendering ${selectedBackdrop.nameEn} stage reflections...`);

      // Lighting instruction
      const lightingCue =
        lightingStyle === 'dramatic' ? 'dramatic high-contrast rim lighting with moody shadows' :
        lightingStyle === 'sunlight' ? 'warm natural sunbeams and organic soft leaf shadows' :
        lightingStyle === 'neon' ? 'electric cyber neon rim reflections on glossy surfaces' :
        'diffused commercial softbox studio lighting, perfectly balanced key and fill';

      // Angle instruction
      const angleCue =
        cameraAngle === 'top-down' ? 'flatlay 90-degree overhead top-down perspective' :
        cameraAngle === 'dynamic-45' ? 'dynamic 45-degree angled 3/4 perspective' :
        cameraAngle === 'macro' ? 'extreme macro close-up focus on fine product textures and details' :
        'eye-level direct hero product perspective';

      let assignedRole: 'product' | 'garment' | 'vehicle' = 'product';
      let finalCommercialPrompt = '';

      if (activeTab === 'product') {
        assignedRole = 'product';
        finalCommercialPrompt = `[MASTER E-COMMERCE PRODUCT ADVERTISEMENT]:
Showcase the exact physical product, bottle, packaging, cosmetics, shoe, watch, or gadget from Image #1 as the central hero subject.
1. 100% PRODUCT FIDELITY & GEOMETRY LOCK:
- Preserve 100% of the physical design, exact shape proportions, brand typography, logo, labels, curves, and authentic materials shown in Image #1.
- STRICT NEGATIVE: Do NOT add random people, human faces, or unwanted hands unless explicitly requested. Product is 100% the focus.
2. COMMERCIAL STAGE:
- Stage: ${selectedBackdrop.promptCue}.
- Lighting: ${lightingCue}.
- Camera Angle: ${angleCue}.
- Photorealistic contact ground shadows and natural surface reflections on the podium.
3. Aspect Ratio: STRICT ${aspectRatio}. 8k commercial quality.`;
      } else if (activeTab === 'fashion') {
        assignedRole = 'garment';
        finalCommercialPrompt = `[MASTER COMMERCIAL FASHION LOOKBOOK]:
Showcase the clothing, dress, shirt, jacket, or outfit from Image #1 naturally fitted on a professional fashion model.
1. 100% WARDROBE & CLOTHING FIDELITY:
- Extract and preserve 100% of the exact garment patterns, fabric texture, silk weave, embroidery, and cuts from Image #1.
- Drape naturally on the model with authentic gravitational weight, fabric fold physics, and seams.
2. MODEL:
- Model: ${selectedModel.cue}.
- Setting: ${selectedBackdrop.promptCue}.
- Lighting: ${lightingCue}.
3. Aspect Ratio: STRICT ${aspectRatio}. 8k commercial resolution.`;
      } else if (activeTab === 'vehicle') {
        assignedRole = 'vehicle';
        finalCommercialPrompt = `[MASTER AUTOMOTIVE COMMERCIAL ADVERTISEMENT]:
Showcase the exact vehicle/car from Image #1 as the primary hero subject.
1. 100% VEHICLE IDENTITY LOCK:
- Preserve 100% of the car body geometry, headlights, rims, paint color, badges, and proportions from Image #1.
- STRICT NEGATIVE: No random pedestrians or unwanted crowds around the vehicle.
2. ENVIRONMENT:
- Setting: ${selectedBackdrop.promptCue}.
- Lighting: ${lightingCue}.
- Realistic tire contact ground shadows and accurate reflections in glossy body panels.
3. Aspect Ratio: STRICT ${aspectRatio}. 8k magazine resolution.`;
      } else if (activeTab === 'food') {
        assignedRole = 'product';
        finalCommercialPrompt = `[MASTER GOURMET CULINARY & BEVERAGE ADVERTISEMENT]:
Showcase the beverage, coffee, cocktail, bakery, or dish from Image #1 as an appetizing culinary hero.
1. 100% FOOD & DRINK FIDELITY:
- Preserve 100% of the cup shape, beverage color, food textures, garnishes, and plating from Image #1.
2. CULINARY STYLING:
- Setting: ${selectedBackdrop.promptCue}.
- Lighting: ${lightingCue}.
- Fresh mouth-watering food photography with natural condensation droplets and ambient warmth.
3. Aspect Ratio: STRICT ${aspectRatio}. 8k resolution.`;
      }

      if (productTagline.trim()) {
        finalCommercialPrompt += ` Marketing Theme: "${productTagline.trim()}".`;
      }

      setGenerationProgress(80);
      setGenerationStep('Synthesizing 2K commercial studio composite...');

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

      setGenerationProgress(100);
      setGenerationStep('Complete!');
      setGeneratedImage(data.images[0]);
      setSliderPosition(50);
      setViewMode('split');
      setSuccessNotice(`🎉 Commercial shot ready for Facebook & TikTok Ads!`);
    } catch (err: any) {
      console.error('[OnlineShopProductStudio] Error:', err);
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

  // Download
  const handleDownload = () => {
    if (!generatedImage) return;
    const a = document.createElement('a');
    a.href = generatedImage;
    a.download = `show-ai-shop-${activeTab}-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Copy Burmese Seller Sales Caption & Hashtags
  const handleCopySalesCaption = () => {
    const caption = `🔥 ${productPhotoName || 'Premium Product'} - အသစ်ရောက်ရှိ!
✨ ${productTagline ? productTagline : 'အရည်အသွေးမြင့် ကုန်ပစ္စည်းကို ပရိုမိုးရှင်း အထူးဈေးနှုန်းဖြင့် ရယူလိုက်ပါ'}

💎 နိုင်ငံတကာ စတူဒီယို အဆင့် ဓာတ်ပုံရိုက်ကူးတင်ဆက်မှု
📦 ပစ္စည်းမှန်/အရည်အသွေးမှန် အာမခံချက် အပြည့်ပါဝင်ပါသည်

📩 အသေးစိတ် စုံစမ်းမှာယူလိုပါက Page Chat Box (CB) သို့ ချက်ချင်း မက်ဆေ့ခ်ျ ပို့ပေးပါရှင်။
🚚 ရန်ကုန်၊ မန္တလေးနှင့် နယ်ဝေး အိမ်အရောက် ငွေချေ (COD) စနစ်ဖြင့် ပို့ဆောင်ပေးပါသည်။

#OnlineShopMyanmar #Trending #ECommerce #FashionMyanmar #ShowAIStudio #ShopNow`;
    navigator.clipboard.writeText(caption);
    setCopiedCaption(true);
    setTimeout(() => setCopiedCaption(false), 3000);
  };

  return (
    <div className="min-h-screen bg-[#07080c] text-white flex flex-col relative selection:bg-teal-500/30 selection:text-teal-200">
      {/* Background Lighting */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-teal-600/10 rounded-full blur-[170px]" />
        <div className="absolute top-1/2 left-10 w-[500px] h-[500px] bg-emerald-600/10 rounded-full blur-[170px]" />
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
                className="px-3 py-1 rounded-full text-xs font-bold bg-teal-500/20 text-teal-300 border border-teal-500/40 flex items-center gap-1.5 shrink-0"
              >
                <ShoppingBag className="w-3 h-3 text-teal-400" />
                <span>Shop Studio</span>
              </button>

              {onNavigateToSection && (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigateToSection('preset-packs')}
                    className="px-3 py-1 rounded-full text-xs font-semibold text-zinc-400 hover:text-white hover:bg-zinc-800/80 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3 text-purple-400" />
                    <span>1-Click Presets</span>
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
                <Award className="w-4 h-4 text-teal-400" />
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
          <div className="mb-4 p-3 rounded-xl bg-teal-950/70 border border-teal-800 text-teal-200 text-xs sm:text-sm flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-teal-400" />
              <span>{successNotice}</span>
            </div>
            <button type="button" onClick={() => setSuccessNotice(null)} className="text-teal-400 hover:text-white text-xs font-bold px-2 py-0.5">✕</button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          
          {/* ========================================================= */}
          {/* LEFT COLUMN: E-COMMERCE CONTROL DECK (5 Cols)            */}
          {/* ========================================================= */}
          <div className="lg:col-span-5 space-y-4">
            
            {/* CARD 1: 4 STUDIO MODES */}
            <div className="bg-[#0f1118] border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold text-xs border border-teal-500/40">1</div>
                  <h2 className="text-sm font-bold text-white tracking-tight">E-Commerce Category</h2>
                  <span className="text-[11px] text-zinc-500">(ရောင်းချမည့် ပစ္စည်းအမျိုးအစား)</span>
                </div>
              </div>

              {/* Mode Buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'product', label: 'Product', desc: 'Cosmetics / Bottles', icon: Package },
                  { id: 'fashion', label: 'Fashion', desc: 'On-Model Lookbook', icon: Shirt },
                  { id: 'vehicle', label: 'Vehicle', desc: 'Cars / Showroom', icon: Car },
                  { id: 'food', label: 'Food / Drink', desc: 'Gourmet Cafe', icon: Utensils },
                ].map(m => {
                  const isActive = activeTab === m.id;
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(m.id as any);
                        setGeneratedImage(null);
                      }}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                        isActive
                          ? 'bg-teal-500/15 border-teal-500 text-white ring-1 ring-teal-500/40 shadow-sm'
                          : 'bg-zinc-900/60 border-zinc-800 hover:bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      <Icon className={`w-4 h-4 mb-2 ${isActive ? 'text-teal-400' : 'text-zinc-500'}`} />
                      <div>
                        <p className={`text-xs font-bold ${isActive ? 'text-white' : 'text-zinc-300'}`}>{m.label}</p>
                        <p className="text-[9px] text-zinc-500 truncate">{m.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Fashion Model Picker (If Fashion Mode) */}
              {activeTab === 'fashion' && (
                <div className="pt-2 border-t border-zinc-800/80 space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-teal-400">Select Fashion Model:</p>
                  <div className="grid grid-cols-2 gap-2">
                    {FASHION_MODELS.map(model => (
                      <button
                        key={model.id}
                        type="button"
                        onClick={() => setSelectedModel(model)}
                        className={`p-2 rounded-xl text-left border text-xs font-semibold cursor-pointer transition-all ${
                          selectedModel.id === model.id
                            ? 'bg-teal-500/20 border-teal-500 text-teal-200'
                            : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {model.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* CARD 2: PRODUCT ASSET UPLOADER & DEMO SAMPLES */}
            <div className="bg-[#0f1118] border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold text-xs border border-teal-500/40">2</div>
                  <h2 className="text-sm font-bold text-white tracking-tight">Upload Product Asset</h2>
                  <span className="text-[11px] text-zinc-500">(ကုန်ပစ္စည်းပုံ တင်ပါ)</span>
                </div>

                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-950/60 border border-teal-500/40 text-teal-300 text-[11px] font-semibold">
                  <Shield className="w-3 h-3 text-teal-400" />
                  <span>100% Geometry Lock</span>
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
                className="group border-2 border-dashed border-zinc-700/80 hover:border-teal-500 rounded-xl p-3 sm:p-4 flex items-center gap-3.5 cursor-pointer bg-black/40 hover:bg-teal-950/10 transition-all"
              >
                {productPhoto ? (
                  <div className="relative shrink-0">
                    <img
                      src={productPhoto}
                      alt="Uploaded Product"
                      className="w-14 h-14 rounded-xl object-cover border-2 border-teal-500 shadow-md"
                    />
                    <div className="absolute -bottom-1 -right-1 bg-teal-500 text-slate-950 rounded-full p-0.5">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  </div>
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-zinc-800/80 flex items-center justify-center text-zinc-400 group-hover:text-teal-400 shrink-0">
                    <Upload className="w-5 h-5" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-white group-hover:text-teal-300 truncate">
                    {productPhoto ? productPhotoName : 'Click to Upload Product Photo'}
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    Clear product image against simple background works best
                  </p>
                </div>
                <button
                  type="button"
                  className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold shrink-0"
                >
                  Change
                </button>
              </div>

              {/* Demo Products Quick Picker */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-2">Or Try With Demo Product Assets:</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {DEMO_PRODUCTS.map(demo => {
                    const isSelected = productPhoto === demo.url;
                    return (
                      <button
                        key={demo.id}
                        type="button"
                        onClick={() => {
                          setProductPhoto(demo.url);
                          setProductPhotoName(demo.name);
                          setActiveTab(demo.mode);
                          setGeneratedImage(null);
                        }}
                        className={`flex items-center gap-2 p-1.5 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-teal-500/15 border-teal-500 shadow-sm shadow-teal-500/20 text-white ring-1 ring-teal-500/40'
                            : 'bg-zinc-900/60 border-zinc-800 hover:bg-zinc-800/80 text-zinc-300'
                        }`}
                      >
                        <img
                          src={demo.url}
                          alt={demo.name}
                          className="w-7 h-7 rounded-lg object-cover border border-zinc-700 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold truncate leading-tight">{demo.name.split(' ')[0]}</p>
                          <p className="text-[9px] text-zinc-500 truncate leading-tight">{demo.type.split(' ')[0]}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* CARD 3: BACKDROP & PODIUM MATRIX */}
            <div className="bg-[#0f1118] border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold text-xs border border-teal-500/40">3</div>
                  <h2 className="text-sm font-bold text-white tracking-tight">Select Studio Stage & Backdrop</h2>
                </div>
              </div>

              {/* Backdrop cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[300px] overflow-y-auto pr-1">
                {currentBackdrops.map(backdrop => {
                  const isSelected = selectedBackdrop.id === backdrop.id;
                  return (
                    <div
                      key={backdrop.id}
                      onClick={() => setSelectedBackdrop(backdrop)}
                      className={`group rounded-xl border overflow-hidden cursor-pointer transition-all flex flex-col justify-between relative bg-black/40 ${
                        isSelected
                          ? 'border-teal-500 shadow-lg shadow-teal-500/15 ring-2 ring-teal-500/40'
                          : 'border-zinc-800 hover:border-zinc-700 hover:bg-zinc-850'
                      }`}
                    >
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-900">
                        <img
                          src={backdrop.previewUrl}
                          alt={backdrop.nameEn}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
                        
                        <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-black/70 text-teal-300 border border-teal-500/30">
                          {backdrop.tag}
                        </span>

                        {isSelected && (
                          <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-teal-500 text-slate-950 flex items-center justify-center shadow-md">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        )}
                      </div>

                      <div className="p-2.5">
                        <h3 className="text-xs font-bold text-white line-clamp-1 group-hover:text-teal-300 transition-colors">
                          {backdrop.nameEn}
                        </h3>
                        <p className="font-myanmar text-[11px] text-zinc-400 line-clamp-1 mt-0.5">
                          {backdrop.nameMm}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CARD 4: LIGHTING, ASPECT RATIO & GENERATE ACTION */}
            <div className="bg-[#0f1118] border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-xl">
              
              {/* Aspect Ratio Switcher */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400 font-semibold">Social Selling Ratio:</span>
                  <span className="text-teal-400 font-bold">{aspectRatio}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { id: '1:1', label: '1:1', desc: 'Square Feed' },
                    { id: '4:5', label: '4:5', desc: 'FB Portrait' },
                    { id: '9:16', label: '9:16', desc: 'TikTok Story' },
                    { id: '16:9', label: '16:9', desc: 'Web Banner' },
                  ].map(ratio => (
                    <button
                      key={ratio.id}
                      type="button"
                      onClick={() => setAspectRatio(ratio.id as any)}
                      className={`p-2 rounded-xl text-center border text-xs font-bold transition-all cursor-pointer ${
                        aspectRatio === ratio.id
                          ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20'
                          : 'bg-zinc-900 text-zinc-400 hover:text-white border-zinc-800'
                      }`}
                    >
                      <div>{ratio.label}</div>
                      <div className="text-[9px] font-normal opacity-80">{ratio.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Lighting Style */}
              <div className="space-y-1.5">
                <span className="text-xs text-zinc-400 font-semibold">Studio Lighting Ambience:</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {[
                    { id: 'softbox', label: 'Softbox', icon: Sun },
                    { id: 'dramatic', label: 'Dramatic', icon: Moon },
                    { id: 'sunlight', label: 'Sunlight', icon: Sparkles },
                    { id: 'neon', label: 'Cyber Neon', icon: Zap },
                  ].map(lit => (
                    <button
                      key={lit.id}
                      type="button"
                      onClick={() => setLightingStyle(lit.id as any)}
                      className={`px-2 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 border transition-all cursor-pointer ${
                        lightingStyle === lit.id
                          ? 'bg-teal-500/20 border-teal-500 text-teal-300'
                          : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white'
                      }`}
                    >
                      <span>{lit.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional Product Tagline / Offer */}
              <div className="space-y-1">
                <span className="text-xs text-zinc-400 font-semibold">Product Name or Promo Theme (Optional):</span>
                <input
                  type="text"
                  placeholder="e.g. Glowing Organic Serum - 50% Off Thingyan Sale"
                  value={productTagline}
                  onChange={(e) => setProductTagline(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/50 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-teal-500"
                />
              </div>

              {/* PRIMARY ACTION BUTTON */}
              <button
                type="button"
                onClick={handleGenerateShoot}
                disabled={isGenerating || !productPhoto}
                className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm tracking-wide flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xl ${
                  isGenerating || !productPhoto
                    ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-teal-500 via-emerald-500 to-teal-400 hover:from-teal-400 hover:to-emerald-300 text-slate-950 shadow-teal-500/25 active:scale-[0.98]'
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
                    <span>Generate Commercial Shoot (2K HD)</span>
                    <span className="px-2 py-0.5 rounded-full bg-black/20 text-[11px] font-extrabold">
                      8 Credits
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
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-400 animate-pulse" />
                  <h3 className="text-sm font-bold text-white tracking-tight">E-Commerce Production Canvas</h3>
                </div>

                {/* View Mode Switcher */}
                {generatedImage && (
                  <div className="flex items-center gap-1 bg-black/50 p-1 rounded-lg border border-zinc-800">
                    <button
                      type="button"
                      onClick={() => setViewMode('split')}
                      className={`px-2 py-1 rounded text-xs font-semibold cursor-pointer ${
                        viewMode === 'split' ? 'bg-teal-500 text-slate-950' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Split Slider
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('result')}
                      className={`px-2 py-1 rounded text-xs font-semibold cursor-pointer ${
                        viewMode === 'result' ? 'bg-teal-500 text-slate-950' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      AI Shoot
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('original')}
                      className={`px-2 py-1 rounded text-xs font-semibold cursor-pointer ${
                        viewMode === 'original' ? 'bg-teal-500 text-slate-950' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Raw Asset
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
                      <div className="absolute inset-0 rounded-full border-4 border-teal-500/20 animate-ping" />
                      <div className="w-24 h-24 rounded-full border-4 border-teal-500 border-t-transparent animate-spin flex items-center justify-center">
                        <ShoppingBag className="w-8 h-8 text-teal-400 animate-pulse" />
                      </div>
                    </div>
                    <div className="space-y-1.5 w-full">
                      <p className="text-base font-bold text-white">{generationStep}</p>
                      <p className="text-xs text-zinc-400">Locking product geometry & calculating surface lighting...</p>
                      <div className="w-full bg-zinc-800 rounded-full h-2 mt-3 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-teal-500 to-emerald-400 h-full rounded-full transition-all duration-300"
                          style={{ width: `${generationProgress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* STATE B: GENERATED RESULT WITH SPLIT COMPARISON SLIDER */}
                {!isGenerating && generatedImage && productPhoto && (
                  <div className="w-full max-w-lg mx-auto space-y-3">
                    <div
                      ref={sliderContainerRef}
                      onMouseMove={handleMouseMove}
                      onTouchMove={handleTouchMove}
                      onMouseUp={() => setIsDraggingSlider(false)}
                      onTouchEnd={() => setIsDraggingSlider(false)}
                      className="relative aspect-[4/5] w-full rounded-2xl overflow-hidden border-2 border-teal-500/60 shadow-2xl select-none cursor-ew-resize bg-black"
                    >
                      {/* View Mode: Original Only */}
                      {viewMode === 'original' && (
                        <img src={productPhoto} alt="Original Product" className="w-full h-full object-cover" />
                      )}

                      {/* View Mode: Result Only */}
                      {viewMode === 'result' && (
                        <img src={generatedImage} alt="AI Commercial Shoot" className="w-full h-full object-cover" />
                      )}

                      {/* View Mode: Interactive Split Slider */}
                      {viewMode === 'split' && (
                        <>
                          {/* Right Layer: Generated Commercial Photo */}
                          <img
                            src={generatedImage}
                            alt="AI Commercial Output"
                            className="absolute inset-0 w-full h-full object-cover"
                          />

                          {/* Left Layer: User Original Product Clipped */}
                          <div
                            className="absolute inset-y-0 left-0 overflow-hidden"
                            style={{ width: `${sliderPosition}%` }}
                          >
                            <img
                              src={productPhoto}
                              alt="Raw Product Asset"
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
                            className="absolute inset-y-0 w-1 bg-teal-400 cursor-ew-resize shadow-[0_0_15px_rgba(45,212,191,0.8)] flex items-center justify-center -translate-x-1/2"
                          >
                            <div className="w-8 h-8 rounded-full bg-teal-400 text-slate-950 flex items-center justify-center shadow-lg font-black text-[10px]">
                              ⇄
                            </div>
                          </div>

                          {/* Floating Labels */}
                          <div className="absolute top-3 left-3 px-2 py-1 rounded-md bg-black/70 backdrop-blur-md text-[10px] font-bold text-white border border-white/10 pointer-events-none">
                            Raw Product Asset
                          </div>
                          <div className="absolute top-3 right-3 px-2 py-1 rounded-md bg-teal-500/90 text-[10px] font-extrabold text-slate-950 shadow-md pointer-events-none">
                            AI Commercial Shoot (2K)
                          </div>
                        </>
                      )}
                    </div>

                    <p className="text-center text-[11px] text-zinc-400">
                      Drag slider left/right to compare original raw asset with commercial studio output
                    </p>
                  </div>
                )}

                {/* STATE C: IDLE EMPTY CANVAS WITH TARGET BACKDROP PROJECTION */}
                {!isGenerating && !generatedImage && (
                  <div className="w-full max-w-md py-6 text-center space-y-4">
                    <div className="relative aspect-[4/5] w-64 mx-auto rounded-2xl overflow-hidden border border-zinc-800 shadow-xl group">
                      <img
                        src={selectedBackdrop.previewUrl}
                        alt={selectedBackdrop.nameEn}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent flex flex-col justify-end p-4 text-left">
                        <span className="inline-block self-start px-2 py-0.5 rounded text-[10px] font-extrabold bg-teal-500/90 text-slate-950 mb-1">
                          {selectedBackdrop.tag}
                        </span>
                        <h4 className="text-sm font-bold text-white">{selectedBackdrop.nameEn}</h4>
                        <p className="font-myanmar text-xs text-teal-400">{selectedBackdrop.nameMm}</p>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <p className="text-sm font-bold text-zinc-300">Ready for Commercial Synthesis</p>
                      <p className="text-xs text-zinc-500">
                        Click &quot;Generate Commercial Shoot&quot; on the left deck to create catalog-grade visuals.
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
                      onClick={handleDownload}
                      className="px-3.5 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-teal-500/20 cursor-pointer active:scale-95 transition-all"
                    >
                      <Download className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>Download Clean 2K HD</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopySalesCaption}
                      className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold text-xs flex items-center gap-1.5 border border-zinc-700 cursor-pointer active:scale-95 transition-all"
                      title="Copy Facebook & TikTok Sales Copy in Burmese"
                    >
                      {copiedCaption ? <CheckCheck className="w-3.5 h-3.5 text-teal-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedCaption ? 'Copied Ad Copy!' : 'Copy Seller Ad Copy (🇲🇲)'}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {onNavigateToPhotoStudio && (
                      <button
                        type="button"
                        onClick={() => onNavigateToPhotoStudio(selectedBackdrop.promptCue, generatedImage)}
                        className="px-3 py-2 rounded-xl bg-purple-950/60 hover:bg-purple-900/80 border border-purple-500/40 text-purple-300 font-semibold text-xs flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                      >
                        <Wand2 className="w-3.5 h-3.5 text-purple-400" />
                        <span>Remix in Pro Studio</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleGenerateShoot}
                      disabled={isGenerating}
                      className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white font-semibold text-xs flex items-center gap-1.5 border border-zinc-700 cursor-pointer active:scale-95 transition-all"
                      title="Generate another lighting or angle variation"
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
