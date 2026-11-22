import React, { useState, useRef, useEffect } from 'react';
import {
  ShoppingBag, Camera, ArrowLeft, Upload, Check, Download,
  RefreshCw, Shield, Award, Sparkles,
  Copy, CheckCircle2, AlertCircle, Loader2,
  Tag, Compass, Zap, Utensils, Car, Shirt, Package, Wand2,
  CheckCheck, Hand, Gem, Smartphone, Footprints,
  Palette, FileText, BadgePercent, Target, TrendingUp,
  Users, BarChart3, Megaphone, Type, Layout, Sliders,
  Eye, ChevronDown, ChevronUp, PlusCircle,
  Key, Lock, EyeOff, RotateCw, CheckCircle, X
} from 'lucide-react';
import { SupabaseService } from '../utils/supabaseClient';
import { StorageService } from '../utils/storageService';
import type { MainSectionType } from './MainPortalHub';

export type ShopCategory =
  | 'product'
  | 'handheld'
  | 'fashion'
  | 'jewelry'
  | 'bags_shoes'
  | 'gadgets'
  | 'vehicle'
  | 'food'
  | 'custom';

export type CampaignGoalId =
  | 'messenger_sales'
  | 'flash_clearance'
  | 'luxury_branding'
  | 'new_launch'
  | 'viral_engagement'
  | 'wholesale_b2b';

export type TargetAudienceId =
  | 'women_18_35'
  | 'women_25_50'
  | 'men_18_45'
  | 'youth_genz'
  | 'vip_high_income'
  | 'all_myanmar';

export type BudgetTierId = 'starter_5' | 'growth_15' | 'scale_30';

export type OverlayLayoutType = 'bottom-bar' | 'top-header' | 'floating-card' | 'luxury-frame';
export type MyanmarFontId =
  | 'myanmar-modern'
  | 'myanmar-bold'
  | 'myanmar-pyidaungsu'
  | 'myanmar-tharlon'
  | 'myanmar-walone'
  | 'myanmar-masterpiece'
  | 'luxury-editorial'
  | 'custom';
export type BadgePositionType = 'top-right' | 'top-left' | 'bottom-right';

// Myanmar Unicode Safe Font Stacks
const MYANMAR_FONT_STACKS: { id: MyanmarFontId; label: string; cssFont: string }[] = [
  {
    id: 'myanmar-modern',
    label: 'Modern Clean (Noto Sans Myanmar)',
    cssFont: '"Noto Sans Myanmar", "Padauk", "Pyidaungsu", "Myanmar Text", sans-serif'
  },
  {
    id: 'myanmar-bold',
    label: 'Bold Commercial (Padauk Pro)',
    cssFont: '"Padauk", "Pyidaungsu", "Noto Sans Myanmar", "Myanmar Text", sans-serif'
  },
  {
    id: 'myanmar-pyidaungsu',
    label: 'Official Standard (Pyidaungsu Unicode)',
    cssFont: '"Pyidaungsu", "Noto Sans Myanmar", "Padauk", sans-serif'
  },
  {
    id: 'myanmar-tharlon',
    label: 'Header Headline (Tharlon Display)',
    cssFont: '"Tharlon", "Padauk", "Noto Sans Myanmar", sans-serif'
  },
  {
    id: 'myanmar-walone',
    label: 'Soft Rounded (Walone Unicode)',
    cssFont: '"Walone", "Pyidaungsu", "Noto Sans Myanmar", sans-serif'
  },
  {
    id: 'myanmar-masterpiece',
    label: 'Masterpiece Uni Sans (Calligraphic)',
    cssFont: '"Masterpiece Uni Sans", "Padauk", "Noto Sans Myanmar", sans-serif'
  },
  {
    id: 'luxury-editorial',
    label: 'VIP Editorial (Serif + Unicode)',
    cssFont: '"Playfair Display", "Noto Sans Myanmar", "Padauk", serif'
  },
  {
    id: 'custom',
    label: '✨ Custom Font Family (ကိုယ်တိုင်ထည့်မည်)',
    cssFont: ''
  }
];

// Overlay Accent Colors
const OVERLAY_ACCENT_COLORS = [
  { id: 'teal', label: 'Teal Mint', hex: '#2dd4bf' },
  { id: 'gold', label: 'Royal Gold', hex: '#fbbf24' },
  { id: 'rose', label: 'Hot Rose', hex: '#fb7185' },
  { id: 'emerald', label: 'Jade Green', hex: '#34d399' },
  { id: 'white', label: 'Pure White', hex: '#ffffff' }
];

// -------------------------------------------------------------
// Campaign Goals (User ရဲ့ အဓိက ရည်ရွယ်ချက် ၆ မျိုး)
// -------------------------------------------------------------
const CAMPAIGN_GOALS: {
  id: CampaignGoalId;
  labelEn: string;
  labelMm: string;
  badge: string;
  fbObjective: string;
  visualPromptCue: string;
  conversionTipMm: string;
}[] = [
  {
    id: 'messenger_sales',
    labelEn: 'CB Direct Orders',
    labelMm: 'CB မှ တိုက်ရိုက်အော်ဒါတက်စေရန်',
    badge: 'Most Popular',
    fbObjective: 'Engagement → Messaging Apps (Click-to-Messenger)',
    visualPromptCue: 'high-trust eye-level commercial presentation, tack-sharp readable product label, warm inviting studio lighting that inspires immediate buyer confidence and message inquiries',
    conversionTipMm: 'ပစ္စည်းပုံ ရှင်းလင်းပြတ်သားပြီး ဈေးနှုန်းတန်းမြင်ရသောကြောင့် အမှန်တကယ်ဝယ်မည့်သူများသာ CB သို့ တိုက်ရိုက်ဝင်လာစေပါသည်။'
  },
  {
    id: 'flash_clearance',
    labelEn: 'Flash Sale / Promo',
    labelMm: 'ပရိုမိုးရှင်းဖြင့် အမြန်ရောင်းထွက်ရန်',
    badge: 'Fast Cashflow',
    fbObjective: 'Sales / Engagement → High-Frequency Conversion',
    visualPromptCue: 'high-energy vibrant commercial pop lighting, bold contrast, dynamic hero angle that grabs attention within 0.5 seconds of scrolling',
    conversionTipMm: 'Discount အရောင်အသွေးနှင့် အချိန်ကန့်သတ်ချက်ကြောင့် ဝယ်ယူသူများ ချက်ချင်းဆုံးဖြတ်ချက်ချပြီး ဝယ်ယူစေပါသည်။'
  },
  {
    id: 'luxury_branding',
    labelEn: 'VIP Luxury Branding',
    labelMm: 'Brand တန်ဖိုးမြှင့်ပြီး VIP ဝယ်လက်ဖမ်းရန်',
    badge: 'High Margin',
    fbObjective: 'Brand Awareness & High-Value Messaging',
    visualPromptCue: 'opulent magazine-grade chiaroscuro lighting, rich golden and marble specular reflections, prestigious luxury editorial mood like Chanel and Cartier campaigns',
    conversionTipMm: 'ဈေးနှုန်းထက် အရည်အသွေးနှင့် ဂုဏ်သိက္ခာကို ဦးစားပေးသော VIP ဝယ်ယူသူများကို ဆွဲဆောင်နိုင်ပါသည်။'
  },
  {
    id: 'new_launch',
    labelEn: 'New Product Launch',
    labelMm: 'ပစ္စည်းအသစ် စတင်ပွဲထုတ်မိတ်ဆက်ရန်',
    badge: 'Grand Reveal',
    fbObjective: 'Reach + Video/Photo Engagement + Messaging',
    visualPromptCue: 'dramatic center-stage hero spotlight illumination, subtle volumetric rim glow, prestigious grand unveiling podium presentation',
    conversionTipMm: 'ပစ္စည်းအသစ် စတင်ထွက်ရှိချိန်တွင် စိတ်ဝင်စားမှု အမြင့်ဆုံးရရှိစေရန် Spotlight အလင်းအမှောင်ဖြင့် ဆွဲဆောင်ထားပါသည်။'
  },
  {
    id: 'viral_engagement',
    labelEn: 'Viral Reach & Share',
    labelMm: 'Like, Comment, Share ပေါက်ပြီး လူသိများစေရန်',
    badge: 'Low CPM',
    fbObjective: 'Engagement → Post Engagement (Likes, Comments, Shares)',
    visualPromptCue: 'eye-stopping scroll-stopper visual composition, dynamic motion splashes or floating elements, ultra-vibrant color harmony designed for viral social media sharing',
    conversionTipMm: 'မြင်သူတိုင်း ရပ်ကြည့်မိစေမည့် ဆန်းသစ်သော ရိုက်ကွင်းကြောင့် Boost စရိတ်သက်သာပြီး Reach အမြင့်ဆုံးရရှိစေပါသည်။'
  },
  {
    id: 'wholesale_b2b',
    labelEn: 'Wholesale & Agents',
    labelMm: 'လက်ကားနှင့် ကိုယ်စားလှယ် ဖိတ်ခေါ်ရန်',
    badge: 'B2B Volume',
    fbObjective: 'Lead Generation / Messaging Apps (B2B Inquiry)',
    visualPromptCue: 'ultra-clean professional catalog studio lighting, crystal-clear packaging fidelity, authoritative trustworthy brand distributor aesthetic',
    conversionTipMm: 'တစ်ဆင့်ပြန်ရောင်းမည့် လက်ကားဝယ်ယူသူများနှင့် Agent များ ယုံကြည်စိတ်ချစွာ လက်တွဲလိုစိတ်ဖြစ်ပေါ်စေပါသည်။'
  }
];

// -------------------------------------------------------------
// Target Audiences (ဦးတည်သော ဝယ်ယူသူအုပ်စု ၆ မျိုး)
// -------------------------------------------------------------
const TARGET_AUDIENCES: {
  id: TargetAudienceId;
  labelMm: string;
  ageRange: string;
  gender: string;
  locations: string;
  fbInterests: string[];
  visualToneCue: string;
}[] = [
  {
    id: 'women_18_35',
    labelMm: '👩 အမျိုးသမီးငယ်များ (18–35 နှစ်)',
    ageRange: '18 – 35 နှစ်',
    gender: 'Female (အမျိုးသမီး သီးသန့်)',
    locations: 'Yangon, Mandalay, Taunggyi, Naypyidaw, Mawlamyine',
    fbInterests: ['Cosmetics', 'Skin care', 'Online shopping', 'Korean fashion', 'Beauty salons', 'Engaged Shoppers'],
    visualToneCue: 'luminous K-beauty aesthetic, flattering soft pastel and warm glow appealing to young women'
  },
  {
    id: 'women_25_50',
    labelMm: '👩‍💼 အိမ်ရှင်မနှင့် လုပ်ငန်းခွင်ဝင်အမျိုးသမီး (25–50 နှစ်)',
    ageRange: '25 – 50 နှစ်',
    gender: 'Female (အမျိုးသမီး)',
    locations: 'Yangon, Mandalay, Pyin Oo Lwin, Bago, Monywa',
    fbInterests: ['Luxury goods', 'Jewelry', 'Silk', 'Family', 'Home shopping', 'Boutique', 'Engaged Shoppers'],
    visualToneCue: 'elegant, refined, trustworthy warm luxury aesthetic appealing to mature discerning women'
  },
  {
    id: 'men_18_45',
    labelMm: '👨 အမျိုးသားများ (18–45 နှစ်)',
    ageRange: '18 – 45 နှစ်',
    gender: 'Male (အမျိုးသား သီးသန့်)',
    locations: 'Yangon, Mandalay, Naypyidaw, Myitkyina, Magway',
    fbInterests: ['Consumer electronics', 'Automobiles', 'Streetwear', 'Watches', 'Sneakers', 'Online shopping'],
    visualToneCue: 'bold, sharp, masculine high-contrast metallic and sleek modern aesthetic'
  },
  {
    id: 'youth_genz',
    labelMm: '🧑 Gen-Z လူငယ်များ (16–28 နှစ်)',
    ageRange: '16 – 28 နှစ်',
    gender: 'All (ကျား/မ အားလုံး)',
    locations: 'Yangon, Mandalay, University Towns',
    fbInterests: ['TikTok', 'Street fashion', 'Coffeehouse', 'Pop culture', 'Mobile accessories', 'Fast food'],
    visualToneCue: 'trendy vibrant Gen-Z Instagram and TikTok viral aesthetic with dynamic lighting'
  },
  {
    id: 'vip_high_income',
    labelMm: '💎 VIP ဝယ်လိုအားမြင့်သူများ (25–55 နှစ်)',
    ageRange: '25 – 55 နှစ်',
    gender: 'All (Frequent Travelers & High Spend)',
    locations: 'Yangon (Bahan, Yankin, Kamayut, Pun Hlaing), Mandalay (Chanayethazan)',
    fbInterests: ['Luxury lifestyle', 'Fine jewelry', 'First class travel', 'International brands', 'iPhone Pro Max users', 'Engaged Shoppers'],
    visualToneCue: 'ultra-exclusive five-star hotel and haute-couture gallery aesthetic'
  },
  {
    id: 'all_myanmar',
    labelMm: '🇲🇲 မြန်မာတစ်နိုင်ငံလုံး အထွေထွေ (18–55 နှစ်)',
    ageRange: '18 – 55 နှစ်',
    gender: 'All (ကျား/မ အားလုံး)',
    locations: 'Myanmar Nationwide (မြို့ကြီးများ အားလုံး)',
    fbInterests: ['Online shopping', 'Facebook Marketplace', 'Engaged Shoppers', 'Retail'],
    visualToneCue: 'clean, universally appealing bright commercial studio aesthetic'
  }
];

// -------------------------------------------------------------
// Daily Boosting Budget Tiers
// -------------------------------------------------------------
const BUDGET_TIERS: {
  id: BudgetTierId;
  label: string;
  mmkEquiv: string;
  duration: string;
  estReach: string;
  estMessages: string;
  splitStrategy: string;
}[] = [
  {
    id: 'starter_5',
    label: '$5 / Day',
    mmkEquiv: '~20,000 Ks / ရက်',
    duration: '3 ရက် မှ 5 ရက် ဆက်တိုက်',
    estReach: '8,000 – 18,000 ဦး / ရက်',
    estMessages: '15 – 35 CB Messages / ရက်',
    splitStrategy: 'Ad Set (၁) ခုတည်းတွင် အကောင်းဆုံးပုံ (၁) ပုံ သို့မဟုတ် Album (၄) ပုံတွဲဖြင့် ညနေ ၆ နာရီမှ စတင် Boost ပါ။'
  },
  {
    id: 'growth_15',
    label: '$15 / Day',
    mmkEquiv: '~60,000 Ks / ရက်',
    duration: '5 ရက် မှ 7 ရက် ဆက်တိုက်',
    estReach: '25,000 – 55,000 ဦး / ရက်',
    estMessages: '45 – 95 CB Messages / ရက်',
    splitStrategy: '70% ($10) ကို အသစ်ဝယ်မည့် Audience အတွက်သုံးပြီး 30% ($5) ကို Page Like/Engage လုပ်ဖူးသူများထံ Retargeting ပြန်ပစ်ပါ။'
  },
  {
    id: 'scale_30',
    label: '$30+ / Day',
    mmkEquiv: '~120,000+ Ks / ရက်',
    duration: '7 ရက် မှ 14 ရက် Campaign',
    estReach: '60,000 – 140,000+ ဦး / ရက်',
    estMessages: '110 – 250+ CB Messages / ရက်',
    splitStrategy: 'ရန်ကုန်/မန္တလေး အတွက် Ad Set သီးသန့် (60%) + နယ်မြို့ကြီးများ COD အတွက် Ad Set သီးသန့် (40%) ခွဲ၍ A/B Testing ဖြင့် Scale လုပ်ပါ။'
  }
];

const SELLING_POINT_CHIPS = [
  '✅ 100% Original ပစ္စည်းအစစ်အာမခံ',
  '🚚 အိမ်အရောက်ငွေချေ (COD) ရသည်',
  '🌿 သဘာဝပစ္စည်းစစ်စစ် (Chemical Free)',
  '⚡ Instock အရေအတွက် အကန့်အသတ်ရှိ',
  '🎁 လက်ဆောင်ပေးရန် အထူးသင့်တော်',
  '🤝 လက်ကား / Agent ဈေးနှုန်းရှိသည်'
];

// -------------------------------------------------------------
// 8 Demo Product Assets
// -------------------------------------------------------------
const DEMO_PRODUCTS: {
  id: string;
  name: string;
  mode: ShopCategory;
  url: string;
  type: string;
  defaultPrice: string;
  defaultOldPrice: string;
}[] = [
  {
    id: 'demo-perfume',
    name: 'Chanel Coco Floral Serum',
    mode: 'product',
    url: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=600&auto=format&fit=crop&q=80',
    type: 'Cosmetics',
    defaultPrice: '၄၅,၀၀၀ ကျပ်',
    defaultOldPrice: '၅၈,၀၀၀ ကျပ်'
  },
  {
    id: 'demo-handheld-serum',
    name: 'Organic Glow Dropper Bottle',
    mode: 'handheld',
    url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&auto=format&fit=crop&q=80',
    type: 'Hand-Held',
    defaultPrice: '၂၈,၅၀၀ ကျပ်',
    defaultOldPrice: '၃၅,၀၀၀ ကျပ်'
  },
  {
    id: 'demo-silk-dress',
    name: 'Royal Silk Lookbook Outfit',
    mode: 'fashion',
    url: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=600&auto=format&fit=crop&q=80',
    type: 'Fashion',
    defaultPrice: '၆၅,၀၀၀ ကျပ်',
    defaultOldPrice: '၈၅,၀၀၀ ကျပ်'
  },
  {
    id: 'demo-jewelry-ring',
    name: 'Mogok Ruby & Gold Ring',
    mode: 'jewelry',
    url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&auto=format&fit=crop&q=80',
    type: 'Jewelry',
    defaultPrice: '၈၅၀,၀၀၀ ကျပ်',
    defaultOldPrice: '၉၈၀,၀၀၀ ကျပ်'
  },
  {
    id: 'demo-leather-bag',
    name: 'Luxury Quilted Handbag',
    mode: 'bags_shoes',
    url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&auto=format&fit=crop&q=80',
    type: 'Bags & Shoes',
    defaultPrice: '၅၂,၀၀၀ ကျပ်',
    defaultOldPrice: '၆၈,၀၀၀ ကျပ်'
  },
  {
    id: 'demo-headphones',
    name: 'Pro Wireless ANC Headphones',
    mode: 'gadgets',
    url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
    type: 'Gadgets',
    defaultPrice: '၁၂၅,၀၀၀ ကျပ်',
    defaultOldPrice: '၁၅၀,၀၀၀ ကျပ်'
  },
  {
    id: 'demo-sports-car',
    name: 'Red Porsche 911 GT',
    mode: 'vehicle',
    url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=600&auto=format&fit=crop&q=80',
    type: 'Automotive',
    defaultPrice: 'CB တွင် စုံစမ်းရန်',
    defaultOldPrice: ''
  },
  {
    id: 'demo-iced-coffee',
    name: 'Artisanal Iced Matcha Latte',
    mode: 'food',
    url: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=600&auto=format&fit=crop&q=80',
    type: 'Food & Cafe',
    defaultPrice: '၇,၅၀၀ ကျပ်',
    defaultOldPrice: '၉,၅၀၀ ကျပ်'
  }
];

// -------------------------------------------------------------
// Backdrops & Podium Options across all 8 Categories
// -------------------------------------------------------------
export interface BackdropItem {
  id: string;
  nameEn: string;
  nameMm: string;
  category: ShopCategory;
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
    tag: 'Luxury #1',
    previewUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&auto=format&fit=crop&q=80',
    promptCue: 'placed gracefully on pristine geometric Carrara white marble slab podium, soft directional daylight, delicate organic botanical leaf shadows in background, ultra-clean high-end luxury cosmetics commercial'
  },
  {
    id: 'water-splash',
    nameEn: 'Crystal Water Splash & Ripples',
    nameMm: 'ကြည်လင်သော ရေလှိုင်းအသွင်',
    category: 'product',
    tag: 'Fresh / Hydrating',
    previewUrl: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=600&auto=format&fit=crop&q=80',
    promptCue: 'emerging out of crystal-clear turquoise shallow water with dynamic high-speed water splash droplets frozen in mid-air, caustic sunlight reflections, refreshing hydrating skincare advertisement'
  },
  {
    id: 'pure-white-studio',
    nameEn: 'Amazon / Shopee Pure White',
    nameMm: 'အဖြူရောင်သန့် စတူဒီယို',
    category: 'product',
    tag: 'Catalog Standard',
    previewUrl: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=600&auto=format&fit=crop&q=80',
    promptCue: 'pure seamless 100% white infinity cyclorama background, balanced softbox studio lighting, crisp contact shadow underneath, professional Amazon and Shopee catalog standard'
  },
  {
    id: 'natural-teakwood',
    nameEn: 'Burmese Teakwood & Sunlight',
    nameMm: 'သဘာဝကျွန်းသစ်သားနှင့် နေရောင်ခြည်',
    category: 'product',
    tag: 'Organic',
    previewUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&auto=format&fit=crop&q=80',
    promptCue: 'resting on textured raw Burmese golden teakwood table, warm golden hour sunbeams casting long soft shadows, blurred green tropical monstera foliage background'
  },
  {
    id: 'ruby-velvet-gold',
    nameEn: 'Ruby Red Velvet & 24K Gold Filigree',
    nameMm: 'ပတ္တမြားနီရောင် ကတ္တီပါနှင့် ရွှေသားစင်မြင့်',
    category: 'product',
    tag: 'VIP Luxury',
    previewUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=600&auto=format&fit=crop&q=80',
    promptCue: 'resting on sumptuous deep ruby-red royal velvet podium with ornate 24K gold filigree borders, directional studio spotlight, ultra-prestigious luxury commercial'
  },
  {
    id: 'floating-silk-petals',
    nameEn: 'Floating Ivory Silk & Rose Petals',
    nameMm: 'လေထဲလွင့်ဝဲနေသော ပိုးဖဲကြိုးနှင့် ပန်းပွင့်ဖတ်များ',
    category: 'product',
    tag: 'Ethereal / Beauty',
    previewUrl: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=600&auto=format&fit=crop&q=80',
    promptCue: 'surrounded by flowing weightless ivory silk chiffon fabric undulating in air, soft pink and white rose petals drifting gently, dreamy ethereal cosmetics studio'
  },
  {
    id: 'bagan-terracotta',
    nameEn: 'Bagan Ancient Terracotta Temple Altar',
    nameMm: 'ပုဂံရှေးဟောင်း အုတ်စင်မြင့်နှင့် ဖယောင်းတိုင်အလင်း',
    category: 'product',
    tag: 'Myanmar Heritage',
    previewUrl: 'https://images.unsplash.com/photo-1558862107-d49ef2a04d72?w=600&auto=format&fit=crop&q=80',
    promptCue: 'placed on ancient Pagan terracotta brick altar pedestal, soft warm flickering candlelight, golden temple glow in warm bokeh, rich authentic Burmese cultural heritage commercial'
  },
  {
    id: 'desert-sand-dune',
    nameEn: 'Minimalist Golden Sand Dune & Sunbeams',
    nameMm: 'ရွှေရောင်သဲသောင်ပြင်နှင့် နေရောင်ခြည်',
    category: 'product',
    tag: 'Minimal Aesthetic',
    previewUrl: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=600&auto=format&fit=crop&q=80',
    promptCue: 'set atop pristine undulating golden desert sand dunes, sharp low-angle golden hour sunlight casting graphic long shadows, exotic minimalist luxury commercial'
  },
  {
    id: 'neon-cyber-acrylic',
    nameEn: 'Cyberpunk Smoked Acrylic & Cyan Neon',
    nameMm: 'ဆိုက်ဘာပန့် အလင်းတန်းနှင့် မှန်နက်စင်မြင့်',
    category: 'product',
    tag: 'Tech / Modern',
    previewUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&auto=format&fit=crop&q=80',
    promptCue: 'placed on illuminated smoked dark acrylic pedestal, vibrant electric cyan and magenta rim lighting streaks, sleek dark futuristic tech studio'
  },
  {
    id: 'zen-stone-bamboo',
    nameEn: 'Zen Basalt Stones, Bamboo & Water Mist',
    nameMm: 'သဘာဝကျောက်နက်တုံးနှင့် ဝါးရွက်စိမ်း',
    category: 'product',
    tag: 'Organic Spa',
    previewUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&auto=format&fit=crop&q=80',
    promptCue: 'resting on smooth black volcanic basalt river stones, fresh green bamboo shoots and crystal morning dewdrops, serene natural organic spa atmosphere'
  },
  {
    id: 'italian-travertine-arch',
    nameEn: 'Italian Travertine Stone Arches',
    nameMm: 'အီတလီစတိုင် ကျောက်နံရံမုခ်ဦးနှင့် သဘာဝအလင်း',
    category: 'product',
    tag: 'Quiet Luxury',
    previewUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&auto=format&fit=crop&q=80',
    promptCue: 'framed by minimalist Italian travertine stone arches, warm Mediterranean sunlight filtering through, clean architectural quiet luxury campaign'
  },
  {
    id: 'frost-crystal-podium',
    nameEn: 'Frozen Ice Block & Crisp Blue Mist',
    nameMm: 'ရေခဲစင်မြင့်နှင့် အေးမြလန်းဆန်းသော အသွင်',
    category: 'product',
    tag: 'Cooling / Fresh',
    previewUrl: 'https://images.unsplash.com/photo-1517260739337-6799d239ce96?w=600&auto=format&fit=crop&q=80',
    promptCue: 'elevated on a hand-carved crystalline frozen ice block pedestal, cold blue atmospheric mist curling at base, crisp polar freshness commercial'
  },

  // ✋ 2. AI Hand-Held & In-Use Mode
  {
    id: 'hand-manicure-studio',
    nameEn: 'Elegant Female Hand Holding (Studio)',
    nameMm: 'လှပသော မော်ဒယ်လက်ဖြင့် ကိုင်ပြထားပုံ',
    category: 'handheld',
    tag: 'High Trust',
    previewUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&auto=format&fit=crop&q=80',
    promptCue: 'delicately held by a graceful, well-manicured Asian female hand with natural skin texture, clean pastel sunlit bathroom vanity background with soft bokeh, showing realistic scale and ergonomic grip'
  },
  {
    id: 'hand-sunlit-garden',
    nameEn: 'Hand-Held Against Golden Sunlight',
    nameMm: 'နေရောင်ခြည်နှင့် သဘာဝပန်းခြံ နောက်ခံလက်ကိုင်ပုံ',
    category: 'handheld',
    tag: 'Organic Lifestyle',
    previewUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop&q=80',
    promptCue: 'held naturally in a slender model hand raised slightly toward warm golden-hour sunlight, lush blurred green botanical garden background with dreamy sun flare, authentic influencer product review aesthetic'
  },
  {
    id: 'hand-cafe-table',
    nameEn: 'Casual Lifestyle Hand on Marble Table',
    nameMm: 'ကော်ဖီဆိုင် စားပွဲပေါ် လက်ဖြင့်ကိုင်ပြပုံ',
    category: 'handheld',
    tag: 'Influencer Style',
    previewUrl: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600&auto=format&fit=crop&q=80',
    promptCue: 'held casually by a stylish model hand resting near a white marble cafe table, soft natural window daylight, aesthetic lifestyle social media post'
  },

  // 👗 3. Fashion Stages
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
    nameMm: 'နေရောင်ခြည်ရရှိသော ခေတ်မီအခန်းကျယ်',
    category: 'fashion',
    tag: 'Boutique',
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

  // 💍 4. Jewelry, Gold & Gems
  {
    id: 'jewelry-emerald-velvet',
    nameEn: 'Royal Emerald Velvet & Diamond Sparkle',
    nameMm: 'မြစိမ်းရောင် ကတ္တီပါနှင့် စိန်ရွှေရတနာ စင်မြင့်',
    category: 'jewelry',
    tag: 'Mogok Luxury',
    previewUrl: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&auto=format&fit=crop&q=80',
    promptCue: 'resting on opulent deep emerald-green velvet jewelry cushion with subtle gold trim, razor-sharp macro studio lighting creating dazzling prismatic starlight dispersion on gemstones and 24K gold surfaces'
  },
  {
    id: 'jewelry-black-mirror',
    nameEn: 'Obsidian Black Mirror & Gold Rim',
    nameMm: 'အနက်ရောင် မှန်ပြင်နှင့် ရွှေရောင်အလင်းပြန်',
    category: 'jewelry',
    tag: 'Fine Gold',
    previewUrl: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600&auto=format&fit=crop&q=80',
    promptCue: 'placed on reflective black obsidian mirror surface with crisp mirror reflection below, warm golden rim lighting highlighting intricate goldsmith filigree and gemstone clarity, Cartier and Bulgari campaign style'
  },

  // 👜 5. Bags, Shoes & Sneakers
  {
    id: 'bags-luxury-boutique',
    nameEn: 'Parisian Luxury Boutique Shelf',
    nameMm: 'ဇိမ်ခံဖက်ရှင်ဆိုင် မှန်စင်မြင့်',
    category: 'bags_shoes',
    tag: 'Designer Bag',
    previewUrl: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&auto=format&fit=crop&q=80',
    promptCue: 'displayed on illuminated travertine stone pedestal inside an upscale Parisian designer boutique, warm architectural recessed lighting, soft blurred brass racks in background'
  },
  {
    id: 'shoes-levitating-street',
    nameEn: 'Dynamic Floating Sneaker Studio',
    nameMm: 'လေထဲတွင် ကြွတက်နေသော Sneaker စတိုင်',
    category: 'bags_shoes',
    tag: 'Sneaker Hype',
    previewUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80',
    promptCue: 'levitating at a dynamic 35-degree angle in mid-air above a sleek concrete podium, dramatic rim lighting, subtle floating dust motes, Nike and Adidas commercial campaign'
  },

  // 📱 6. Phones, Gadgets & Tech
  {
    id: 'gadgets-cyber-neon',
    nameEn: 'Cyberpunk Neon Acrylic & Dark Glass',
    nameMm: 'ဆိုက်ဘာပန့် နီယွန်နှင့် အနက်ရောင်မှန်စင်',
    category: 'gadgets',
    tag: 'Tech / Gaming',
    previewUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&auto=format&fit=crop&q=80',
    promptCue: 'elevated on dark translucent smoked glass podium, vibrant electric cyan and magenta rim light, dark moody tech studio atmosphere, high-end electronics showcase'
  },
  {
    id: 'gadgets-minimal-desk',
    nameEn: 'Apple-Style Minimalist Aluminum Desk',
    nameMm: 'Apple စတိုင် ခေတ်မီ စားပွဲခင်း',
    category: 'gadgets',
    tag: 'Clean Tech',
    previewUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
    promptCue: 'resting on matte anodized silver-gray architectural desk surface, ultra-soft overhead gradient key light, Apple keynote product photography aesthetic'
  },

  // 🚗 7. Car Showrooms
  {
    id: 'glass-showroom',
    nameEn: 'Ultra-Modern Glass Showroom',
    nameMm: 'ခေတ်မီ မှန်ခန်း ပြခန်း',
    category: 'vehicle',
    tag: 'Dealership',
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

  // 🍔 8. Food & Gourmet Beverage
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

const FASHION_MODELS = [
  { id: 'myanmar-female', name: '🇲🇲 Myanmar Female Model', cue: 'stunning elegant young Myanmar Burmese fashion model with graceful posture, silky black hair' },
  { id: 'k-fashion-female', name: '🇰🇷 K-Fashion Asian Model', cue: 'chic South Korean fashion model with natural glass skin makeup and effortless high-fashion pose' },
  { id: 'western-female', name: '🌍 Western Editorial Model', cue: 'tall European runway fashion model with striking facial features and dynamic editorial poise' },
  { id: 'asian-male', name: '👔 Asian Male Model', cue: 'handsome confident Asian male model with athletic build and tailored modern haircut' }
];

const BRAND_COLOR_THEMES = [
  { id: 'auto', label: 'Auto Match', color: 'from-zinc-400 to-zinc-600', cue: '' },
  { id: 'rose-gold', label: 'Rose Gold', color: 'from-rose-300 to-amber-300', cue: 'warm rose-gold and champagne blush color palette accents' },
  { id: 'emerald-gold', label: 'Emerald & Gold', color: 'from-emerald-500 to-amber-400', cue: 'opulent royal emerald green and 24K gold luxury color palette' },
  { id: 'pastel-pink', label: 'Soft Pastel Pink', color: 'from-pink-300 to-rose-200', cue: 'soft dreamy pastel pink and cream cosmetic color palette' },
  { id: 'matte-black', label: 'Black & Gold', color: 'from-zinc-900 to-amber-500', cue: 'sleek matte obsidian black and warm metallic gold contrast palette' },
  { id: 'botanical-green', label: 'Organic Green', color: 'from-lime-500 to-emerald-600', cue: 'fresh natural sage green and botanical earth tone palette' },
  { id: 'ocean-aqua', label: 'Ocean Aqua', color: 'from-cyan-400 to-blue-500', cue: 'crystal turquoise aqua and refreshing ocean blue color palette' }
];

const SURROUNDING_PROPS = [
  { id: 'flowers', label: '🌸 နှင်းဆီ/သစ်ခွပန်း', cue: 'surrounded by fresh blooming white orchids and soft rose petals' },
  { id: 'water-drops', label: '💧 ရေစက်/ရေမှုန်', cue: 'adorned with glistening micro water droplets and refreshing mist' },
  { id: 'ice-cubes', label: '🧊 ရေခဲတုံးအကြည်', cue: 'accompanied by crystal-clear melting ice cubes and frost' },
  { id: 'gold-silk', label: '🧣 ရွှေပိုးဖဲကြိုး', cue: 'draped with flowing shimmering golden silk satin fabric folds' },
  { id: 'leaves', label: '🌿 သစ်ရွက်စိမ်း', cue: 'framed by tropical green palm and monstera leaves' },
  { id: 'citrus', label: '🍋 သံပရာ/လိမ္မော်သီး', cue: 'garnished with fresh sliced citrus lemon and orange wedges' },
  { id: 'fairy-lights', label: '✨ မီးပွင့်လေးများ', cue: 'warm golden bokeh fairy lights twinkling softly in the background' },
  { id: 'stones', label: '🪨 သဘာဝကျောက်တုံး', cue: 'balanced with smooth zen basalt river stones' }
];

const PROMO_BADGES = [
  { id: 'none', label: 'No Badge', bg: '#27272a', text: '' },
  { id: 'hot-sale', label: '🔥 HOT SALE', bg: '#e11d48', text: '🔥 HOT SALE' },
  { id: 'flash-sale', label: '⚡ FLASH SALE', bg: '#f59e0b', text: '⚡ FLASH SALE' },
  { id: 'discount-50', label: '🎉 50% OFF', bg: '#d97706', text: '🎉 50% OFF' },
  { id: 'best-seller', label: '⭐ BEST SELLER', bg: '#4f46e5', text: '⭐ BEST SELLER' },
  { id: 'new-arrival', label: '✨ အသစ်ရောက်ရှိ', bg: '#0d9488', text: '✨ အသစ်ရောက်ရှိ' },
  { id: 'instock', label: '✅ INSTOCK အသင့်ရှိ', bg: '#059669', text: '✅ INSTOCK အသင့်ရှိ' },
  { id: 'free-deli', label: '🚚 ပို့ခအခမဲ့', bg: '#2563eb', text: '🚚 ပို့ခအခမဲ့' },
  { id: 'vip-exclusive', label: '👑 VIP EXCLUSIVE', bg: '#9333ea', text: '👑 VIP EXCLUSIVE' },
  { id: 'original-100', label: '💯 100% ORIGINAL', bg: '#10b981', text: '💯 100% ORIGINAL' },
  { id: 'bogo', label: '🎁 ၁ ဝယ် ၁ လက်ဆောင်', bg: '#7c3aed', text: '🎁 ၁ ဝယ် ၁ လက်ဆောင်' }
];

// Pipeline Progress Steps for Skeleton & Loading UI
const PIPELINE_STEPS = [
  { id: 1, titleEn: 'Removing Background & Locking Label', titleMm: 'မူရင်းတံဆိပ်နှင့် ပုံစံ ၁၀၀% ထိန်းသိမ်းနေသည်' },
  { id: 2, titleEn: 'Synthesizing Studio Stage (Fal.ai Flux.1 Dev)', titleMm: 'စတူဒီယို အလင်းအမှောင်နှင့် စင်မြင့် ပေါင်းစပ်နေသည်' },
  { id: 3, titleEn: 'Generating Burmese Ad Copy & TikTok Script (OpenRouter)', titleMm: 'မြန်မာ အရောင်းစာသားနှင့် TikTok Script ရေးသားနေသည်' },
  { id: 4, titleEn: 'Injecting Myanmar Unicode Overlay & Boosting Blueprint', titleMm: 'ဈေးနှုန်းကပ်ခြင်းနှင့် Boosting လမ်းညွှန်ချက် အပြီးသတ်နေသည်' }
];

// -------------------------------------------------------------
// Production Error Boundary Component
// -------------------------------------------------------------
interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class ProductStudioErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  declare props: Readonly<{ children: React.ReactNode }>;
  declare setState: React.Component<{ children: React.ReactNode }, ErrorBoundaryState>['setState'];
  state: ErrorBoundaryState = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error?.message || 'Unexpected rendering error in Product Studio' };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('[ProductStudioErrorBoundary]', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#07080c] text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#0f1118] border border-rose-500/40 rounded-2xl p-6 text-center space-y-4 shadow-2xl">
            <AlertCircle className="w-10 h-10 text-rose-400 mx-auto" />
            <h2 className="text-lg font-bold">Studio Workspace Encountered an Issue</h2>
            <p className="text-xs text-zinc-400">{this.state.errorMessage}</p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, errorMessage: '' })}
              className="px-4 py-2 rounded-xl bg-teal-500 text-slate-950 font-bold text-xs cursor-pointer"
            >
              Reset Studio Workspace
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

interface OnlineShopProductStudioProps {
  onBackToPortal: () => void;
  onOpenProfile?: () => void;
  onNavigateToSection?: (section: MainSectionType) => void;
  onNavigateToPhotoStudio?: (prompt: string, refPhoto?: string) => void;
}

const OnlineShopProductStudioInner: React.FC<OnlineShopProductStudioProps> = ({
  onBackToPortal,
  onOpenProfile,
  onNavigateToSection,
  onNavigateToPhotoStudio
}) => {
  // Left Control Deck 4-Step Tabs
  const [deckStep, setDeckStep] = useState<'asset' | 'intention' | 'stage' | 'poster'>('asset');

  // Niche Category & Custom Input
  const [activeTab, setActiveTab] = useState<ShopCategory>('product');
  const [customCategoryInput, setCustomCategoryInput] = useState<string>('');

  // Product asset state (Demo section removed per user request)
  const [productPhoto, setProductPhoto] = useState<string | null>(null);
  const [productPhotoName, setProductPhotoName] = useState<string>('');
  const [selectedBackdrop, setSelectedBackdrop] = useState<BackdropItem>(BACKDROP_OPTIONS[0]);
  const [selectedModel, setSelectedModel] = useState(FASHION_MODELS[0]);

  // Dedicated Studio View: Only transition to 'results' after clicking Generate
  const [activeStudioView, setActiveStudioView] = useState<'editor' | 'results'>('editor');

  // Step 2: User's Campaign Goal, Target Audience, Budget & Custom Intention
  const [campaignGoal, setCampaignGoal] = useState<CampaignGoalId>('messenger_sales');
  const [targetAudience, setTargetAudience] = useState<TargetAudienceId>('women_18_35');
  const [budgetTier, setBudgetTier] = useState<BudgetTierId>('growth_15');
  const [customIntention, setCustomIntention] = useState<string>(
    'အသားအရေ ကြည်လင်ဝင်းပစေပြီး ၇ ရက်အတွင်း သိသာစေသည်။ အထူးပရိုမိုးရှင်းဈေးဖြင့် CB မှ တိုက်ရိုက်အော်ဒါတက်စေချင်သည်။'
  );
  const [selectedSellingPoints, setSelectedSellingPoints] = useState<string[]>([
    '✅ 100% Original ပစ္စည်းအစစ်အာမခံ',
    '🚚 အိမ်အရောက်ငွေချေ (COD) ရသည်'
  ]);

  // Step 3: Brand Color & Props state
  const [selectedColorTheme, setSelectedColorTheme] = useState<string>('auto');
  const [selectedProps, setSelectedProps] = useState<string[]>(['flowers']);

  // Studio parameters
  const [aspectRatio, setAspectRatio] = useState<'1:1' | '4:5' | '9:16' | '16:9'>('4:5');
  const [lightingStyle] = useState<'softbox' | 'dramatic' | 'sunlight' | 'neon'>('softbox');
  const [shootPackMode, setShootPackMode] = useState<'single' | 'album4'>('single');

  // Step 4: Interactive Myanmar Unicode Composition Canvas & Custom Font
  const [enableAdOverlay, setEnableAdOverlay] = useState<boolean>(true);
  const [showAdvancedOverlaySettings, setShowAdvancedOverlaySettings] = useState<boolean>(false);
  const [mobileView, setMobileView] = useState<'controls' | 'preview'>('controls');
  const [outputTab, setOutputTab] = useState<'poster' | 'content' | 'strategy'>('poster');
  const [posterHeadline, setPosterHeadline] = useState<string>('Chanel Coco Floral Serum');
  const [posterPrice, setPosterPrice] = useState<string>('၄၅,၀၀၀ ကျပ်');
  const [posterOldPrice, setPosterOldPrice] = useState<string>('၅၈,၀၀၀ ကျပ်');
  const [posterBadgeId, setPosterBadgeId] = useState<string>('hot-sale');
  const [posterShopFooter, setPosterShopFooter] = useState<string>('Show Beauty Myanmar • 09-799888777 (COD ရသည်)');

  // Expanded Stage 4 Customizations: Custom Font, Glow, Watermark & Currency
  const [customFontFamily, setCustomFontFamily] = useState<string>('');
  const [textGlowStyle, setTextGlowStyle] = useState<'soft' | 'glow' | 'outline' | 'flat'>('soft');
  const [currencySymbol, setCurrencySymbol] = useState<string>('ကျပ်');
  const [showWatermark, setShowWatermark] = useState<boolean>(true);
  const [watermarkText, setWatermarkText] = useState<string>('✅ 100% Original Brand Guarantee • COD ရသည်');

  // Interactive Overlay Customization State
  const [overlayLayout, setOverlayLayout] = useState<OverlayLayoutType>('bottom-bar');
  const [myanmarFontId, setMyanmarFontId] = useState<MyanmarFontId>('myanmar-modern');
  const [overlayAccentColor, setOverlayAccentColor] = useState<string>('#2dd4bf');
  const [badgePosition, setBadgePosition] = useState<BadgePositionType>('top-right');
  const [textScale, setTextScale] = useState<number>(100);
  const [scrimOpacity, setScrimOpacity] = useState<number>(85);

  // Copywriter & Boosting Strategy Suite Tabs
  const [copyStyleTab, setCopyStyleTab] = useState<'promo' | 'story' | 'tiktok' | 'autoreply'>('promo');
  const [aiCampaignData, setAiCampaignData] = useState<{
    promoPost?: string;
    storyPost?: string;
    tiktokScript?: string;
    autoReply?: string;
    provider?: string;
  } | null>(null);
  const [copiedCaption, setCopiedCaption] = useState<boolean>(false);
  const [copiedStrategy, setCopiedStrategy] = useState<boolean>(false);

  // User Credits
  const [userCredits, setUserCredits] = useState<number>(2500);

  // Generation status & multi-step pipeline state
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [activePipelineStep, setActivePipelineStep] = useState<number>(1);
  const [generationStep, setGenerationStep] = useState<string>('Ready');
  const [generationProgress, setGenerationProgress] = useState<number>(0);
  const [generatedImages, setGeneratedImages] = useState<{ url: string; label: string; provider?: string }[]>([]);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  // Split comparison slider
  const [sliderPosition, setSliderPosition] = useState<number>(50);
  const [isDraggingSlider, setIsDraggingSlider] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'split' | 'result' | 'original'>('result');
  const sliderContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const generatedImage = generatedImages[activeImageIndex]?.url || null;
  const activeBadge = PROMO_BADGES.find(b => b.id === posterBadgeId) || PROMO_BADGES[0];
  const currentGoalObj = CAMPAIGN_GOALS.find(g => g.id === campaignGoal) || CAMPAIGN_GOALS[0];
  const currentAudienceObj = TARGET_AUDIENCES.find(a => a.id === targetAudience) || TARGET_AUDIENCES[0];
  const currentBudgetObj = BUDGET_TIERS.find(b => b.id === budgetTier) || BUDGET_TIERS[1];
  const currentFontObj = MYANMAR_FONT_STACKS.find(f => f.id === myanmarFontId) || MYANMAR_FONT_STACKS[0];
  const effectiveFontCss =
    myanmarFontId === 'custom' && customFontFamily.trim()
      ? `"${customFontFamily.trim()}", "Noto Sans Myanmar", "Padauk", sans-serif`
      : currentFontObj.cssFont;

  // API Key Management & Diagnostics Modal
  interface ApiProviderMeta {
    provider: string;
    label: string;
    isConfigured: boolean;
    last4: string;
    status: string;
    updated_at: string;
  }
  const [isApiKeysModalOpen, setIsApiKeysModalOpen] = useState<boolean>(false);
  const [apiProviders, setApiProviders] = useState<ApiProviderMeta[]>([]);
  const [loadingApiKeys, setLoadingApiKeys] = useState<boolean>(false);
  const [testingApiKey, setTestingApiKey] = useState<string | null>(null);
  const [apiTestResults, setApiTestResults] = useState<Record<string, { ok: boolean; message: string }>>({});
  const [editingProvider, setEditingProvider] = useState<string | null>(null);
  const [newApiKeyInput, setNewApiKeyInput] = useState<string>('');
  const [showKeyInput, setShowKeyInput] = useState<boolean>(false);
  const [savingKey, setSavingKey] = useState<boolean>(false);
  const [keyNotice, setKeyNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadApiProviders = async () => {
    setLoadingApiKeys(true);
    try {
      const res = await fetch('/api/admin/keys');
      if (res.ok) {
        const data = await res.json();
        if (data?.providers) {
          setApiProviders(data.providers);
        }
      }
    } catch (err) {
      console.warn('Failed to fetch API providers status', err);
    } finally {
      setLoadingApiKeys(false);
    }
  };

  const handleTestApiKey = async (provider: string) => {
    setTestingApiKey(provider);
    try {
      const res = await fetch('/api/admin/keys/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider })
      });
      const data = await res.json();
      setApiTestResults(prev => ({
        ...prev,
        [provider]: { ok: !!data.ok, message: data.message || (data.ok ? 'Operational' : 'Test failed') }
      }));
    } catch (err: any) {
      setApiTestResults(prev => ({
        ...prev,
        [provider]: { ok: false, message: err?.message || 'Network check failed' }
      }));
    } finally {
      setTestingApiKey(null);
    }
  };

  const handleSaveApiKey = async (provider: string) => {
    if (!newApiKeyInput.trim()) return;
    setSavingKey(true);
    setKeyNotice(null);
    try {
      const res = await fetch('/api/admin/keys/rotate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, secretKey: newApiKeyInput.trim() })
      });
      const data = await res.json();
      if (data.success) {
        setKeyNotice({ type: 'success', text: `API Key for ${provider} has been updated!` });
        setNewApiKeyInput('');
        setEditingProvider(null);
        await loadApiProviders();
        // Immediately test the newly rotated key
        handleTestApiKey(provider);
      } else {
        setKeyNotice({ type: 'error', text: data.error || 'Failed to update key' });
      }
    } catch (err: any) {
      setKeyNotice({ type: 'error', text: err?.message || 'Network error updating key' });
    } finally {
      setSavingKey(false);
    }
  };

  // Sync user credits and load API provider status
  useEffect(() => {
    loadApiProviders();
    const session = SupabaseService.getSession();
    if (session?.user?.id) {
      SupabaseService.getUserProfile(session.user.id).then(res => {
        if (res?.credits !== undefined) setUserCredits(res.credits);
      });
    }
  }, []);

  // Filter backdrops based on mode
  const currentBackdrops =
    activeTab === 'custom'
      ? BACKDROP_OPTIONS
      : BACKDROP_OPTIONS.filter(b => b.category === activeTab);

  useEffect(() => {
    const matched = BACKDROP_OPTIONS.find(b => b.category === activeTab);
    if (matched) setSelectedBackdrop(matched);
  }, [activeTab]);

  const toggleProp = (propId: string) => {
    setSelectedProps(prev =>
      prev.includes(propId) ? prev.filter(id => id !== propId) : [...prev, propId]
    );
  };

  const toggleSellingPoint = (chip: string) => {
    setSelectedSellingPoints(prev =>
      prev.includes(chip) ? prev.filter(c => c !== chip) : [...prev, chip]
    );
  };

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
        const cleanName = file.name.replace(/\.[^/.]+$/, '');
        setProductPhoto(result);
        setProductPhotoName(cleanName);
        setPosterHeadline(cleanName);
        setGeneratedImages([]);
        setErrorNotice(null);
        setSuccessNotice('ပစ္စည်းပုံ တင်ပြီးပါပြီ! Step 2 (Goal & Boost) တွင် ရည်ရွယ်ချက်ရွေးချယ်ပြီး တစ်ခါတည်း Generate လုပ်နိုင်ပါပြီ။');
      }
    };
    reader.readAsDataURL(file);
  };

  // Build prompt combining Product + Stage + User's Campaign Goal + Target Audience + Custom Intention
  const buildCommercialPrompt = (angleOverride?: string) => {
    const lightingCue =
      lightingStyle === 'dramatic' ? 'dramatic high-contrast rim lighting with moody shadows' :
      lightingStyle === 'sunlight' ? 'warm natural sunbeams and organic soft leaf shadows' :
      lightingStyle === 'neon' ? 'electric cyber neon rim reflections on glossy surfaces' :
      'diffused commercial softbox studio lighting, perfectly balanced key and fill';

    const colorThemeObj = BRAND_COLOR_THEMES.find(c => c.id === selectedColorTheme);
    const colorCue = colorThemeObj?.cue ? `Brand Color Palette: ${colorThemeObj.cue}.` : '';

    const activePropCues = SURROUNDING_PROPS
      .filter(p => selectedProps.includes(p.id))
      .map(p => p.cue)
      .join(', ');
    const propsSentence = activePropCues ? `Decorative Props: ${activePropCues}.` : '';

    const goalDirective = `CAMPAIGN VISUAL OBJECTIVE (${currentGoalObj.labelEn}): ${currentGoalObj.visualPromptCue}.`;
    const audienceDirective = `TARGET AUDIENCE AESTHETIC: ${currentAudienceObj.visualToneCue}.`;
    const userIntentionContext = customIntention.trim()
      ? `Seller Marketing Intention & Mood: ${customIntention.trim()}.`
      : '';

    const angleText = angleOverride || 'eye-level hero product perspective';

    let assignedRole: 'product' | 'garment' | 'vehicle' = 'product';
    if (activeTab === 'fashion') assignedRole = 'garment';
    else if (activeTab === 'vehicle') assignedRole = 'vehicle';

    let prompt = '';
    if (activeTab === 'fashion') {
      prompt = `[MASTER COMMERCIAL FASHION LOOKBOOK]:
Showcase the clothing, dress, shirt, or outfit from Image #1 naturally fitted on a professional fashion model.
1. 100% WARDROBE FIDELITY: Preserve exact garment design, pattern, weave, embroidery, and colors from Image #1.
2. MODEL & STAGE: ${selectedModel.cue}, ${selectedBackdrop.promptCue}.
3. ${goalDirective} ${audienceDirective}
4. CAMERA & LIGHTING: ${angleText}, ${lightingCue}. ${colorCue} ${propsSentence} ${userIntentionContext}
5. Aspect Ratio: STRICT ${aspectRatio}, 8K resolution.`;
    } else if (activeTab === 'vehicle') {
      prompt = `[MASTER AUTOMOTIVE COMMERCIAL ADVERTISEMENT]:
Showcase the exact vehicle from Image #1 as the central hero subject.
1. 100% VEHICLE IDENTITY LOCK: Preserve exact bodywork, headlights, rims, and paint color from Image #1. No random pedestrians.
2. SHOWROOM STAGE: ${selectedBackdrop.promptCue}.
3. ${goalDirective} ${audienceDirective}
4. CAMERA & LIGHTING: ${angleText}, ${lightingCue}. ${colorCue} ${userIntentionContext}
5. Aspect Ratio: STRICT ${aspectRatio}, 8K magazine resolution.`;
    } else if (activeTab === 'handheld') {
      prompt = `[MASTER HAND-HELD IN-USE PRODUCT ADVERTISEMENT]:
Showcase the exact product from Image #1 held naturally by an aesthetic model hand.
1. 100% PRODUCT FIDELITY LOCK: Preserve exact bottle/product shape, brand label typography, logo, and colors from Image #1 without distortion.
2. HAND & LIFESTYLE SETTING: ${selectedBackdrop.promptCue}. Natural realistic finger placement holding the product without covering the brand label.
3. ${goalDirective} ${audienceDirective}
4. CAMERA & LIGHTING: ${angleText}, ${lightingCue}. ${colorCue} ${propsSentence} ${userIntentionContext}
5. Aspect Ratio: STRICT ${aspectRatio}, 8K commercial resolution.`;
    } else {
      prompt = `[MASTER E-COMMERCE PRODUCT ADVERTISEMENT (${activeTab.toUpperCase()})]:
Showcase the exact physical item from Image #1 as the central hero subject.
1. 100% PRODUCT FIDELITY & GEOMETRY LOCK: Preserve 100% of the physical design, exact shape proportions, brand typography, labels, gemstones, leather stitching, or textures shown in Image #1. Do NOT add random human faces.
2. COMMERCIAL STAGE: ${selectedBackdrop.promptCue}.
3. ${goalDirective} ${audienceDirective}
4. CAMERA & LIGHTING: ${angleText}, ${lightingCue}. ${colorCue} ${propsSentence} ${userIntentionContext} Photorealistic ground contact shadows and surface reflections.
5. Aspect Ratio: STRICT ${aspectRatio}, 8K commercial quality.`;
    }

    if (posterHeadline.trim()) {
      prompt += ` Product Name Context: "${posterHeadline.trim()}".`;
    }

    return { prompt, assignedRole };
  };

  // Simultaneous Pipeline: Route A (/api/generate-ad) + Route B (/api/generate-copy)
  const handleGenerateShoot = async () => {
    if (!productPhoto) {
      setErrorNotice('ကျေးဇူးပြု၍ ကုန်ပစ္စည်းပုံ အရင်တင်ပေးပါ (သို့မဟုတ် Demo ပုံ ရွေးပါ)!');
      return;
    }
    if (isGenerating) return;

    const creditCost = shootPackMode === 'album4' ? 24 : 8;
    setErrorNotice(null);
    setSuccessNotice(null);
    setIsGenerating(true);
    setActiveStudioView('results');
    setMobileView('preview');
    setOutputTab('poster');
    setActivePipelineStep(1);
    setGenerationProgress(18);
    setGenerationStep('Removing Background & Locking Product Label...');

    try {
      const session = SupabaseService.getSession();
      if (session && SupabaseService.isConfigured()) {
        const deductRes = await SupabaseService.deductCredits(
          creditCost,
          'photo_generation',
          `Online Shop Campaign (${currentGoalObj.labelEn})`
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

      // Launch Route B (/api/generate-copy via OpenRouter) in parallel
      const copyPromise = fetch('/api/generate-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_name: posterHeadline || productPhotoName,
          category: customCategoryInput.trim() || activeTab,
          price: posterPrice,
          old_price: posterOldPrice,
          promo_badge: activeBadge.text,
          shop_info: posterShopFooter,
          campaign_goal: currentGoalObj.labelMm,
          target_audience: currentAudienceObj.labelMm,
          budget_tier: currentBudgetObj.label,
          custom_intention: customIntention,
          selling_points: selectedSellingPoints
        })
      })
        .then(r => r.json())
        .catch(() => null);

      setActivePipelineStep(2);
      setGenerationProgress(45);
      setGenerationStep('Synthesizing Studio Lighting via Fal.ai Flux.1 Dev...');

      if (shootPackMode === 'single') {
        const { prompt, assignedRole } = buildCommercialPrompt('eye-level hero centerpiece shot');

        // Try Route A (/api/generate-ad) and /api/photo-studio/generate-image
        const adPromise = fetch('/api/photo-studio/generate-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt,
            model: 'nano-banana-2',
            aspectRatio,
            resolution: '2k',
            count: 1,
            referenceImage: productPhoto,
            referenceImages: [productPhoto],
            referenceImagesWithRoles: [
              { url: productPhoto, name: productPhotoName || 'Product Asset', role: assignedRole }
            ]
          })
        }).then(r => r.json());

        setActivePipelineStep(3);
        setGenerationProgress(75);
        setGenerationStep('Generating Burmese Ad Copy & TikTok Script via OpenRouter...');

        const [imgData, copyData] = await Promise.all([adPromise, copyPromise]);

        if (copyData?.success) {
          setAiCampaignData({
            promoPost: copyData.promoPost,
            storyPost: copyData.storyPost,
            tiktokScript: copyData.tiktokScript,
            autoReply: copyData.autoReply,
            provider: copyData.provider
          });
        }

        let finalImgUrl = imgData?.images?.[0] || imgData?.imageUrl;
        if (!finalImgUrl) {
          // Fallback to /api/generate-ad directly
          const falRes = await fetch('/api/generate-ad', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              image_url: productPhoto,
              product_name: posterHeadline || productPhotoName,
              category: customCategoryInput.trim() || activeTab,
              stage_id: selectedBackdrop.id,
              stage_prompt: selectedBackdrop.promptCue,
              campaign_goal: currentGoalObj.visualPromptCue,
              target_audience: currentAudienceObj.visualToneCue,
              aspect_ratio: aspectRatio
            })
          }).then(r => r.json());
          finalImgUrl = falRes?.image_url || falRes?.images?.[0];
        }

        if (!finalImgUrl) {
          throw new Error(imgData?.error || 'Generation failed. Please try again.');
        }

        setActivePipelineStep(4);
        setGenerationProgress(100);
        setGenerationStep('Injecting Myanmar Unicode Overlay...');
        setGeneratedImages([{ url: finalImgUrl, label: 'Hero Campaign Shot', provider: imgData?.provider }]);
        setActiveImageIndex(0);
        setViewMode('result');
        setSuccessNotice(
          `🎉 (${currentGoalObj.labelMm}) ရည်ရွယ်ချက်ဖြင့် ကြော်ငြာပုံ + မြန်မာ Content (၄) မျိုး + Boosting Strategy တစ်ပြိုင်နက် ထွက်ရှိလာပါပြီ!`
        );
      } else {
        // 4-Shot Facebook Album Pack
        const albumAngles = [
          { label: '1. Hero Front Shot', angle: 'eye-level front centerpiece hero composition' },
          { label: '2. 45° Editorial Angle', angle: 'dynamic 45-degree three-quarter commercial angle' },
          { label: '3. Close-Up Macro Detail', angle: 'intimate macro close-up highlighting fine texture and label quality' },
          { label: '4. Lifestyle Context Shot', angle: 'elevated lifestyle perspective with ambient depth of field' }
        ];

        const results: { url: string; label: string }[] = [];
        for (let i = 0; i < albumAngles.length; i++) {
          const item = albumAngles[i];
          setActivePipelineStep(i < 2 ? 2 : 3);
          setGenerationProgress(25 + i * 18);
          setGenerationStep(`Album ပုံ ${i + 1}/4 (${item.label}) နှင့် Content ထုတ်လုပ်နေသည်...`);
          const { prompt, assignedRole } = buildCommercialPrompt(item.angle);

          const res = await fetch('/api/photo-studio/generate-image', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              prompt,
              model: 'nano-banana-2',
              aspectRatio,
              resolution: '2k',
              count: 1,
              referenceImage: productPhoto,
              referenceImages: [productPhoto],
              referenceImagesWithRoles: [
                { url: productPhoto, name: productPhotoName || 'Product Asset', role: assignedRole }
              ]
            })
          });

          const data = await res.json();
          if (res.ok && data.success && data.images?.[0]) {
            results.push({ url: data.images[0], label: item.label });
            setGeneratedImages([...results]);
            setActiveImageIndex(results.length - 1);
          }
        }

        const copyData = await copyPromise;
        if (copyData?.success) {
          setAiCampaignData({
            promoPost: copyData.promoPost,
            storyPost: copyData.storyPost,
            tiktokScript: copyData.tiktokScript,
            autoReply: copyData.autoReply,
            provider: copyData.provider
          });
        }

        if (results.length === 0) {
          throw new Error('Could not generate album pack. Please try again.');
        }
        setActivePipelineStep(4);
        setActiveImageIndex(0);
        setViewMode('result');
        setSuccessNotice(
          `🎉 4-Shot Facebook Album (${results.length} ပုံ) + မြန်မာ Content + Boosting Strategy အပြည့်အစုံ ထွက်ရှိလာပါပြီ!`
        );
      }

      setGenerationProgress(100);
      setSliderPosition(50);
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

  // High-Res HTML5 Canvas Export with Native Myanmar Unicode Support & Custom Layout
  const handleDownload = async (withPosterOverlay: boolean) => {
    if (!generatedImage) return;

    if (!withPosterOverlay) {
      const a = document.createElement('a');
      a.href = generatedImage;
      a.download = `show-ai-clean-${activeTab}-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }

    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Image load error'));
        img.src = generatedImage;
      });

      const canvas = document.createElement('canvas');
      const w = img.naturalWidth || 1080;
      const h = img.naturalHeight || 1350;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // 1. Draw base generated product image
      ctx.drawImage(img, 0, 0, w, h);

      const scaleMult = textScale / 100;
      const fontStack = effectiveFontCss;
      const alpha = Math.max(0.2, Math.min(0.98, scrimOpacity / 100));

      // Brand Watermark Pill if enabled
      if (showWatermark && watermarkText.trim()) {
        ctx.save();
        ctx.fillStyle = 'rgba(7,9,15,0.75)';
        const wmFont = `600 ${Math.round(w * 0.024 * scaleMult)}px ${fontStack}`;
        ctx.font = wmFont;
        const textMetrics = ctx.measureText(watermarkText.trim());
        const pillW = textMetrics.width + Math.round(w * 0.04);
        const pillH = Math.round(h * 0.038 * scaleMult);
        const pillX = Math.round(w * 0.045);
        const pillY = Math.round(w * 0.045);
        ctx.beginPath();
        ctx.roundRect(pillX, pillY, pillW, pillH, pillH / 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.25)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#f4f4f5';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(watermarkText.trim(), pillX + Math.round(w * 0.02), pillY + pillH / 2);
        ctx.restore();
      }

      // Apply Text Glow / Shadow setting
      if (textGlowStyle === 'glow') {
        ctx.shadowColor = overlayAccentColor;
        ctx.shadowBlur = Math.round(w * 0.025);
      } else if (textGlowStyle === 'soft') {
        ctx.shadowColor = 'rgba(0,0,0,0.85)';
        ctx.shadowBlur = Math.round(w * 0.015);
      } else if (textGlowStyle === 'outline') {
        ctx.shadowColor = 'rgba(0,0,0,0.95)';
        ctx.shadowBlur = Math.round(w * 0.008);
      }

      // 2. Luxury Frame Border if selected
      if (overlayLayout === 'luxury-frame') {
        const inset = Math.round(w * 0.035);
        ctx.save();
        ctx.strokeStyle = overlayAccentColor;
        ctx.lineWidth = Math.max(3, Math.round(w * 0.004));
        ctx.strokeRect(inset, inset, w - inset * 2, h - inset * 2);
        ctx.restore();
      }

      // 3. Draw Promo Badge Pill at user-selected corner
      if (activeBadge && activeBadge.id !== 'none' && activeBadge.text) {
        const badgeW = Math.round(w * 0.36 * scaleMult);
        const badgeH = Math.round(h * 0.056 * scaleMult);
        const margin = Math.round(w * 0.045);
        const badgeX = badgePosition === 'top-left' ? margin : w - badgeW - margin;
        const badgeY =
          badgePosition === 'bottom-right'
            ? h - badgeH - Math.round(h * 0.28)
            : margin;

        ctx.save();
        ctx.fillStyle = activeBadge.bg;
        ctx.beginPath();
        ctx.roundRect(badgeX, badgeY, badgeW, badgeH, badgeH / 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = `bold ${Math.round(w * 0.031 * scaleMult)}px ${fontStack}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(activeBadge.text, badgeX + badgeW / 2, badgeY + badgeH / 2);
        ctx.restore();
      }

      // 4. Draw Typography Scrim & Myanmar Unicode Text
      const scrimH = Math.round(h * 0.28);
      const grad = ctx.createLinearGradient(0, h - scrimH, 0, h);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.4, `rgba(7,9,15,${(alpha * 0.78).toFixed(2)})`);
      grad.addColorStop(1, `rgba(7,9,15,${alpha.toFixed(2)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, h - scrimH, w, scrimH);

      const padX = overlayLayout === 'luxury-frame' ? Math.round(w * 0.5) : Math.round(w * 0.055);
      const align: CanvasTextAlign = overlayLayout === 'luxury-frame' ? 'center' : 'left';

      // Product Title
      if (posterHeadline.trim()) {
        ctx.fillStyle = '#ffffff';
        ctx.font = `bold ${Math.round(w * 0.043 * scaleMult)}px ${fontStack}`;
        ctx.textAlign = align;
        ctx.fillText(posterHeadline.trim(), padX, h - Math.round(h * 0.145));
      }

      // Sale Price + Old Price
      if (posterPrice.trim()) {
        ctx.fillStyle = overlayAccentColor;
        ctx.font = `bold ${Math.round(w * 0.052 * scaleMult)}px ${fontStack}`;
        ctx.textAlign = align;
        ctx.fillText(posterPrice.trim(), padX, h - Math.round(h * 0.08));

        if (posterOldPrice.trim() && align === 'left') {
          const priceWidth = ctx.measureText(posterPrice.trim()).width;
          const oldX = padX + priceWidth + Math.round(w * 0.028);
          const oldY = h - Math.round(h * 0.084);
          ctx.fillStyle = '#a1a1aa';
          ctx.font = `normal ${Math.round(w * 0.031 * scaleMult)}px ${fontStack}`;
          ctx.fillText(posterOldPrice.trim(), oldX, oldY);
          const oldW = ctx.measureText(posterOldPrice.trim()).width;
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(oldX, oldY - Math.round(w * 0.01));
          ctx.lineTo(oldX + oldW, oldY - Math.round(w * 0.01));
          ctx.stroke();
        }
      }

      // Shop Contact Footer
      if (posterShopFooter.trim()) {
        ctx.fillStyle = '#e4e4e7';
        ctx.font = `600 ${Math.round(w * 0.025 * scaleMult)}px ${fontStack}`;
        ctx.textAlign = align;
        ctx.fillText(`📞 ${posterShopFooter.trim()}`, padX, h - Math.round(h * 0.034));
      }

      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `show-ai-ad-poster-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch {
      handleDownload(false);
    }
  };

  // Dynamic Burmese Content Package
  const getGeneratedCopyText = () => {
    if (copyStyleTab === 'promo' && aiCampaignData?.promoPost) return aiCampaignData.promoPost;
    if (copyStyleTab === 'story' && aiCampaignData?.storyPost) return aiCampaignData.storyPost;
    if (copyStyleTab === 'tiktok' && aiCampaignData?.tiktokScript) return aiCampaignData.tiktokScript;
    if (copyStyleTab === 'autoreply' && aiCampaignData?.autoReply) return aiCampaignData.autoReply;

    const title = posterHeadline || productPhotoName || 'Premium Product';
    const price = posterPrice || 'အထူးဈေးနှုန်း';
    const oldPrice = posterOldPrice ? `(မူရင်းဈေး ${posterOldPrice} မှ အထူးလျှော့ဈေး)` : '';
    const shop = posterShopFooter || 'Page Chat Box (CB)';
    const pointsBlock =
      selectedSellingPoints.length > 0
        ? selectedSellingPoints.map(p => `• ${p}`).join('\n')
        : '• အရည်အသွေး ၁၀၀% အာမခံချက်အပြည့်ပါဝင်သည်';
    const userNote = customIntention.trim()
      ? `\n💡 ထူးခြားချက် - ${customIntention.trim()}\n`
      : '';

    if (copyStyleTab === 'promo') {
      return `🔥 ${title} — ${activeBadge.text || 'အသစ်ရောက်ရှိ အထူးပရိုမိုးရှင်း'}!
🎯 [${currentGoalObj.labelMm} အထူးအစီအစဉ်]
💰 ပရိုမိုးရှင်းဈေး - ${price} ${oldPrice}
${userNote}
✨ ဘာကြောင့် လက်မလွှတ်တမ်း ဝယ်ယူသင့်သလဲ?
${pointsBlock}

👥 ${currentAudienceObj.labelMm} အတွက် အထူးသင့်တော်ပြီး လက်ရှိမှာ အော်ဒါအများဆုံး တက်နေတဲ့ ပစ္စည်းလေးဖြစ်ပါတယ်ရှင်။

📩 မှာယူလိုပါက - Comment မှာ "Order" သို့မဟုတ် "Price" လို့ရေးခဲ့ပေးပါ၊ သို့မဟုတ် (${shop}) သို့ တိုက်ရိုက် ဆက်သွယ်မှာယူနိုင်ပါပြီရှင်!

#OnlineShopMyanmar #TrendingMyanmar #HotSale #ShowAIStudio #InstockMyanmar`;
    }

    if (copyStyleTab === 'story') {
      return `💎 တစ်ခါသုံးကြည့်ရုံနဲ့ သဘောကျသွားစေမယ့် "${title}" ✨

${currentAudienceObj.labelMm} အတွက် နေ့စဉ်ဘဝမှာ အရည်အသွေးကောင်းပြီး စိတ်ချရတဲ့ ပစ္စည်းကောင်းလေးတစ်ခု ရှာနေတယ်ဆိုရင်တော့ ဒီ "${title}" လေးက အသင့်တော်ဆုံးပါပဲ။
${userNote}
🌟 အဓိက အားသာချက်များ -
${pointsBlock}

🏷️ အထူးဈေးနှုန်း - ${price} ${oldPrice}
📞 ဆက်သွယ်မှာယူရန် - ${shop}

#QualityFirst #MyanmarOnlineShop #LifestyleMyanmar #Recommended #ShowAI`;
    }

    if (copyStyleTab === 'tiktok') {
      return `🎬 [15-Sec TikTok / Reels ဗီဒီယို အသံသွင်းရန် Script]
🎯 ရည်ရွယ်ချက်: ${currentGoalObj.labelMm}

⏱️ [0:00 - 0:03] (Hook - ပစ္စည်းပုံကို အနီးကပ်ပြပါ):
"${currentAudienceObj.labelMm} တို့ရေ! လူမေးအရမ်းများနေတဲ့ ${title} လေး အသစ်ရောက်ပြီနော်!"

⏱️ [0:03 - 0:10] (Body - ပစ္စည်းအားသာချက်ပြပါ):
"${customIntention.trim() || 'အပြင်မှာ ဒီဇိုင်းနဲ့ အရည်အသွေး အရမ်းလှပါတယ်။'} အခု ${activeBadge.text || 'အထူးပရိုမိုးရှင်း'} အနေနဲ့ ${price} ${oldPrice} ပဲ ကျသင့်မှာပါ။"

⏱️ [0:10 - 0:15] (Call To Action):
"လက်ကျန်နည်းနေပြီမို့ လိုချင်တယ်ဆိုရင် အခုပဲ Comment မှာ 'Hi' လို့ရေးခဲ့ပါ သို့မဟုတ် ${shop} ကို တိုက်ရိုက်ဆက်သွယ်လိုက်ပါနော်!"

#TikTokShopMyanmar #FYP #ViralProductMyanmar #ShowAIStudio`;
    }

    return `📌 [First Pinned Comment (ပိုစ့်အောက်တွင် Pin ထောက်ထားရန်)]
"🎉 ယနေ့မှာယူသူ ပထမဆုံး (၂၀) ဦးအတွက် ${price} ${oldPrice} အထူးဈေးနှုန်းဖြင့် ရရှိပါမည်! အမြန်ဆုံး CB သို့ လှမ်းခဲ့ပါရှင် 📩"

💬 [Messenger CB Auto-Reply (ဝယ်သူ CB လာပို့ချိန် အလိုအလျောက်ပြန်ဖြေရန်)]
"မင်္ဂလာပါရှင် 🙏 ${posterHeadline || 'ကျွန်ုပ်တို့ဆိုင်'} မှ နွေးထွေးစွာ ကြိုဆိုပါတယ်။
✅ ပစ္စည်းအမည် - ${title}
💰 ဈေးနှုန်း - ${price} ${oldPrice}
${pointsBlock}

မှာယူလိုပါက -
၁။ အမည်
၂။ ဖုန်းနံပါတ်
၃။ ပို့ဆောင်ရမည့် လိပ်စာအပြည့်အစုံ ပေးပို့ထားနိုင်ပါတယ်ရှင်။ (${shop})"`;
  };

  const handleCopySalesCaption = () => {
    navigator.clipboard.writeText(getGeneratedCopyText());
    setCopiedCaption(true);
    setTimeout(() => setCopiedCaption(false), 3000);
  };

  const handleCopyStrategyBlueprint = () => {
    const blueprint = `🚀 [SHOW AI — FACEBOOK & TIKTOK BOOSTING STRATEGY BLUEPRINT]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📦 ကုန်ပစ္စည်း: ${posterHeadline || productPhotoName} (${posterPrice})
🎯 ရည်ရွယ်ချက် (Campaign Goal): ${currentGoalObj.labelMm} (${currentGoalObj.labelEn})
📢 ရွေးချယ်ရမည့် FB Objective: ${currentGoalObj.fbObjective}

👥 TARGET AUDIENCE (ဝယ်ယူသူ သတ်မှတ်ချက်):
• အုပ်စု: ${currentAudienceObj.labelMm}
• အသက်အရွယ် (Age): ${currentAudienceObj.ageRange}
• ကျား/မ (Gender): ${currentAudienceObj.gender}
• တည်နေရာ (Locations): ${currentAudienceObj.locations}
• Detailed Targeting (Interests): ${currentAudienceObj.fbInterests.join(', ')}

💰 BUDGET & SCHEDULE (ဘတ်ဂျက်နှင့် အချိန်ဇယား):
• Daily Budget: ${currentBudgetObj.label} (${currentBudgetObj.mmkEquiv})
• ရက်အရေအတွက်: ${currentBudgetObj.duration}
• ခန့်မှန်း Reach: ${currentBudgetObj.estReach}
• ခန့်မှန်း CB Messages: ${currentBudgetObj.estMessages}
• နည်းဗျူဟာ: ${currentBudgetObj.splitStrategy}
• အကောင်းဆုံး Boost စတင်ချိန်: ညနေ 6:30 PM – 10:00 PM (Myanmar Time)

💡 CONVERSION TIP:
${currentGoalObj.conversionTipMm}`;

    navigator.clipboard.writeText(blueprint);
    setCopiedStrategy(true);
    setTimeout(() => setCopiedStrategy(false), 3000);
  };

  // 1-Click AI Smart Auto-Suggestion for Title, Price and Badges
  const handleApplyAiSmartPreset = () => {
    const cat = (customCategoryInput.trim() || activeTab).toLowerCase();
    if (cat.includes('jewel') || cat.includes('ကျောက်') || cat.includes('ရွှေ')) {
      setPosterHeadline('Mogok Natural Ruby & 24K Gold Ring');
      setPosterPrice('၈၅၀,၀၀၀ ကျပ်');
      setPosterOldPrice('၉၈၀,၀၀၀ ကျပ်');
      setPosterBadgeId('hot-sale');
      setPosterShopFooter('Royal Gems Mandalay • 09-799888777 (စစ်ဆေးပြီး အာမခံကတ်ပါ)');
    } else if (cat.includes('fash') || cat.includes('ဖက်ရှင်') || cat.includes('ဝတ်')) {
      setPosterHeadline('Royal Silk Luxury Collection Dress');
      setPosterPrice('၆၅,၀၀၀ ကျပ်');
      setPosterOldPrice('၈၅,၀၀၀ ကျပ်');
      setPosterBadgeId('discount-50');
      setPosterShopFooter('Boutique Fashion Yangon • 09-799888777 (အိမ်အရောက် COD)');
    } else if (cat.includes('food') || cat.includes('စားသောက်') || cat.includes('ကော်ဖီ')) {
      setPosterHeadline('Artisanal Arabica Coffee Beans & Drip');
      setPosterPrice('၁၈,၅၀၀ ကျပ်');
      setPosterOldPrice('၂၄,၀၀၀ ကျပ်');
      setPosterBadgeId('instock');
      setPosterShopFooter('Highlands Cafe Pyin Oo Lwin • 09-799888777 (ပို့ခအခမဲ့)');
    } else if (cat.includes('gadget') || cat.includes('phone') || cat.includes('ဖုန်း') || cat.includes('it')) {
      setPosterHeadline('Pro ANC Wireless Bluetooth Earbuds');
      setPosterPrice('၁၂၅,၀၀၀ ကျပ်');
      setPosterOldPrice('၁၅၀,၀၀၀ ကျပ်');
      setPosterBadgeId('hot-sale');
      setPosterShopFooter('Tech Zone Myanmar • 09-799888777 (၁ နှစ် အာမခံ)');
    } else {
      setPosterHeadline('Aura Gluta Pearl Brightening Serum');
      setPosterPrice('၃၈,၀၀၀ ကျပ်');
      setPosterOldPrice('၄၈,၀၀၀ ကျပ်');
      setPosterBadgeId('hot-sale');
      setPosterShopFooter('Show Beauty Myanmar • 09-799888777 (CB မှ တိုက်ရိုက်မှာနိုင်သည်)');
    }
    setSuccessNotice('🪄 AI Smart Preset ဖြင့် ခေါင်းစဉ်၊ ဈေးနှုန်းနှင့် တံဆိပ် အလိုအလျောက် ဖြည့်သွင်းပေးလိုက်ပါပြီ!');
  };

  // Render Reusable Native Myanmar Unicode Overlay Layer
  const renderMyanmarUnicodeOverlay = () => {
    if (!enableAdOverlay) return null;
    const badgePosClass =
      badgePosition === 'top-left'
        ? 'top-3.5 left-3.5'
        : badgePosition === 'bottom-right'
        ? 'bottom-32 right-3.5'
        : 'top-3.5 right-3.5';

    const textShadowStyle =
      textGlowStyle === 'glow'
        ? `0 0 16px ${overlayAccentColor}, 0 0 32px ${overlayAccentColor}88`
        : textGlowStyle === 'outline'
        ? '0 0 2px #000, 0 0 5px #000, 0 2px 10px rgba(0,0,0,0.95)'
        : textGlowStyle === 'flat'
        ? 'none'
        : '0 2px 8px rgba(0,0,0,0.85)';

    return (
      <div
        style={{ fontFamily: effectiveFontCss }}
        className="absolute inset-0 pointer-events-none select-none overflow-hidden"
      >
        {/* Luxury Border Frame */}
        {overlayLayout === 'luxury-frame' && (
          <div
            style={{ borderColor: overlayAccentColor }}
            className="absolute inset-3.5 rounded-xl border-2 opacity-80"
          />
        )}

        {/* Brand Trust Watermark Pill */}
        {showWatermark && watermarkText.trim() && (
          <div className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-[10px] text-zinc-100 font-medium tracking-wide shadow-lg">
            {watermarkText.trim()}
          </div>
        )}

        {/* Promo Badge Pill */}
        {activeBadge && activeBadge.id !== 'none' && (
          <div
            style={{
              backgroundColor: activeBadge.bg,
              transform: `scale(${textScale / 100})`
            }}
            className={`absolute ${badgePosClass} px-3.5 py-1.5 rounded-full text-white font-extrabold text-xs tracking-normal leading-normal shadow-lg border border-white/25`}
          >
            {activeBadge.text}
          </div>
        )}

        {/* Top Header Layout */}
        {overlayLayout === 'top-header' && posterHeadline && (
          <div
            style={{ backgroundColor: `rgba(7, 9, 15, ${(scrimOpacity / 100) * 0.85})` }}
            className="absolute top-0 inset-x-0 p-3.5 backdrop-blur-md border-b border-white/10"
          >
            <h4
              style={{
                fontSize: `${Math.round(16 * (textScale / 100))}px`,
                textShadow: textShadowStyle
              }}
              className="font-extrabold text-white leading-relaxed"
            >
              {posterHeadline}
            </h4>
          </div>
        )}

        {/* Bottom Scrim / Floating Card Typography */}
        <div
          style={{
            background:
              overlayLayout === 'floating-card'
                ? `rgba(10, 12, 20, ${(scrimOpacity / 100) * 0.92})`
                : `linear-gradient(to top, rgba(5, 7, 12, ${scrimOpacity / 100}) 0%, rgba(5, 7, 12, ${(scrimOpacity / 100) * 0.72}) 55%, transparent 100%)`
          }}
          className={
            overlayLayout === 'floating-card'
              ? 'absolute bottom-3.5 inset-x-3.5 rounded-2xl p-3.5 border border-white/15 backdrop-blur-md shadow-2xl'
              : `absolute inset-x-0 bottom-0 p-4 pt-12 flex flex-col justify-end ${
                  overlayLayout === 'luxury-frame' ? 'items-center text-center' : 'items-start text-left'
                }`
          }
        >
          {overlayLayout !== 'top-header' && posterHeadline && (
            <h4
              style={{
                fontSize: `${Math.round(17 * (textScale / 100))}px`,
                textShadow: textShadowStyle
              }}
              className="font-extrabold text-white leading-relaxed drop-shadow"
            >
              {posterHeadline}
            </h4>
          )}

          <div className="flex items-baseline gap-2.5 mt-0.5 flex-wrap">
            {posterPrice && (
              <span
                style={{
                  color: overlayAccentColor,
                  fontSize: `${Math.round(22 * (textScale / 100))}px`,
                  textShadow: textShadowStyle
                }}
                className="font-black leading-relaxed drop-shadow"
              >
                {posterPrice}
              </span>
            )}
            {posterOldPrice && (
              <span
                style={{ fontSize: `${Math.round(13 * (textScale / 100))}px` }}
                className="text-zinc-300 line-through decoration-rose-500 decoration-2 leading-relaxed"
              >
                {posterOldPrice}
              </span>
            )}
          </div>

          {posterShopFooter && (
            <div className="mt-1.5 pt-1.5 border-t border-white/15 w-full text-[11px] text-zinc-200 font-medium leading-relaxed truncate">
              📞 {posterShopFooter}
            </div>
          )}
        </div>
      </div>
    );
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

            <div className="flex items-center gap-1 bg-black/40 p-1 rounded-full border border-zinc-800 overflow-x-auto max-w-[210px] sm:max-w-none scrollbar-none">
              <button
                type="button"
                className="px-3 py-1 rounded-full text-xs font-bold bg-teal-500/20 text-teal-300 border border-teal-500/40 flex items-center gap-1.5 shrink-0"
              >
                <ShoppingBag className="w-3 h-3 text-teal-400" />
                <span>Commercial Ad Pipeline</span>
              </button>

              {onNavigateToSection && (
                <>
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

          <div className="flex items-center gap-2 shrink-0">
            {/* API Keys Management & Live Connectivity */}
            <button
              type="button"
              onClick={() => {
                setIsApiKeysModalOpen(true);
                loadApiProviders();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-900/90 hover:bg-zinc-800 text-teal-300 hover:text-white border border-teal-500/40 text-xs font-semibold transition-all cursor-pointer shadow-xs active:scale-95"
              title="Test and configure API keys (Fal.ai Flux.1, OpenRouter, Gemini, RMBG)"
            >
              <Key className="w-3.5 h-3.5 text-teal-400" />
              <span className="hidden sm:inline">API Keys</span>
              {apiProviders.some(p => p.isConfigured) ? (
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              ) : (
                <span className="w-2 h-2 rounded-full bg-amber-400" />
              )}
            </button>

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

      {/* ========== DUAL-VIEW SEGMENTED SWITCHER (Mobile & Quick Toggle) ========== */}
      <div className="sticky top-[53px] z-30 bg-[#0a0b10]/95 backdrop-blur-md px-3 py-2 border-b border-zinc-800 flex items-center justify-center">
        <div className="grid grid-cols-2 gap-1 bg-black/60 p-1 rounded-xl border border-zinc-800 w-full max-w-md shadow-lg">
          <button
            type="button"
            onClick={() => {
              setActiveStudioView('editor');
              setMobileView('controls');
            }}
            className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeStudioView === 'editor'
                ? 'bg-teal-500 text-slate-950 shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>1. Studio Setup (ဖန်တီးရန်)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveStudioView('results');
              setMobileView('preview');
            }}
            className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer relative ${
              activeStudioView === 'results'
                ? 'bg-teal-500 text-slate-950 shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>2. Result (ရလဒ်ကြည့်ရန်)</span>
            {generatedImage && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse ml-0.5" />
            )}
            {isGenerating && (
              <Loader2 className="w-3 h-3 animate-spin text-teal-400 ml-0.5" />
            )}
          </button>
        </div>
      </div>

      {/* ========== MAIN STUDIO WORKSPACE (EDITOR vs DEDICATED RESULTS) ========== */}
      <main className="relative z-10 flex-1 max-w-[1700px] w-full mx-auto px-3 sm:px-6 py-4 lg:py-6">
        {errorNotice && (
          <div className="mb-4 p-3 rounded-xl bg-rose-950/70 border border-rose-800 text-rose-200 text-xs sm:text-sm flex items-center justify-between shadow-lg max-w-4xl mx-auto">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{errorNotice}</span>
            </div>
            <button type="button" onClick={() => setErrorNotice(null)} className="text-rose-400 hover:text-white text-xs font-bold px-2 py-0.5">✕</button>
          </div>
        )}
        {successNotice && (
          <div className="mb-4 p-3 rounded-xl bg-teal-950/70 border border-teal-800 text-teal-200 text-xs sm:text-sm flex items-center justify-between shadow-lg max-w-4xl mx-auto">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-teal-400" />
              <span>{successNotice}</span>
            </div>
            <button type="button" onClick={() => setSuccessNotice(null)} className="text-teal-400 hover:text-white text-xs font-bold px-2 py-0.5">✕</button>
          </div>
        )}

        {activeStudioView === 'editor' ? (
          /* ========================================================= */
          /* VIEW 1: CLEAN 4-STEP CREATOR STUDIO WORKBENCH              */
          /* ========================================================= */
          <div className="max-w-4xl mx-auto space-y-4">
            {generatedImage && (
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-teal-500/15 via-emerald-500/10 to-transparent border border-teal-500/40 flex flex-wrap items-center justify-between gap-3 shadow-lg">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <div>
                    <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                      <span>🎨 ကြော်ငြာ Poster နှင့် Burmese Copy ရရှိထားပါသည်</span>
                      <span className="px-2 py-0.5 rounded-full bg-teal-400/20 text-teal-300 text-[10px] font-mono font-bold">Ready</span>
                    </h4>
                    <p className="font-myanmar text-[11px] text-zinc-400 mt-0.5">
                      ထုတ်လုပ်ပြီးသော ကြော်ငြာ Poster နှင့် Content (၄) မျိုးကို သီးသန့်ကြည့်ရှုနိုင်ပါသည်
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveStudioView('results');
                    setMobileView('preview');
                  }}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-400 to-emerald-400 hover:from-teal-300 hover:to-emerald-300 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 shadow-md hover:shadow-teal-500/25 transition-all cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span>ရလဒ် သီးသန့်ကြည့်မည် (View Results) →</span>
                </button>
              </div>
            )}

            <div className="grid grid-cols-4 gap-1 bg-[#0f1118] p-1.5 rounded-2xl border border-zinc-800 shadow-lg">
              {[
                { id: 'asset', step: '1', title: 'Product', sub: 'ပစ္စည်းပုံ' },
                { id: 'intention', step: '2', title: 'Goal & Boost', sub: 'ရည်ရွယ်ချက်' },
                { id: 'stage', step: '3', title: 'Stage/Props', sub: 'နောက်ခံစင်' },
                { id: 'poster', step: '4', title: 'Unicode Tag', sub: 'ဈေးနှုန်းကပ်' }
              ].map(t => {
                const active = deckStep === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDeckStep(t.id as any)}
                    className={`p-2 rounded-xl text-left transition-all cursor-pointer border ${
                      active
                        ? 'bg-teal-500/20 border-teal-500/70 text-white shadow-sm'
                        : 'bg-zinc-900/40 border-transparent text-zinc-400 hover:text-white hover:bg-zinc-900'
                    }`}
                  >
                    <div className="flex items-center gap-1">
                      <span className={`w-4 h-4 rounded-full text-[10px] font-extrabold flex items-center justify-center shrink-0 ${
                        active ? 'bg-teal-400 text-slate-950' : 'bg-zinc-800 text-zinc-400'
                      }`}>
                        {t.step}
                      </span>
                      <span className="text-[11px] font-bold truncate">{t.title}</span>
                    </div>
                    <p className="font-myanmar text-[9px] text-zinc-400 truncate mt-0.5 pl-5">{t.sub}</p>
                  </button>
                );
              })}
            </div>

            {/* STEP 1: 8 NICHE CATEGORIES + UPLOAD + DEMO SAMPLES */}
            {deckStep === 'asset' && (
              <div className="space-y-4">
                <div className="bg-[#0f1118] border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-xl">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-white">1. Choose Seller Category (၈ မျိုး)</h2>
                    <span className="text-[11px] text-teal-400 font-semibold">Fal.ai Flux.1 Dev</span>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
                    {[
                      { id: 'product', label: 'Cosmetics', desc: 'အလှကုန်', icon: Package },
                      { id: 'handheld', label: 'Hand-Held', desc: 'လက်ကိုင်', icon: Hand },
                      { id: 'fashion', label: 'Fashion', desc: 'ဖက်ရှင်', icon: Shirt },
                      { id: 'jewelry', label: 'Jewelry', desc: 'ကျောက်မျက်', icon: Gem },
                      { id: 'bags_shoes', label: 'Bags/Shoes', desc: 'အိတ်/ဖိနပ်', icon: Footprints },
                      { id: 'gadgets', label: 'Gadgets', desc: 'ဖုန်း/IT', icon: Smartphone },
                      { id: 'vehicle', label: 'Vehicles', desc: 'ယာဉ်/ကား', icon: Car },
                      { id: 'food', label: 'Food/Cafe', desc: 'စားသောက်', icon: Utensils },
                    ].map(m => {
                      const isActive = activeTab === m.id;
                      const Icon = m.icon;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setActiveTab(m.id as ShopCategory)}
                          className={`p-2 sm:p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                            isActive
                              ? 'bg-teal-500/15 border-teal-500 text-white ring-1 ring-teal-500/40 shadow-sm'
                              : 'bg-zinc-900/60 border-zinc-800 hover:bg-zinc-800 text-zinc-400'
                          }`}
                        >
                          <Icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 mb-1 ${isActive ? 'text-teal-400' : 'text-zinc-500'}`} />
                          <div>
                            <p className={`text-[11px] sm:text-xs font-bold leading-tight truncate ${isActive ? 'text-white' : 'text-zinc-300'}`}>{m.label}</p>
                            <p className="font-myanmar text-[9px] sm:text-[10px] text-zinc-500 truncate mt-0.5">{m.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-[#0f1118] border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-xl">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-white">2. Upload Product Photo (ကုန်ပစ္စည်းပုံ တင်ပါ)</h2>
                    <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-teal-950/60 border border-teal-500/40 text-teal-300 text-[10px] font-bold">
                      <Shield className="w-3 h-3 text-teal-400" />
                      <span>100% Label Lock</span>
                    </div>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />

                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="group border-2 border-dashed border-zinc-700/80 hover:border-teal-500 rounded-xl p-3.5 flex items-center gap-3.5 cursor-pointer bg-black/40 hover:bg-teal-950/10 transition-all"
                  >
                    {productPhoto ? (
                      <img
                        src={productPhoto}
                        alt="Uploaded Product"
                        className="w-14 h-14 rounded-xl object-cover border-2 border-teal-500 shadow-md shrink-0"
                      />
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
                        Phone camera photo or raw cutout works great
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold shrink-0">
                      Upload
                    </span>
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-2">Or Test Instantly With 8 Niche Demo Products:</p>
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
                              setPosterHeadline(demo.name);
                              setPosterPrice(demo.defaultPrice);
                              setPosterOldPrice(demo.defaultOldPrice);
                              setGeneratedImages([]);
                            }}
                            className={`flex items-center gap-2 p-1.5 rounded-xl border text-left transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-teal-500/15 border-teal-500 text-white ring-1 ring-teal-500/40'
                                : 'bg-zinc-900/60 border-zinc-800 hover:bg-zinc-800/80 text-zinc-300'
                            }`}
                          >
                            <img
                              src={demo.url}
                              alt={demo.name}
                              className="w-7 h-7 rounded-lg object-cover border border-zinc-700 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-[10px] font-bold truncate leading-tight">{demo.type}</p>
                              <p className="text-[9px] text-zinc-500 truncate leading-tight">{demo.name}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: USER INTENTION & BOOSTING STRATEGY BUILDER */}
            {deckStep === 'intention' && (
              <div className="bg-[#0f1118] border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-amber-400" />
                    <h2 className="text-sm font-bold text-white">User ရည်ရွယ်ချက်နှင့် Boosting Strategy</h2>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-bold">
                    Drives Photo + Content
                  </span>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-200 block">
                    ၁။ အဓိက ရောင်းချလိုသည့် ရည်ရွယ်ချက် (Campaign Objective):
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {CAMPAIGN_GOALS.map(g => {
                      const active = campaignGoal === g.id;
                      return (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => setCampaignGoal(g.id)}
                          className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                            active
                              ? 'bg-amber-500/15 border-amber-400 text-white ring-1 ring-amber-400/40'
                              : 'bg-zinc-900/70 border-zinc-800 text-zinc-400 hover:text-white'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white">{g.labelEn}</span>
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-black/40 text-amber-300 font-bold">
                              {g.badge}
                            </span>
                          </div>
                          <p className="font-myanmar text-[11px] text-zinc-300 mt-1">{g.labelMm}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-zinc-800/80">
                  <label className="text-xs font-bold text-zinc-200 block">
                    ၂။ ဦးတည်သော ဝယ်ယူသူအုပ်စု (Target Audience):
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {TARGET_AUDIENCES.map(aud => (
                      <button
                        key={aud.id}
                        type="button"
                        onClick={() => setTargetAudience(aud.id)}
                        className={`p-2 rounded-xl border text-left font-myanmar text-[11px] cursor-pointer transition-all ${
                          targetAudience === aud.id
                            ? 'bg-teal-500/20 border-teal-400 text-teal-200 font-bold'
                            : 'bg-zinc-900/70 border-zinc-800 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {aud.labelMm}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-zinc-800/80">
                  <label className="text-xs font-bold text-zinc-200 block">
                    ၃။ သုံးစွဲမည့် Daily Boost Budget:
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {BUDGET_TIERS.map(b => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setBudgetTier(b.id)}
                        className={`p-2 rounded-xl border text-center cursor-pointer transition-all ${
                          budgetTier === b.id
                            ? 'bg-emerald-500/20 border-emerald-400 text-white font-bold'
                            : 'bg-zinc-900/70 border-zinc-800 text-zinc-400 hover:text-white'
                        }`}
                      >
                        <div className="text-xs font-extrabold text-emerald-300">{b.label}</div>
                        <div className="font-myanmar text-[9px] text-zinc-400 mt-0.5">{b.mmkEquiv}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-zinc-800/80">
                  <label className="text-xs font-bold text-zinc-200 block">
                    ၄။ သင့်ရည်ရွယ်ချက် / ပစ္စည်းအားသာချက် ရေးထည့်ပါ (မြန်မာလို ရေးနိုင်သည်):
                  </label>
                  <textarea
                    rows={2}
                    value={customIntention}
                    onChange={e => setCustomIntention(e.target.value)}
                    placeholder="ဥပမာ - ဝက်ခြံနှင့် တင်းတိပ်ကို ၇ ရက်အတွင်း သက်သာစေသည်၊ သင်္ကြန်အထူးလျှော့ဈေးဖြင့် ရောင်းချင်သည်..."
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-zinc-800 font-myanmar text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-teal-500"
                  />

                  <div className="flex flex-wrap gap-1.5">
                    {SELLING_POINT_CHIPS.map(chip => {
                      const active = selectedSellingPoints.includes(chip);
                      return (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => toggleSellingPoint(chip)}
                          className={`px-2 py-1 rounded-lg font-myanmar text-[10px] border cursor-pointer transition-all ${
                            active
                              ? 'bg-teal-500/20 border-teal-400 text-teal-200 font-bold'
                              : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                          }`}
                        >
                          {chip}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: BACKDROPS, MODELS, BRAND COLORS & PROPS */}
            {deckStep === 'stage' && (
              <div className="space-y-4">
                {activeTab === 'fashion' && (
                  <div className="bg-[#0f1118] border border-zinc-800 rounded-2xl p-4 space-y-2.5 shadow-xl">
                    <p className="text-xs font-bold text-teal-400">Select Fashion Lookbook Model:</p>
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

                <div className="bg-[#0f1118] border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xl">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-white">Studio Stage & Backdrop</h2>
                    <span className="text-[11px] text-zinc-400 capitalize">{activeTab} Mode</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[260px] overflow-y-auto pr-1">
                    {currentBackdrops.map(backdrop => {
                      const isSelected = selectedBackdrop.id === backdrop.id;
                      return (
                        <div
                          key={backdrop.id}
                          onClick={() => setSelectedBackdrop(backdrop)}
                          className={`group rounded-xl border overflow-hidden cursor-pointer transition-all flex flex-col justify-between relative bg-black/40 ${
                            isSelected
                              ? 'border-teal-500 shadow-lg shadow-teal-500/15 ring-2 ring-teal-500/40'
                              : 'border-zinc-800 hover:border-zinc-700'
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
                            <h3 className="text-xs font-bold text-white line-clamp-1">{backdrop.nameEn}</h3>
                            <p className="font-myanmar text-[11px] text-zinc-400 line-clamp-1 mt-0.5">{backdrop.nameMm}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-[#0f1118] border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-xl">
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5">
                      <Palette className="w-3.5 h-3.5 text-teal-400" />
                      <span className="text-xs font-bold text-white">Brand Color Palette (အရောင်အသွေး):</span>
                    </div>
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                      {BRAND_COLOR_THEMES.map(theme => (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => setSelectedColorTheme(theme.id)}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0 border cursor-pointer transition-all ${
                            selectedColorTheme === theme.id
                              ? 'bg-teal-500/20 border-teal-400 text-white'
                              : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                          }`}
                        >
                          <span className={`w-3 h-3 rounded-full bg-gradient-to-br ${theme.color}`} />
                          <span>{theme.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-zinc-800/80">
                    <span className="text-xs font-bold text-white block">Surrounding Props (ဘေးနားမှ အလှဆင်ပစ္စည်းများ ရွေးပါ):</span>
                    <div className="flex flex-wrap gap-1.5">
                      {SURROUNDING_PROPS.map(prop => {
                        const active = selectedProps.includes(prop.id);
                        return (
                          <button
                            key={prop.id}
                            type="button"
                            onClick={() => toggleProp(prop.id)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-myanmar border transition-all cursor-pointer ${
                              active
                                ? 'bg-teal-500/20 border-teal-400 text-teal-200 font-bold'
                                : 'bg-zinc-900/80 border-zinc-800 text-zinc-400 hover:text-white'
                            }`}
                          >
                            {prop.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: INTERACTIVE MYANMAR UNICODE COMPOSITION & OVERLAY CONTROLS */}
            {deckStep === 'poster' && (
              <div className="bg-[#0f1118] border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BadgePercent className="w-4 h-4 text-amber-400" />
                    <h2 className="text-sm font-bold text-white">Myanmar Unicode Ad Overlay Studio</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEnableAdOverlay(!enableAdOverlay)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer border transition-all ${
                      enableAdOverlay
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                        : 'bg-zinc-900 border-zinc-700 text-zinc-400'
                    }`}
                  >
                    {enableAdOverlay ? 'Overlay: ON' : 'Overlay: OFF'}
                  </button>
                </div>

                {/* 1-Click AI Auto-Preset Button */}
                <button
                  type="button"
                  onClick={handleApplyAiSmartPreset}
                  className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500/20 via-teal-500/20 to-purple-500/20 hover:from-amber-500/30 hover:to-teal-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all shadow-sm active:scale-98"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>🪄 AI Smart Auto-Fill (ခေါင်းစဉ်၊ ဈေးနှုန်းနှင့် တံဆိပ် အလိုအလျောက်ဖြည့်မည်)</span>
                </button>

                {/* Text Fields (Supports Burmese & English Unicode) */}
                <div className="space-y-2.5">
                  <div>
                    <label className="text-[11px] text-zinc-400 font-semibold block mb-1">Product Headline (မြန်မာ/English):</label>
                    <input
                      type="text"
                      value={posterHeadline}
                      onChange={e => setPosterHeadline(e.target.value)}
                      placeholder="e.g. Chanel Coco Floral Serum"
                      className="w-full px-3 py-2 rounded-xl bg-black/50 border border-zinc-800 font-myanmar text-xs text-white focus:outline-none focus:border-teal-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[11px] text-teal-400 font-semibold block mb-1">Sale Price (ရောင်းဈေး):</label>
                      <input
                        type="text"
                        value={posterPrice}
                        onChange={e => setPosterPrice(e.target.value)}
                        placeholder="ဥပမာ - ၄၅,၀၀၀ ကျပ်"
                        className="w-full px-3 py-2 rounded-xl bg-black/50 border border-zinc-800 font-myanmar text-xs font-bold text-teal-300 focus:outline-none focus:border-teal-500"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-zinc-400 font-semibold block mb-1">Old Price (မူရင်းဈေး):</label>
                      <input
                        type="text"
                        value={posterOldPrice}
                        onChange={e => setPosterOldPrice(e.target.value)}
                        placeholder="ဥပမာ - ၅၈,၀၀၀ ကျပ်"
                        className="w-full px-3 py-2 rounded-xl bg-black/50 border border-zinc-800 font-myanmar text-xs text-zinc-400 focus:outline-none focus:border-teal-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] text-zinc-400 font-semibold block mb-1.5">Promo Badge Stamp (Discount တံဆိပ်):</label>
                    <div className="flex flex-wrap gap-1.5">
                      {PROMO_BADGES.map(b => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setPosterBadgeId(b.id)}
                          className={`px-2.5 py-1 rounded-lg font-myanmar text-[11px] font-bold cursor-pointer border transition-all ${
                            posterBadgeId === b.id
                              ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                              : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:text-white'
                          }`}
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] text-zinc-400 font-semibold block mb-1">Shop Name & Phone / COD Footer:</label>
                    <input
                      type="text"
                      value={posterShopFooter}
                      onChange={e => setPosterShopFooter(e.target.value)}
                      placeholder="e.g. Beauty Queen Shop • 09-799888777"
                      className="w-full px-3 py-2 rounded-xl bg-black/50 border border-zinc-800 font-myanmar text-xs text-white focus:outline-none focus:border-teal-500"
                    />
                  </div>
                </div>

                {/* Advanced Typography & Layout Toggle */}
                <div className="pt-2 border-t border-zinc-800/80">
                  <button
                    type="button"
                    onClick={() => setShowAdvancedOverlaySettings(!showAdvancedOverlaySettings)}
                    className="w-full py-2 px-3 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white text-xs font-bold flex items-center justify-between cursor-pointer transition-all"
                  >
                    <div className="flex items-center gap-1.5">
                      <Sliders className="w-3.5 h-3.5 text-teal-400" />
                      <span>Advanced Typography & Custom Font (အသေးစိတ်ပြင်ဆင်ရန်)</span>
                    </div>
                    {showAdvancedOverlaySettings ? (
                      <ChevronUp className="w-4 h-4 text-zinc-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-zinc-400" />
                    )}
                  </button>

                  {showAdvancedOverlaySettings && (
                    <div className="mt-3 space-y-3 p-3 rounded-xl bg-black/40 border border-zinc-800/80">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-bold uppercase text-zinc-400 flex items-center gap-1 mb-1">
                            <Layout className="w-3 h-3 text-teal-400" />
                            <span>Overlay Layout:</span>
                          </label>
                          <select
                            value={overlayLayout}
                            onChange={e => setOverlayLayout(e.target.value as OverlayLayoutType)}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white"
                          >
                            <option value="bottom-bar">Bottom Scrim Bar</option>
                            <option value="floating-card">Floating Glass Card</option>
                            <option value="top-header">Top Header + Bottom Price</option>
                            <option value="luxury-frame">VIP Gold Frame Centered</option>
                          </select>
                        </div>

                        <div>
                          <label className="text-[10px] font-bold uppercase text-zinc-400 flex items-center gap-1 mb-1">
                            <Type className="w-3 h-3 text-teal-400" />
                            <span>Myanmar Font Style:</span>
                          </label>
                          <select
                            value={myanmarFontId}
                            onChange={e => setMyanmarFontId(e.target.value as MyanmarFontId)}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white"
                          >
                            {MYANMAR_FONT_STACKS.map(f => (
                              <option key={f.id} value={f.id}>{f.label}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Custom Font Family Input */}
                      {myanmarFontId === 'custom' && (
                        <div>
                          <label className="text-[10px] font-bold uppercase text-amber-300 flex items-center gap-1 mb-1">
                            <span>Custom Font Family Name (e.g. Masterpiece, Walone, Fugaz One):</span>
                          </label>
                          <input
                            type="text"
                            value={customFontFamily}
                            onChange={e => setCustomFontFamily(e.target.value)}
                            placeholder="e.g. Masterpiece Uni Sans, Pyidaungsu, Montserrat"
                            className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-amber-500/50 text-xs text-white placeholder-zinc-500"
                          />
                        </div>
                      )}

                      {/* Text Glow & Shadow Styling */}
                      <div>
                        <span className="text-[10px] font-bold uppercase text-zinc-400 block mb-1">Text Shadow & Glow:</span>
                        <div className="grid grid-cols-4 gap-1">
                          {[
                            { id: 'soft', label: 'Soft Shadow' },
                            { id: 'glow', label: 'Neon Glow' },
                            { id: 'outline', label: 'Outline' },
                            { id: 'flat', label: 'Flat' }
                          ].map(g => (
                            <button
                              key={g.id}
                              type="button"
                              onClick={() => setTextGlowStyle(g.id as any)}
                              className={`py-1 rounded text-[10px] font-bold cursor-pointer border ${
                                textGlowStyle === g.id
                                  ? 'bg-teal-500/20 border-teal-400 text-teal-300'
                                  : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                              }`}
                            >
                              {g.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Brand Watermark / Trust Stamp */}
                      <div className="p-2.5 rounded-xl bg-black/40 border border-zinc-800 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-zinc-300">Shop Brand Watermark:</span>
                          <button
                            type="button"
                            onClick={() => setShowWatermark(!showWatermark)}
                            className={`px-2 py-0.5 rounded text-[9px] font-bold cursor-pointer border ${
                              showWatermark
                                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                                : 'bg-zinc-900 border-zinc-700 text-zinc-500'
                            }`}
                          >
                            {showWatermark ? 'Watermark: ON' : 'Watermark: OFF'}
                          </button>
                        </div>
                        {showWatermark && (
                          <input
                            type="text"
                            value={watermarkText}
                            onChange={e => setWatermarkText(e.target.value)}
                            placeholder="e.g. ✅ 100% Original Brand Guarantee • COD ရသည်"
                            className="w-full px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] text-white"
                          />
                        )}
                      </div>

                      {/* Accent Color & Badge Corner */}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] text-zinc-400 font-semibold">Price Color:</span>
                          {OVERLAY_ACCENT_COLORS.map(c => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => setOverlayAccentColor(c.hex)}
                              style={{ backgroundColor: c.hex }}
                              className={`w-5 h-5 rounded-full cursor-pointer border-2 transition-transform ${
                                overlayAccentColor === c.hex ? 'border-white scale-115' : 'border-transparent opacity-75'
                              }`}
                              title={c.label}
                            />
                          ))}
                        </div>

                        <div className="flex items-center gap-1">
                          <span className="text-[11px] text-zinc-400 font-semibold">Badge Pos:</span>
                          {(['top-right', 'top-left', 'bottom-right'] as BadgePositionType[]).map(pos => (
                            <button
                              key={pos}
                              type="button"
                              onClick={() => setBadgePosition(pos)}
                              className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer border ${
                                badgePosition === pos
                                  ? 'bg-teal-500/20 border-teal-400 text-teal-300'
                                  : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                              }`}
                            >
                              {pos.replace('-', ' ')}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Text Scale & Scrim Opacity Sliders */}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <div className="flex justify-between text-[10px] text-zinc-400 mb-1">
                            <span>Text Size</span>
                            <span className="text-teal-400 font-bold">{textScale}%</span>
                          </div>
                          <input
                            type="range"
                            min={85}
                            max={125}
                            value={textScale}
                            onChange={e => setTextScale(Number(e.target.value))}
                            className="w-full accent-teal-400 cursor-pointer"
                          />
                        </div>
                        <div>
                          <div className="flex justify-between text-[10px] text-zinc-400 mb-1">
                            <span>Scrim Contrast</span>
                            <span className="text-teal-400 font-bold">{scrimOpacity}%</span>
                          </div>
                          <input
                            type="range"
                            min={40}
                            max={95}
                            value={scrimOpacity}
                            onChange={e => setScrimOpacity(Number(e.target.value))}
                            className="w-full accent-teal-400 cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ALWAYS-VISIBLE UNIFIED CAMPAIGN GENERATE DOCK */}
            <div className="bg-[#0f1118] border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-xl">
              <div className="p-2.5 rounded-xl bg-black/40 border border-zinc-800/90 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-2 min-w-0">
                  <Target className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="font-myanmar text-zinc-300 truncate">
                    ရည်ရွယ်ချက်: <strong className="text-amber-300">{currentGoalObj.labelMm}</strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setDeckStep('intention')}
                  className="text-teal-400 hover:underline font-bold shrink-0 ml-2 cursor-pointer"
                >
                  ပြင်မည်
                </button>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: '1:1', label: '1:1 Feed' },
                  { id: '4:5', label: '4:5 FB Best' },
                  { id: '9:16', label: '9:16 TikTok' },
                  { id: '16:9', label: '16:9 Cover' },
                ].map(r => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setAspectRatio(r.id as any)}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border cursor-pointer transition-all ${
                      aspectRatio === r.id
                        ? 'bg-teal-500 text-slate-950 border-teal-400'
                        : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setShootPackMode('single')}
                  className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                    shootPackMode === 'single'
                      ? 'bg-teal-500/15 border-teal-500 text-white'
                      : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">📸 1 Photo + Content</span>
                    <span className="text-[10px] font-extrabold text-teal-400">8 Cr</span>
                  </div>
                  <p className="text-[10px] text-zinc-500 mt-0.5">2K Photo + Copy + Boost Plan</p>
                </button>

                <button
                  type="button"
                  onClick={() => setShootPackMode('album4')}
                  className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all relative ${
                    shootPackMode === 'album4'
                      ? 'bg-amber-500/15 border-amber-500 text-white ring-1 ring-amber-500/40'
                      : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-300">📦 4-Album + Content</span>
                    <span className="text-[10px] font-extrabold text-amber-400">24 Cr</span>
                  </div>
                  <p className="text-[10px] text-zinc-400 mt-0.5">4 Angles + Copy + Boost Plan</p>
                </button>
              </div>

              <button
                type="button"
                onClick={handleGenerateShoot}
                disabled={isGenerating || !productPhoto}
                className={`w-full py-3.5 px-4 rounded-xl font-bold text-xs sm:text-sm tracking-wide flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xl ${
                  isGenerating || !productPhoto
                    ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                    : shootPackMode === 'album4'
                    ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-400 hover:from-amber-400 hover:to-orange-300 text-slate-950 shadow-amber-500/25 active:scale-[0.98]'
                    : 'bg-gradient-to-r from-teal-500 via-emerald-500 to-teal-400 hover:from-teal-400 hover:to-emerald-300 text-slate-950 shadow-teal-500/25 active:scale-[0.98]'
                }`}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                    <span className="font-myanmar">{generationStep} ({generationProgress}%)</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 fill-slate-950 shrink-0" />
                    <span className="font-myanmar">
                      {shootPackMode === 'album4'
                        ? 'ပုံ (၄) ပုံ + Content + Boost Strategy တစ်ခါတည်းထုတ်မည်'
                        : 'ပုံ + Content + Boost Strategy တစ်ခါတည်းထုတ်မည်'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-black/20 text-[10px] font-extrabold shrink-0">
                      {shootPackMode === 'album4' ? '24 Cr' : '8 Cr'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          /* ========================================================= */
          /* VIEW 2: DEDICATED RESULTS & LAUNCH BLUEPRINT SECTION      */
          /* ========================================================= */
          <div className="max-w-5xl mx-auto space-y-4">
            {/* Dedicated Results Top Navigation Header */}
            <div className="bg-[#0f1118] border border-zinc-800 rounded-2xl p-3 sm:p-4 shadow-xl flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveStudioView('editor');
                    setMobileView('controls');
                  }}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-zinc-900 hover:bg-zinc-800 text-teal-300 hover:text-white border border-zinc-700/80 flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>← Studio Setup (အချက်အလက် ပြင်ဆင်မည်)</span>
                </button>

                <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-900/60 border border-zinc-800 text-xs text-zinc-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-myanmar truncate max-w-[220px]">{posterHeadline || productPhotoName || 'Product Ad Campaign'}</span>
                </div>
              </div>

              {/* Segmented output tabs */}
              <div className="grid grid-cols-3 gap-1 bg-black/60 p-1 rounded-xl border border-zinc-800 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setOutputTab('poster')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    outputTab === 'poster'
                      ? 'bg-teal-500 text-slate-950 shadow-sm'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Ad Poster</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOutputTab('content')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    outputTab === 'content'
                      ? 'bg-teal-500 text-slate-950 shadow-sm'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Content (၄)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOutputTab('strategy')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    outputTab === 'strategy'
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Megaphone className="w-3.5 h-3.5" />
                  <span>Boosting</span>
                </button>
              </div>

              {/* Regenerate Action */}
              <button
                type="button"
                onClick={handleGenerateShoot}
                disabled={isGenerating || !productPhoto}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 shadow-md transition-all cursor-pointer disabled:opacity-50"
              >
                {isGenerating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
                )}
                <span>နောက်တစ်ကြိမ် ထုတ်မည်</span>
              </button>
            </div>

            {/* If Generating: Progress banner */}
            {isGenerating && (
              <div className="bg-[#0f1118] border border-teal-500/40 rounded-2xl p-4 shadow-xl space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-teal-400" />
                    <span className="font-bold text-white">{generationStep}</span>
                  </div>
                  <span className="font-mono font-bold text-teal-300">{generationProgress}%</span>
                </div>
                <div className="w-full bg-zinc-800 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-teal-400 to-emerald-400 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${generationProgress}%` }}
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[10px] text-zinc-400 font-myanmar">
                  <span className={activePipelineStep >= 1 ? 'text-teal-300 font-bold' : ''}>1. Background & Label Lock</span>
                  <span className={activePipelineStep >= 2 ? 'text-teal-300 font-bold' : ''}>2. Flux.1 Dev Lighting</span>
                  <span className={activePipelineStep >= 3 ? 'text-teal-300 font-bold' : ''}>3. OpenRouter 4x Copy</span>
                  <span className={activePipelineStep >= 4 ? 'text-teal-300 font-bold' : ''}>4. Unicode Overlay Synthesis</span>
                </div>
              </div>
            )}

            {/* TAB 1: MYANMAR UNICODE COMPOSITION CANVAS */}
            {outputTab === 'poster' && (
              <div className="bg-[#0f1118] border border-zinc-800 rounded-2xl p-4 sm:p-5 shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[460px] sm:min-h-[540px]">
                <div className="flex flex-wrap items-center justify-between pb-3 border-b border-zinc-800/80 gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-teal-400 animate-pulse" />
                    <h3 className="text-sm font-bold text-white tracking-tight">
                      Myanmar Unicode Composition Canvas ({aspectRatio})
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setDeckStep('poster');
                        setMobileView('controls');
                      }}
                      className="px-2.5 py-1 rounded-lg text-xs font-bold bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 flex items-center gap-1 cursor-pointer"
                    >
                      <Sliders className="w-3 h-3 text-teal-400" />
                      <span>Customize Text</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setEnableAdOverlay(!enableAdOverlay)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer border transition-all ${
                        enableAdOverlay
                          ? 'bg-amber-500/20 border-amber-500/60 text-amber-300'
                          : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <Tag className="w-3 h-3" />
                      <span>{enableAdOverlay ? 'Overlay: ON' : 'Overlay: OFF'}</span>
                    </button>

                    {generatedImage && (
                      <div className="flex items-center gap-1 bg-black/50 p-1 rounded-lg border border-zinc-800">
                        <button
                          type="button"
                          onClick={() => setViewMode('result')}
                          className={`px-2 py-1 rounded text-xs font-semibold cursor-pointer ${
                            viewMode === 'result' ? 'bg-teal-500 text-slate-950' : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          Ad Poster
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewMode('split')}
                          className={`px-2 py-1 rounded text-xs font-semibold cursor-pointer ${
                            viewMode === 'split' ? 'bg-teal-500 text-slate-950' : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          Split
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewMode('original')}
                          className={`px-2 py-1 rounded text-xs font-semibold cursor-pointer ${
                            viewMode === 'original' ? 'bg-teal-500 text-slate-950' : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          Raw
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {generatedImages.length > 1 && (
                  <div className="pt-3 flex items-center gap-2 overflow-x-auto pb-1">
                    {generatedImages.map((imgItem, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveImageIndex(idx)}
                        className={`flex items-center gap-2 p-1.5 pr-3 rounded-xl border cursor-pointer shrink-0 transition-all ${
                          activeImageIndex === idx
                            ? 'bg-teal-500/20 border-teal-400 text-white font-bold'
                            : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                        }`}
                      >
                        <img src={imgItem.url} alt={imgItem.label} className="w-8 h-8 rounded-lg object-cover" />
                        <span className="text-xs">{imgItem.label}</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* MAIN STAGE CONTENT */}
                <div className="py-4 flex-1 flex items-center justify-center">
                  {/* STATE A: 4-STEP PIPELINE PROGRESS & SKELETON */}
                  {isGenerating && (
                    <div className="w-full max-w-md py-8 flex flex-col items-center justify-center space-y-5">
                      <div className="relative w-20 h-20">
                        <div className="absolute inset-0 rounded-full border-4 border-teal-500/20 animate-ping" />
                        <div className="w-20 h-20 rounded-full border-4 border-teal-500 border-t-transparent animate-spin flex items-center justify-center">
                          <ShoppingBag className="w-7 h-7 text-teal-400 animate-pulse" />
                        </div>
                      </div>

                      <div className="w-full space-y-2">
                        <div className="flex justify-between text-xs font-bold text-teal-300">
                          <span>{generationStep}</span>
                          <span>{generationProgress}%</span>
                        </div>
                        <div className="w-full bg-zinc-800 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-teal-500 to-emerald-400 h-full rounded-full transition-all duration-300"
                            style={{ width: `${generationProgress}%` }}
                          />
                        </div>
                      </div>

                      {/* 4-Step Pipeline Checklist */}
                      <div className="w-full bg-black/50 border border-zinc-800 rounded-xl p-3.5 space-y-2.5 text-left">
                        {PIPELINE_STEPS.map(s => {
                          const isDone = activePipelineStep > s.id;
                          const isCurrent = activePipelineStep === s.id;
                          return (
                            <div key={s.id} className="flex items-center gap-2.5 text-xs">
                              <div
                                className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                                  isDone
                                    ? 'bg-emerald-500 text-slate-950'
                                    : isCurrent
                                    ? 'bg-teal-500/30 border border-teal-400 text-teal-300 animate-pulse'
                                    : 'bg-zinc-800 text-zinc-500'
                                }`}
                              >
                                {isDone ? '✓' : s.id}
                              </div>
                              <div className="min-w-0">
                                <p className={`font-bold truncate ${isCurrent ? 'text-white' : isDone ? 'text-emerald-300' : 'text-zinc-500'}`}>
                                  {s.titleEn}
                                </p>
                                <p className="font-myanmar text-[10px] text-zinc-400 truncate">{s.titleMm}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* STATE B: GENERATED RESULT WITH NATIVE MYANMAR UNICODE OVERLAY */}
                  {!isGenerating && generatedImage && productPhoto && (
                    <div className="w-full max-w-lg mx-auto space-y-3">
                      <div
                        ref={sliderContainerRef}
                        onMouseMove={handleMouseMove}
                        onTouchMove={handleTouchMove}
                        onMouseUp={() => setIsDraggingSlider(false)}
                        onTouchEnd={() => setIsDraggingSlider(false)}
                        className="relative aspect-[4/5] w-full rounded-2xl overflow-hidden border-2 border-teal-500/60 shadow-2xl select-none bg-black"
                      >
                        {viewMode === 'original' && (
                          <img src={productPhoto} alt="Original Product" className="w-full h-full object-cover" />
                        )}

                        {viewMode === 'result' && (
                          <div className="relative w-full h-full">
                            <img src={generatedImage} alt="AI Commercial Shoot" className="w-full h-full object-cover" />
                            {renderMyanmarUnicodeOverlay()}
                          </div>
                        )}

                        {viewMode === 'split' && (
                          <>
                            <img
                              src={generatedImage}
                              alt="AI Commercial Output"
                              className="absolute inset-0 w-full h-full object-cover"
                            />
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
                            </div>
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
                            <div className="absolute top-3 left-3 px-2 py-1 rounded-md bg-black/70 text-[10px] font-bold text-white">
                              Raw Asset
                            </div>
                            <div className="absolute top-3 right-3 px-2 py-1 rounded-md bg-teal-500 text-[10px] font-extrabold text-slate-950">
                              AI Studio
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  )}

                  {/* STATE C: IDLE LIVE INTERACTIVE MYANMAR UNICODE PREVIEW */}
                  {!isGenerating && !generatedImage && (
                    <div className="w-full max-w-md py-4 text-center space-y-4">
                      <div className="relative aspect-[4/5] w-64 sm:w-68 mx-auto rounded-2xl overflow-hidden border border-zinc-800 shadow-2xl group">
                        <img
                          src={productPhoto || selectedBackdrop.previewUrl}
                          alt={selectedBackdrop.nameEn}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        {renderMyanmarUnicodeOverlay()}
                      </div>

                      <div className="space-y-1">
                        <p className="font-myanmar text-xs font-bold text-amber-300">
                          🎯 ရည်ရွယ်ချက်: {currentGoalObj.labelMm} ({currentAudienceObj.labelMm})
                        </p>
                        <p className="font-myanmar text-xs text-zinc-400">
                          Studio Setup တွင် ပစ္စည်းပုံနှင့် ဈေးနှုန်းထည့်ပြီး ထုတ်လုပ်လိုက်ပါက ပုံ + Content + Boost Plan တစ်ပြိုင်နက် ထွက်လာပါမည်။
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* BOTTOM DOWNLOAD & ACTION TOOLBAR */}
                {generatedImage && (
                  <div className="pt-3 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDownload(true)}
                        className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-teal-400 hover:from-amber-400 hover:to-teal-300 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow-md cursor-pointer active:scale-95 transition-all"
                      >
                        <Download className="w-3.5 h-3.5 stroke-[2.5]" />
                        <span>Download Ad Poster (+Price Tag)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDownload(false)}
                        className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold text-xs flex items-center gap-1.5 border border-zinc-700 cursor-pointer active:scale-95 transition-all"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Clean Photo</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      {onNavigateToPhotoStudio && (
                        <button
                          type="button"
                          onClick={() => onNavigateToPhotoStudio(selectedBackdrop.promptCue, generatedImage)}
                          className="px-3 py-2 rounded-xl bg-purple-950/60 hover:bg-purple-900/80 border border-purple-500/40 text-purple-300 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <Wand2 className="w-3.5 h-3.5 text-purple-400" />
                          <span>Pro Remix</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleGenerateShoot}
                        disabled={isGenerating}
                        className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-xs flex items-center gap-1.5 border border-zinc-700 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Re-Roll</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* QUICK ACCESS BOTTOM BANNER TO CONTENT & STRATEGY */}
                <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-zinc-800/80">
                  <button
                    type="button"
                    onClick={() => setOutputTab('content')}
                    className="p-2 sm:p-2.5 rounded-xl bg-teal-950/40 hover:bg-teal-900/40 border border-teal-500/30 text-left transition-all group cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-teal-300 font-bold text-xs">
                      <span className="flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5" />
                        <span>မြန်မာ Content ကြည့်မည်</span>
                      </span>
                      <span className="text-[10px] opacity-70 group-hover:translate-x-0.5 transition-transform">→</span>
                    </div>
                    <p className="font-myanmar text-[10px] text-zinc-400 mt-1 line-clamp-1">
                      {aiCampaignData?.promoPost ? 'FB Promo Post & TikTok Script အသင့်ဖြစ်ပါပြီ' : 'FB Post, TikTok Script & Auto-Reply'}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOutputTab('strategy')}
                    className="p-2 sm:p-2.5 rounded-xl bg-amber-950/40 hover:bg-amber-900/40 border border-amber-500/30 text-left transition-all group cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-amber-300 font-bold text-xs">
                      <span className="flex items-center gap-1.5">
                        <Megaphone className="w-3.5 h-3.5" />
                        <span>Boost Plan ကြည့်မည်</span>
                      </span>
                      <span className="text-[10px] opacity-70 group-hover:translate-x-0.5 transition-transform">→</span>
                    </div>
                    <p className="font-myanmar text-[10px] text-zinc-400 mt-1 line-clamp-1">
                      Target Audience, Budget Split & Best Time
                    </p>
                  </button>
                </div>
              </div>
            )}

            {/* TAB 2: BURMESE MARKETING CONTENT SUITE */}
            {outputTab === 'content' && (
              <div className="bg-[#0f1118] border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-teal-400" />
                    <h3 className="text-sm font-bold text-white">
                      တစ်ပါတည်း ထုတ်ပေးထားသော မြန်မာ Content (၄) မျိုး
                    </h3>
                    {aiCampaignData?.provider && (
                      <span className="px-2 py-0.5 rounded bg-teal-500/15 text-teal-300 text-[10px] font-bold">
                        {aiCampaignData.provider}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleCopySalesCaption}
                    className="px-3.5 py-1.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95 transition-all"
                  >
                    {copiedCaption ? <CheckCheck className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCaption ? 'Copied Content!' : '1-Click Copy Content (🇲🇲)'}</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 border-b border-zinc-800 pb-2.5">
                  {[
                    { id: 'promo', label: '🔥 FB Promo Post' },
                    { id: 'story', label: '✨ Storytelling' },
                    { id: 'tiktok', label: '🎬 TikTok Script' },
                    { id: 'autoreply', label: '💬 Auto-Reply & Pin' },
                  ].map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCopyStyleTab(tab.id as any)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                        copyStyleTab === tab.id
                          ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40'
                          : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {isGenerating ? (
                  <div className="space-y-2.5 p-4 rounded-xl bg-black/40 border border-zinc-800 animate-pulse">
                    <div className="h-3.5 bg-zinc-800 rounded w-3/4" />
                    <div className="h-3 bg-zinc-800 rounded w-1/2" />
                    <div className="h-3 bg-zinc-800 rounded w-5/6" />
                    <div className="h-3 bg-zinc-800 rounded w-2/3" />
                  </div>
                ) : (
                  <pre className="w-full p-3.5 rounded-xl bg-black/50 border border-zinc-800/90 font-myanmar text-xs text-zinc-200 whitespace-pre-wrap leading-relaxed max-h-[380px] overflow-y-auto">
                    {getGeneratedCopyText()}
                  </pre>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80">
                  <button
                    type="button"
                    onClick={() => setOutputTab('poster')}
                    className="text-xs font-bold text-teal-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>← Ad Poster သို့ပြန်သွားမည်</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOutputTab('strategy')}
                    className="text-xs font-bold text-amber-300 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>Boosting Blueprint ကြည့်မည် →</span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB 3: COMPLETE FACEBOOK & TIKTOK BOOSTING STRATEGY BLUEPRINT */}
            {outputTab === 'strategy' && (
              <div className="bg-gradient-to-br from-amber-950/20 via-[#0f1118] to-teal-950/20 border border-amber-500/30 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Megaphone className="w-4 h-4 text-amber-400" />
                    <h3 className="text-sm font-bold text-white">
                      Facebook & TikTok Boosting Strategy Blueprint (Boosting လမ်းညွှန်ချက်)
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyStrategyBlueprint}
                    className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
                  >
                    {copiedStrategy ? <CheckCheck className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedStrategy ? 'Copied Strategy!' : 'Copy Boost Blueprint'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl bg-black/50 border border-zinc-800 space-y-2">
                    <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold">
                      <Target className="w-3.5 h-3.5" />
                      <span>1. Campaign Objective</span>
                    </div>
                    <p className="text-xs font-extrabold text-white">{currentGoalObj.fbObjective}</p>
                    <p className="font-myanmar text-[11px] text-zinc-400 leading-relaxed">
                      {currentGoalObj.conversionTipMm}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-black/50 border border-zinc-800 space-y-2">
                    <div className="flex items-center gap-1.5 text-teal-400 text-xs font-bold">
                      <Users className="w-3.5 h-3.5" />
                      <span>2. Audience & Interests</span>
                    </div>
                    <div className="font-myanmar text-[11px] text-zinc-300 space-y-1">
                      <p><strong className="text-white">Age/Gender:</strong> {currentAudienceObj.ageRange} • {currentAudienceObj.gender}</p>
                      <p><strong className="text-white">Locations:</strong> {currentAudienceObj.locations}</p>
                    </div>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {currentAudienceObj.fbInterests.map(interest => (
                        <span
                          key={interest}
                          className="px-2 py-0.5 rounded bg-teal-950/70 border border-teal-500/30 text-[10px] text-teal-300 font-semibold"
                        >
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-black/50 border border-zinc-800 space-y-2">
                    <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-bold">
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>3. Budget & ROI Forecast</span>
                    </div>
                    <div className="font-myanmar text-[11px] text-zinc-300 space-y-1">
                      <p><strong className="text-emerald-300">{currentBudgetObj.label}</strong> ({currentBudgetObj.mmkEquiv}) • {currentBudgetObj.duration}</p>
                      <p><strong className="text-white">Est. Reach:</strong> {currentBudgetObj.estReach}</p>
                      <p><strong className="text-white">Est. CB Orders:</strong> {currentBudgetObj.estMessages}</p>
                      <p className="text-[10px] text-amber-300 pt-1">⏰ Best Time: 6:30 PM – 10:00 PM MMT</p>
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 font-myanmar text-xs text-amber-200 flex items-start gap-2.5">
                  <BarChart3 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong>Boosting အကြံပြုချက် - </strong> {currentBudgetObj.splitStrategy}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80">
                  <button
                    type="button"
                    onClick={() => setOutputTab('poster')}
                    className="text-xs font-bold text-teal-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>← Ad Poster သို့ပြန်သွားမည်</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOutputTab('content')}
                    className="text-xs font-bold text-teal-300 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>မြန်မာ Content (၄) ကြည့်မည် →</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ========== API KEY MANAGEMENT & TEST MODAL ========== */}
      {isApiKeysModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-[#12131a] border border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-zinc-800/80 flex items-center justify-between bg-zinc-950/60">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    Online Shop Studio API Keys & Test
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/40">
                      Live
                    </span>
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Test connection, configure, and rotate API keys directly from this studio.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsApiKeysModalOpen(false);
                  setEditingProvider(null);
                  setKeyNotice(null);
                }}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
              {/* Notice Banner */}
              {keyNotice && (
                <div
                  className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                    keyNotice.type === 'success'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                  }`}
                >
                  {keyNotice.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  )}
                  <span>{keyNotice.text}</span>
                </div>
              )}

              {/* Quick instructions in Burmese & English */}
              <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 text-xs text-zinc-300 space-y-1 font-myanmar">
                <div className="font-semibold text-teal-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Online Shop Studio တွင် အသုံးပြုသော AI ဝန်ဆောင်မှုများ</span>
                </div>
                <p className="text-zinc-400 leading-relaxed text-[11px]">
                  • <strong>Fal.ai (Flux.1)</strong>: Commercial Product Placement ပုံထုတ်ရန် သုံးပါသည်<br />
                  • <strong>OpenRouter / Gemini</strong>: မြန်မာစာ Facebook Ads Caption, TikTok Script နှင့် Auto-reply များ ရေးသားရန် သုံးပါသည်<br />
                  • <strong>Bria RMBG</strong>: ပစ္စည်းပုံ Background ဖြတ်ထုတ်ရန် သုံးပါသည်
                </p>
              </div>

              {/* Providers List */}
              <div className="space-y-3">
                {loadingApiKeys && apiProviders.length === 0 ? (
                  <div className="py-8 flex flex-col items-center justify-center gap-2 text-zinc-400">
                    <Loader2 className="w-6 h-6 animate-spin text-teal-400" />
                    <span className="text-xs">Loading provider configurations...</span>
                  </div>
                ) : (
                  ['fal_flux', 'openrouter', 'gemini', 'rmbg'].map((providerId) => {
                    const item = apiProviders.find(p => p.provider === providerId) || {
                      provider: providerId,
                      label:
                        providerId === 'fal_flux' ? 'Fal.ai Flux.1 Commercial Ad Engine' :
                        providerId === 'openrouter' ? 'OpenRouter LLM & Vision Router' :
                        providerId === 'gemini' ? 'Google Gemini AI Studio API' :
                        'Bria AI RMBG-1.4 Background Cutout',
                      isConfigured: false,
                      last4: '',
                      status: 'active',
                      updated_at: ''
                    };

                    const testResult = apiTestResults[providerId];
                    const isTesting = testingApiKey === providerId;
                    const isEditing = editingProvider === providerId;

                    return (
                      <div
                        key={providerId}
                        className={`p-4 rounded-xl border transition-all ${
                          item.isConfigured
                            ? 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700'
                            : 'bg-zinc-900/20 border-zinc-800/60'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-white">{item.label}</span>
                              {item.isConfigured ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                  Configured
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                                  Not Set
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-zinc-400 font-mono flex items-center gap-2">
                              <span>Key:</span>
                              {item.isConfigured ? (
                                <span className="text-zinc-300">•••• •••• •••• {item.last4}</span>
                              ) : (
                                <span className="text-zinc-500 italic">No key provided in .env</span>
                              )}
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleTestApiKey(providerId)}
                              disabled={isTesting}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-teal-300 hover:text-white border border-zinc-700/80 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                              title="Test API connectivity live"
                            >
                              {isTesting ? (
                                <>
                                  <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-400" />
                                  <span>Testing...</span>
                                </>
                              ) : (
                                <>
                                  <Zap className="w-3.5 h-3.5 text-teal-400" />
                                  <span>Test Key</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                if (isEditing) {
                                  setEditingProvider(null);
                                  setNewApiKeyInput('');
                                } else {
                                  setEditingProvider(providerId);
                                  setNewApiKeyInput('');
                                  setShowKeyInput(false);
                                }
                              }}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-500/15 hover:bg-teal-500/25 text-teal-300 border border-teal-500/30 transition-all flex items-center gap-1 cursor-pointer"
                            >
                              <RotateCw className="w-3 h-3 text-teal-400" />
                              <span>{isEditing ? 'Cancel' : 'Update'}</span>
                            </button>
                          </div>
                        </div>

                        {/* Test Result Message Box */}
                        {testResult && (
                          <div
                            className={`mt-3 p-2.5 rounded-lg text-xs border flex items-start gap-2 ${
                              testResult.ok
                                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                                : 'bg-rose-500/10 border-rose-500/25 text-rose-300'
                            }`}
                          >
                            {testResult.ok ? (
                              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            ) : (
                              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                            )}
                            <div className="font-mono text-[11px] break-all leading-relaxed">
                              {testResult.message}
                            </div>
                          </div>
                        )}

                        {/* Update / Rotate Form */}
                        {isEditing && (
                          <div className="mt-3 pt-3 border-t border-zinc-800/80 space-y-2">
                            <label className="text-[11px] font-medium text-zinc-300 block">
                              New Secret Key for {item.label}:
                            </label>
                            <div className="flex items-center gap-2">
                              <div className="relative flex-1">
                                <input
                                  type={showKeyInput ? 'text' : 'password'}
                                  value={newApiKeyInput}
                                  onChange={(e) => setNewApiKeyInput(e.target.value)}
                                  placeholder={`Paste new ${providerId} key...`}
                                  className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-teal-500 pr-8"
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowKeyInput(!showKeyInput)}
                                  className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200"
                                >
                                  {showKeyInput ? (
                                    <EyeOff className="w-3.5 h-3.5" />
                                  ) : (
                                    <Eye className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleSaveApiKey(providerId)}
                                disabled={savingKey || !newApiKeyInput.trim()}
                                className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-teal-500 hover:bg-teal-400 text-slate-950 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                              >
                                {savingKey ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Check className="w-3.5 h-3.5" />
                                )}
                                <span>Save & Test</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-zinc-800/80 bg-zinc-950/60 flex items-center justify-between">
              <button
                type="button"
                onClick={loadApiProviders}
                disabled={loadingApiKeys}
                className="px-3 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-white hover:bg-zinc-800 border border-zinc-800 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingApiKeys ? 'animate-spin' : ''}`} />
                <span>Refresh Status</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsApiKeysModalOpen(false);
                  setEditingProvider(null);
                  setKeyNotice(null);
                }}
                className="px-4 py-1.5 rounded-lg text-xs font-bold bg-zinc-800 hover:bg-zinc-700 text-white transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const OnlineShopProductStudio: React.FC<OnlineShopProductStudioProps> = (props) => (
  <ProductStudioErrorBoundary>
    <OnlineShopProductStudioInner {...props} />
  </ProductStudioErrorBoundary>
);
