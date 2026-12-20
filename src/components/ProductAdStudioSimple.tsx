import React, { useEffect, useRef, useState } from 'react';
import { QualityTierPill } from './QualityTierPill';
import { useQualityTier } from '../utils/qualityTier';
import { CentralAccountControl } from './CentralAccountBar';
import { getCentralAuthUrl } from '../utils/centralAuth';
import { analyzeBurmeseAdCopy } from '../utils/adCopyAnalyzer';
import {
  BRAND_PALETTES,
  POSTER_TEMPLATES,
  computeDiscountPercent,
  getTemplateMeta,
  renderAdPosterDataUrl,
  type PosterTemplateId
} from '../utils/adPosterRenderer';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Coins,
  Copy,
  Download,
  Eye,
  Image as ImageIcon,
  LayoutTemplate,
  Loader2,
  Maximize2,
  MessageCircle,
  Palette,
  RefreshCw,
  RotateCcw,
  Share2,
  Sparkles,
  ThumbsUp,
  Upload,
  Wand2,
  X
} from 'lucide-react';
import { FullscreenImageModal } from './FullscreenImageModal';
import { fetchWithTimeout } from '../utils/fetchWithTimeout';

export interface ProductAdStudioSimpleProps {
  onBackToPortal: () => void;
  onNavigateToPhotoStudio?: (prompt: string, photo?: string) => void;
}

interface AdStyleOption {
  id: string;
  label: string;
  labelMm: string;
  category: string;
  promptCue: string;
}

interface AdAngle {
  id: 'pas' | 'review' | 'offer';
  label: string;
  posterHeadlineMm: string;
  hookLineMm: string;
  fullPostMm: string;
}

interface CarouselSlide {
  slide: number;
  title: string;
  headlineMm: string;
  bodyMm: string;
}

interface ThreeDayPost {
  day: number;
  goal: string;
  bestTime: string;
  postMm: string;
}

interface CampaignPack {
  detectedProductDetailsMm?: string;
  promoTagMm?: string;
  benefitChipsMm?: string[];
  angles: AdAngle[];
  carouselSlidesMm?: CarouselSlide[];
  commentReplyMm?: string;
  tiktokScriptMm: string;
  inboxCloserMm: string;
  educationalTipMm?: string;
  engagementPostMm?: string;
  threeDayPlanMm?: ThreeDayPost[];
}

const AD_STYLES: AdStyleOption[] = [
  {
    id: 'behance_3d_splash',
    label: '3D Splash & Burst',
    labelMm: '3D Splash ကြော်ငြာ',
    category: 'product',
    promptCue:
      'award-winning Behance 3D commercial social media ad poster, hero product dynamically levitating at a slight confident tilt, dramatic crystal-clear high-speed liquid splash and matching botanical/ingredient droplets bursting around the product, vibrant radial brand-color spotlight backdrop, studio rim light glow, crisp glass caustics and specular highlights'
  },
  {
    id: 'behance_3d_typo',
    label: '3D Depth Poster',
    labelMm: '3D ဂရပ်ဖစ် Poster',
    category: 'product',
    promptCue:
      'high-impact Behance social media campaign poster, floating 3D geometric plinths and glossy translucent glass rings orbiting the hero product, energetic studio spotlight beam from behind, layered foreground/midground depth, rich vibrant commercial color grading'
  },
  {
    id: 'behance_color_block',
    label: 'Vibrant Color-Block',
    labelMm: 'အရောင်တောက် Promo',
    category: 'product',
    promptCue:
      'modern agency social media graphic design poster, bold vibrant color-blocked geometric 3D studio stage with sleek pedestals, floating 3D matte spheres and diagonal accent arches, punchy commercial strobe lighting, razor-sharp crisp contact shadows, high-CTR Instagram/Facebook ad aesthetic'
  },
  {
    id: 'luxury_gold_ray',
    label: 'Luxury Gold Ray',
    labelMm: 'Luxury ရွှေရောင်အလင်း',
    category: 'product',
    promptCue:
      'ultra-luxury Behance commercial campaign poster on deep obsidian velvet backdrop, dramatic volumetric champagne-gold sunlight rays cutting diagonally behind the product, glossy dark mirror podium with crisp reflections, subtle floating golden bokeh dust particles'
  },
  {
    id: 'food_cafe_explosion',
    label: 'Food & Cafe Splash',
    labelMm: 'အစားအသောက် Splash',
    category: 'food',
    promptCue:
      'mouthwatering commercial social media food & beverage poster, high-speed action shot with dynamic flying fresh ingredients, appetizing splash droplets and warm aromatic glow, rich saturated warm backdrop gradient, dramatic rim lighting'
  },
  {
    id: 'fashion_editorial',
    label: 'Fashion Editorial',
    labelMm: 'ဖက်ရှင် မဂ္ဂဇင်း',
    category: 'fashion',
    promptCue:
      'bold modern Behance fashion & streetwear social media campaign poster, natural Burmese model wearing or showcasing the exact product with confident editorial posture, dynamic graphic studio backdrop with dramatic rim lighting and magazine-cover polish'
  }
];

const BUYER_MOMENTS = [
  'Daily office wear',
  'Wedding / special event',
  'Gift for loved ones',
  'Hot Yangon weather / skincare'
];

const TRUST_GUARANTEES = [
  'ဖွင့်စစ်ပြီးမှငွေရှင်း (Open-Box COD)',
  'မူရင်း ၁၀၀% အာမခံ',
  'ရန်ကုန် အခမဲ့ပို့ဆောင်ပေး',
  'Size မတော် ပြန်လဲပေး'
];

const TONES = [
  { id: 'spoken_friendly', label: 'Spoken Friendly' },
  { id: 'luxury_brand', label: 'Luxury Editorial' },
  { id: 'flash_sale', label: 'Flash Offer' }
] as const;

const RATIOS = [
  { id: '4:5', label: '4:5 FB Post' },
  { id: '1:1', label: '1:1 Feed' },
  { id: '9:16', label: '9:16 Story' }
] as const;

const BRAND_STYLE_PRESETS = [
  {
    id: 'clean_ivory',
    label: 'Clean Ivory',
    swatch: '#f5f2ec',
    cue: 'Pure warm ivory & soft travertine stone palette, airy diffused morning studio daylight, generous clean negative space for Myanmar price typography'
  },
  {
    id: 'warm_daylight',
    label: 'Warm Daylight',
    swatch: '#efe2ce',
    cue: 'Sun-dappled warm wood & natural beige linen surface, golden afternoon window sunlight with soft organic leaf shadows'
  },
  {
    id: 'luxury_dark_gold',
    label: 'Luxury Dark Gold',
    swatch: '#272a30',
    cue: 'Deep charcoal slate & brushed champagne-gold accents, dramatic sculpted studio rim lighting, crisp highlights on packaging'
  },
  {
    id: 'fresh_pastel',
    label: 'Fresh Pastel',
    swatch: '#e5f0ec',
    cue: 'Soft cool alabaster & delicate sage pastel backdrop, bright crisp high-key commercial softbox lighting'
  }
] as const;

const LS_BRAND_STYLE_KEY = 'infinity_brand_style_id';
const LS_BRAND_RULE_KEY = 'infinity_brand_custom_rule';
const LS_SHOP_NAME_KEY = 'showcare_ad_shop_name';
const LS_SHOP_CONTACT_KEY = 'showcare_ad_shop_contact';
const LS_BRAND_PALETTE_KEY = 'showcare_ad_palette_id';
const LS_SHOP_LOGO_KEY = 'showcare_ad_shop_logo';
const LS_BRAND_VOICE_KEY = 'showcare_ad_brand_voice';
const LS_FIXED_FOOTER_KEY = 'showcare_ad_fixed_footer';

const BRAND_VOICES = [
  { id: 'friendly_female', label: 'Female Shop (ရှင့်/နော်)' },
  { id: 'friendly_male', label: 'Male Shop (ခင်ဗျာ)' },
  { id: 'luxury_editorial', label: 'Luxury Neutral' },
  { id: 'energetic_shop', label: 'Live-Sale Energy' }
] as const;

type BrandVoiceId = (typeof BRAND_VOICES)[number]['id'];
type ContentMode = 'sales_copy' | 'page_content';
type OutputTab =
  | 'pas'
  | 'review'
  | 'offer'
  | 'carousel'
  | 'tiktok'
  | 'inbox'
  | 'edu_tip'
  | 'engagement'
  | 'three_day';
type PolishActionId = 'shorter' | 'spoken_burmese' | 'stronger_urgency' | 'upgrade_claude';
type PreviewMode = 'poster' | 'facebook';

export const ProductAdStudioSimple: React.FC<ProductAdStudioSimpleProps> = ({
  onBackToPortal,
  onNavigateToPhotoStudio
}) => {
  const [qualityTier, setQualityTier, tierMeta] = useQualityTier();
  const [livePricing, setLivePricing] = useState<{ image1kCost: number; image2kCost: number }>({
    image1kCost: 5,
    image2kCost: 10
  });

  // Core inputs
  const [productPhoto, setProductPhoto] = useState<string | null>(null);
  const [productName, setProductName] = useState<string>('');
  const [priceMmk, setPriceMmk] = useState<string>('');
  const [oldPriceMmk, setOldPriceMmk] = useState<string>('');
  const [shopName, setShopName] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(LS_SHOP_NAME_KEY) || '';
      return saved === 'My Yangon Shop' ? '' : saved;
    } catch {
      return '';
    }
  });
  const [contactLine, setContactLine] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(LS_SHOP_CONTACT_KEY) || '';
      return saved.includes('09-XXX-XXX-XXX') ? '' : saved;
    } catch {
      return '';
    }
  });
  const [shopLogo, setShopLogo] = useState<string | null>(() => {
    try {
      return localStorage.getItem(LS_SHOP_LOGO_KEY) || null;
    } catch {
      return null;
    }
  });

  const [buyerSituation, setBuyerSituation] = useState<string>('');
  const [selectedTrust, setSelectedTrust] = useState<string[]>([TRUST_GUARANTEES[0]]);
  const [tone, setTone] = useState<'spoken_friendly' | 'luxury_brand' | 'flash_sale'>('spoken_friendly');
  const [brandVoice, setBrandVoice] = useState<BrandVoiceId>(() => {
    try {
      const saved = localStorage.getItem(LS_BRAND_VOICE_KEY) as BrandVoiceId | null;
      return saved && BRAND_VOICES.some(v => v.id === saved) ? saved : 'friendly_female';
    } catch {
      return 'friendly_female';
    }
  });
  const [fixedFooter, setFixedFooter] = useState<string>(() => {
    try {
      return localStorage.getItem(LS_FIXED_FOOTER_KEY) || '';
    } catch {
      return '';
    }
  });
  const [contentMode, setContentMode] = useState<ContentMode>('sales_copy');
  const [polishingAction, setPolishingAction] = useState<PolishActionId | null>(null);
  const [selectedStyleId, setSelectedStyleId] = useState<string>(AD_STYLES[0].id);

  // Graphic Design Template & Brand Kit states (Default to Behance Floating 3D — zero chunky boxes!)
  const [posterTemplateId, setPosterTemplateId] = useState<PosterTemplateId>('behance_floating');
  const [pureAiGraphicPoster, setPureAiGraphicPoster] = useState<boolean>(false);
  const [paletteId, setPaletteId] = useState<string>(() => {
    try {
      return localStorage.getItem(LS_BRAND_PALETTE_KEY) || BRAND_PALETTES[0].id;
    } catch {
      return BRAND_PALETTES[0].id;
    }
  });
  const [customPrimaryColor, setCustomPrimaryColor] = useState<string>('');
  const [customPosterHeadline, setCustomPosterHeadline] = useState<string>('');
  const [promoTag, setPromoTag] = useState<string>('');
  const [benefitChips, setBenefitChips] = useState<string[]>(['', '', '']);

  const [brandStyleId, setBrandStyleId] = useState<string>(() => {
    try {
      return localStorage.getItem(LS_BRAND_STYLE_KEY) || 'clean_ivory';
    } catch {
      return 'clean_ivory';
    }
  });
  const [customBrandRule, setCustomBrandRule] = useState<string>(() => {
    try {
      return localStorage.getItem(LS_BRAND_RULE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [aspectRatio, setAspectRatio] = useState<string>('4:5');
  const [showPriceOverlay, setShowPriceOverlay] = useState<boolean>(true);
  const [previewMode, setPreviewMode] = useState<PreviewMode>('poster');

  // Results & WYSIWYG Canvas Preview state
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [renderedPosterUrl, setRenderedPosterUrl] = useState<string | null>(null);
  const [isRenderingPoster, setIsRenderingPoster] = useState<boolean>(false);
  const [generatedPrompt, setGeneratedPrompt] = useState<string>('');
  const [campaignPack, setCampaignPack] = useState<CampaignPack | null>(null);
  const [activeTab, setActiveTab] = useState<OutputTab>('pas');
  const [editedTextMap, setEditedTextMap] = useState<Record<string, string>>({});
  const [fbExpanded, setFbExpanded] = useState<boolean>(false);
  const [providerBadge, setProviderBadge] = useState<string>('');

  const [isGeneratingCopy, setIsGeneratingCopy] = useState<boolean>(false);
  const [isGeneratingPhoto, setIsGeneratingPhoto] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [fullscreenOpen, setFullscreenOpen] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const activeStyle = AD_STYLES.find(s => s.id === selectedStyleId) || AD_STYLES[0];
  const activeBrandPreset = BRAND_STYLE_PRESETS.find(b => b.id === brandStyleId) || BRAND_STYLE_PRESETS[0];
  const activePalette = BRAND_PALETTES.find(p => p.id === paletteId) || BRAND_PALETTES[0];
  const activeTemplate = getTemplateMeta(posterTemplateId);
  const effectivePrimaryColor = customPrimaryColor || activePalette.primary;
  const discountPct = computeDiscountPercent(oldPriceMmk, priceMmk);

  const photoCreditCost = tierMeta.isPro ? livePricing.image2kCost : livePricing.image1kCost;
  const copyCreditCost = 2;

  // Fetch live credit pricing from Central Hub (:4000)
  useEffect(() => {
    let active = true;
    fetchWithTimeout(`${getCentralAuthUrl()}/api/public/settings`, { timeoutMs: 8_000, autoOpenLogin: false })
      .then(r => (r.ok ? r.json() : null))
      .then(d => {
        if (!active || !d?.settings) return;
        setLivePricing({
          image1kCost: typeof d.settings.image1kCost === 'number' ? d.settings.image1kCost : 5,
          image2kCost: typeof d.settings.image2kCost === 'number' ? d.settings.image2kCost : 10
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const persistShopName = (val: string) => {
    setShopName(val);
    try {
      localStorage.setItem(LS_SHOP_NAME_KEY, val);
    } catch {}
  };

  const persistContactLine = (val: string) => {
    setContactLine(val);
    try {
      localStorage.setItem(LS_SHOP_CONTACT_KEY, val);
    } catch {}
  };

  const selectPalette = (id: string) => {
    setPaletteId(id);
    setCustomPrimaryColor('');
    try {
      localStorage.setItem(LS_BRAND_PALETTE_KEY, id);
    } catch {}
  };

  const selectBrandStyle = (id: string) => {
    setBrandStyleId(id);
    try {
      localStorage.setItem(LS_BRAND_STYLE_KEY, id);
    } catch {}
  };

  const updateCustomBrandRule = (val: string) => {
    setCustomBrandRule(val);
    try {
      localStorage.setItem(LS_BRAND_RULE_KEY, val);
    } catch {}
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      if (typeof ev.target?.result === 'string') {
        setProductPhoto(ev.target.result);
        // Never stamp raw camera/AI filenames (IMG_*, Gemini_Generated_Image_*, Screenshot_*, hex hashes) as product name!
        const rawBase = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
        const isJunkFilename =
          /^(img|dsc|pxl|screenshot|screen shot|photo|image|whatsapp|viber|gemini generated|chatgpt|unnamed|download|media)\b/i.test(rawBase) ||
          /[0-9a-f]{8,}/i.test(rawBase) ||
          /\d{6,}/.test(rawBase);
        if (!productName && rawBase && !isJunkFilename) {
          setProductName(rawBase);
        }
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      if (typeof ev.target?.result === 'string') {
        setShopLogo(ev.target.result);
        try {
          localStorage.setItem(LS_SHOP_LOGO_KEY, ev.target.result);
        } catch {}
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const clearShopLogo = () => {
    setShopLogo(null);
    try {
      localStorage.removeItem(LS_SHOP_LOGO_KEY);
    } catch {}
  };

  const toggleTrust = (item: string) => {
    setSelectedTrust(prev =>
      prev.includes(item) ? prev.filter(x => x !== item) : [...prev, item]
    );
  };

  const updateBenefitChip = (idx: number, val: string) => {
    setBenefitChips(prev => {
      const next = [...prev];
      while (next.length < 3) next.push('');
      next[idx] = val;
      return next;
    });
  };

  const handleReset = () => {
    setProductPhoto(null);
    setProductName('');
    setPriceMmk('');
    setOldPriceMmk('');
    setBuyerSituation('');
    setCustomPosterHeadline('');
    setPromoTag('');
    setBenefitChips(['', '', '']);
    setSelectedTrust([TRUST_GUARANTEES[0]]);
    setTone('spoken_friendly');
    setGeneratedImage(null);
    setRenderedPosterUrl(null);
    setCampaignPack(null);
    setEditedTextMap({});
    setErrorMsg(null);
    setProviderBadge('');
  };

  const buildAdPrompt = () => {
    const subjectName = productName.trim() || 'the exact hero product from the uploaded reference photo';
    const brandHexHint = `Harmonize the poster's radial glow, 3D graphic accents, and lighting color story with brand color ${effectivePrimaryColor} and highlight accent ${activePalette.accent}.`;

    if (pureAiGraphicPoster) {
      const englishTitle = productName.trim() || 'PREMIUM EDITION';
      const promoLine = discountPct ? `${discountPct}% OFF` : promoTag.trim() || 'NEW ARRIVAL';
      return `Award-winning Behance professional social media advertising poster design for ${subjectName}. Preserve 100% exact product shape, packaging, colors, and logo from Reference Photo #1 with zero distortion. Style: ${activeStyle.promptCue}. ${brandHexHint} INTEGRATED GRAPHIC DESIGN: Weave massive bold geometric sans-serif English display typography ("${englishTitle.toUpperCase()}") layered BEHIND the 3D hero product for real magazine depth, paired with a crisp modern "${promoLine}" graphic badge${priceMmk.trim() ? ` and clean "${priceMmk.trim()}" price tag` : ''}. Finished like a top Behance C4D + Photoshop commercial agency poster, tack-sharp commercial clarity --ar ${aspectRatio}`;
    }

    return `Award-winning Behance commercial social media advertising poster background & hero shot for ${subjectName}. Preserve 100% exact product shape, colors, logo, packaging label, and proportions from Reference Photo #1 with zero distortion. Style: ${activeStyle.promptCue}. ${brandHexHint} Brand Mood (${activeBrandPreset.label}): ${activeBrandPreset.cue}.${
      customBrandRule.trim() ? ` Custom Brand Note: ${customBrandRule.trim()}.` : ''
    }${
      buyerSituation.trim() ? ` Audience context: ${buyerSituation.trim()}.` : ''
    } Graphic Layout Space: ${activeTemplate.negativeSpaceCue} Do NOT render random garbled text in the background; keep top/bottom negative space richly lit and clean for crisp floating Myanmar typography. Shot with Octane/C4D commercial studio lighting quality, tack-sharp product clarity, dramatic rim light --ar ${aspectRatio}`;
  };

  const runVisionCopyEngine = async () => {
    setIsGeneratingCopy(true);
    try {
      const res = await fetchWithTimeout('/api/shop-studio/generate-campaign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        timeoutMs: 60_000,
        body: JSON.stringify({
          productName: productName.trim() || 'Featured Product',
          price: priceMmk.trim(),
          oldPrice: oldPriceMmk.trim(),
          badge: promoTag.trim() || (discountPct ? `-${discountPct}% OFF` : ''),
          shopName: shopName.trim(),
          shopFooter: contactLine.trim(),
          category: activeStyle.category,
          buyerSituation: buyerSituation.trim(),
          trustGuarantees: selectedTrust,
          tone,
          brandVoice,
          fixedFooter: fixedFooter.trim(),
          qualityTier,
          productImageDataUrl: productPhoto || ''
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.campaign) {
        throw new Error(data.notice || data.error || 'Could not generate Vision ad copy.');
      }

      const c = data.campaign;
      const angles: AdAngle[] =
        Array.isArray(c.angles) && c.angles.length > 0
          ? c.angles
          : [
              {
                id: 'pas',
                label: 'Problem → Solution',
                posterHeadlineMm: productName || 'အထူးရောင်းချပေးနေပြီ',
                hookLineMm: (c.promoPost || '').split('\n')[0] || '',
                fullPostMm: c.promoPost || ''
              }
            ];

      setCampaignPack({
        detectedProductDetailsMm: c.detectedProductDetailsMm,
        promoTagMm: c.promoTagMm,
        benefitChipsMm: Array.isArray(c.benefitChipsMm) ? c.benefitChipsMm : [],
        angles,
        carouselSlidesMm: Array.isArray(c.carouselSlidesMm) ? c.carouselSlidesMm : [],
        commentReplyMm: c.commentReplyMm || '',
        tiktokScriptMm: c.tiktokScriptMm || c.tiktokScript || '',
        inboxCloserMm: c.inboxCloserMm || c.autoReply || '',
        educationalTipMm: c.educationalTipMm || '',
        engagementPostMm: c.engagementPostMm || '',
        threeDayPlanMm: Array.isArray(c.threeDayPlanMm) ? c.threeDayPlanMm : []
      });

      // Auto-populate graphic poster micro-copy from Vision AI!
      if (Array.isArray(c.benefitChipsMm) && c.benefitChipsMm.length > 0) {
        setBenefitChips([
          c.benefitChipsMm[0] || '',
          c.benefitChipsMm[1] || '',
          c.benefitChipsMm[2] || ''
        ]);
      }
      if (!promoTag.trim() && c.promoTagMm) {
        setPromoTag(c.promoTagMm);
      }

      setEditedTextMap({});
      setActiveTab('pas');
      setFbExpanded(false);
      setProviderBadge(data.provider || 'gemini-2.5-flash');
      window.dispatchEvent(new CustomEvent('showcare-central-auth-changed'));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Vision ad copy failed.');
    } finally {
      setIsGeneratingCopy(false);
    }
  };

  const handleGenerateCopyOnly = async () => {
    setErrorMsg(null);
    await runVisionCopyEngine();
  };

  const handleGeneratePhotoAndCopy = async () => {
    setErrorMsg(null);
    const prompt = buildAdPrompt();
    setGeneratedPrompt(prompt);
    setIsGeneratingPhoto(true);

    const copyTask = runVisionCopyEngine();
    const photoTask = fetchWithTimeout('/api/photo-studio/generate-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      timeoutMs: 110_000,
      body: JSON.stringify({
        prompt,
        model: 'nano-banana-pro',
        aspectRatio,
        resolution: tierMeta.defaultImageResolution,
        qualityTier,
        studioType: 'product_ad',
        brandStyleId,
        customBrandRule: customBrandRule.trim() || undefined,
        count: 1,
        referenceImagesWithRoles: productPhoto
          ? [{ url: productPhoto, name: 'Ref #1: Hero Product (100% Label Lock)', role: 'product' }]
          : []
      })
    })
      .then(async r => {
        const data = await r.json();
        if (!r.ok || !data.success || !data.images?.[0]) {
          throw new Error(data.error || 'Ad photo generation failed.');
        }
        setGeneratedImage(data.images[0]);
        window.dispatchEvent(new CustomEvent('showcare-central-auth-changed'));
      })
      .catch((err: any) => {
        setErrorMsg(err?.message || 'Ad photo generation failed.');
      })
      .finally(() => setIsGeneratingPhoto(false));

    await Promise.all([copyTask, photoTask]);
  };

  // Active angle for live preview
  const activeAngle: AdAngle | null = (() => {
    if (!campaignPack?.angles?.length) return null;
    if (activeTab === 'pas' || activeTab === 'review' || activeTab === 'offer') {
      return campaignPack.angles.find(a => a.id === activeTab) || campaignPack.angles[0];
    }
    return campaignPack.angles[0];
  })();

  const formattedCarouselText = (() => {
    const slides = campaignPack?.carouselSlidesMm || [];
    if (slides.length === 0) return '';
    return slides
      .map(s => `[${s.title || `Slide ${s.slide}`}]\n${s.headlineMm}\n${s.bodyMm}`)
      .join('\n\n');
  })();

  const formattedInboxPack = (() => {
    if (!campaignPack) return '';
    const commentBlock = campaignPack.commentReplyMm
      ? `[Comment Reply — CB ပို့ရန်]\n${campaignPack.commentReplyMm}\n\n`
      : '';
    return `${commentBlock}${campaignPack.inboxCloserMm || ''}`.trim();
  })();

  const formattedThreeDayPlan = (() => {
    const days = campaignPack?.threeDayPlanMm || [];
    if (days.length === 0) return '';
    return days
      .map(d => `[${d.goal || `Day ${d.day}`} · Best Time: ${d.bestTime || '8:00 PM'}]\n${d.postMm}`)
      .join('\n\n────────────────\n\n');
  })();

  const currentTabText = (() => {
    if (editedTextMap[activeTab] !== undefined) return editedTextMap[activeTab];
    if (!campaignPack) return '';
    if (activeTab === 'carousel') return formattedCarouselText;
    if (activeTab === 'tiktok') return campaignPack.tiktokScriptMm;
    if (activeTab === 'inbox') return formattedInboxPack;
    if (activeTab === 'edu_tip') return campaignPack.educationalTipMm || '';
    if (activeTab === 'engagement') return campaignPack.engagementPostMm || '';
    if (activeTab === 'three_day') return formattedThreeDayPlan;
    return activeAngle?.fullPostMm || '';
  })();

  const copyAnalysis = analyzeBurmeseAdCopy(currentTabText, priceMmk);

  const persistBrandVoice = (v: BrandVoiceId) => {
    setBrandVoice(v);
    try {
      localStorage.setItem(LS_BRAND_VOICE_KEY, v);
    } catch {}
  };

  const persistFixedFooter = (val: string) => {
    setFixedFooter(val);
    try {
      localStorage.setItem(LS_FIXED_FOOTER_KEY, val);
    } catch {}
  };

  const switchContentMode = (mode: ContentMode) => {
    setContentMode(mode);
    if (mode === 'sales_copy' && !['pas', 'review', 'offer', 'carousel', 'tiktok', 'inbox'].includes(activeTab)) {
      setActiveTab('pas');
    } else if (mode === 'page_content' && !['edu_tip', 'engagement', 'three_day'].includes(activeTab)) {
      setActiveTab('edu_tip');
    }
  };

  const handlePolishCopy = async (action: PolishActionId) => {
    const sourceText = currentTabText.trim();
    if (!sourceText || polishingAction) return;
    setErrorMsg(null);
    setPolishingAction(action);
    try {
      const res = await fetchWithTimeout('/api/shop-studio/polish-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        timeoutMs: 45_000,
        body: JSON.stringify({
          text: sourceText,
          action,
          productName: productName.trim(),
          price: priceMmk.trim(),
          brandVoice,
          fixedFooter: fixedFooter.trim(),
          qualityTier: action === 'upgrade_claude' ? 'pro_claude' : qualityTier
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.polishedText) {
        throw new Error(data.error || 'Could not polish copy.');
      }
      setEditedTextMap(prev => ({ ...prev, [activeTab]: data.polishedText }));
      if (data.provider) setProviderBadge(data.provider);
      window.dispatchEvent(new CustomEvent('showcare-central-auth-changed'));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Polish failed.');
    } finally {
      setPolishingAction(null);
    }
  };

  const previewPostText = activeAngle
    ? editedTextMap[activeAngle.id] ?? activeAngle.fullPostMm
    : '';
  const previewHookLines = activeAngle?.hookLineMm || previewPostText.split('\n').slice(0, 2).join('\n');
  const stageImage = generatedImage || productPhoto;
  const effectivePosterHeadline =
    customPosterHeadline.trim() || activeAngle?.posterHeadlineMm || productName.trim() || '';

  // Live WYSIWYG 2x HD Canvas Poster Rendering whenever image, template, brand kit, or text changes
  useEffect(() => {
    if (!stageImage) {
      setRenderedPosterUrl(null);
      return;
    }
    let cancelled = false;
    setIsRenderingPoster(true);
    const timer = setTimeout(() => {
      renderAdPosterDataUrl({
        templateId: posterTemplateId,
        imageSrc: stageImage,
        aspectRatio,
        headline: effectivePosterHeadline,
        promoTag: promoTag.trim(),
        priceMmk: priceMmk.trim(),
        oldPriceMmk: oldPriceMmk.trim(),
        shopName: shopName.trim(),
        contactLine: contactLine.trim(),
        benefitChips,
        trustLine: selectedTrust[0] || '',
        logoDataUrl: shopLogo,
        primaryColor: effectivePrimaryColor,
        accentColor: activePalette.accent,
        inkOnPrimary: activePalette.inkOnPrimary,
        showOverlay: showPriceOverlay && !pureAiGraphicPoster
      })
        .then(url => {
          if (!cancelled) setRenderedPosterUrl(url);
        })
        .catch(() => {
          if (!cancelled) setRenderedPosterUrl(stageImage);
        })
        .finally(() => {
          if (!cancelled) setIsRenderingPoster(false);
        });
    }, 120);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    stageImage,
    posterTemplateId,
    aspectRatio,
    effectivePosterHeadline,
    promoTag,
    priceMmk,
    oldPriceMmk,
    shopName,
    contactLine,
    benefitChips,
    selectedTrust,
    shopLogo,
    effectivePrimaryColor,
    activePalette.accent,
    activePalette.inkOnPrimary,
    showPriceOverlay,
    pureAiGraphicPoster
  ]);

  const handleDownloadPoster = async (cleanOnly = false) => {
    const url = cleanOnly ? stageImage : renderedPosterUrl || stageImage;
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cleanOnly ? 'product-photo' : `ad-poster-${posterTemplateId}`}-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCopyCurrent = () => {
    if (!currentTabText) return;
    navigator.clipboard?.writeText(currentTabText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="min-h-screen w-full bg-[#ffffff] text-[#292a2e] flex flex-col antialiased">
      {/* Clean 68px Bitbucket Sticky Navbar */}
      <header className="sticky top-0 z-30 h-[68px] bb-nav flex items-center justify-between pr-4 sm:pr-6">
        <div className="flex items-center h-full min-w-0">
          <button
            type="button"
            onClick={onBackToPortal}
            title="Back to Studio Hub"
            className="w-[68px] h-[68px] bg-[#1868db] hover:bg-[#0052cc] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="pl-5 min-w-0">
            <h1 className="text-[18px] font-bold tracking-[-0.01em] text-[#101214] truncate">
              Product Ad Studio
            </h1>
            <p className="text-[12px] text-[#505258] hidden sm:block truncate">
              6 HD Graphic Poster Templates · Brand Kit · 3 A/B Angles + 4-Slide Carousel + Inbox Closer
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <div className="hidden lg:block">
            <QualityTierPill compact />
          </div>
          <CentralAccountControl />
          <button
            type="button"
            onClick={handleReset}
            className="h-9 px-3.5 rounded-[4px] bg-[#f8f8f8] hover:bg-[#f0f1f2] border border-[#dddee1] text-[13px] font-medium text-[#292a2e] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          {onNavigateToPhotoStudio && (
            <button
              type="button"
              onClick={() =>
                onNavigateToPhotoStudio(generatedPrompt || buildAdPrompt(), stageImage || undefined)
              }
              className="hidden sm:inline-flex items-center gap-1.5 text-[14px] text-[#1868db] hover:text-[#0052cc] cursor-pointer"
            >
              <span>Photo Studio</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Main Responsive 2-Column Workspace */}
      <main className="flex-1 w-full bg-[#f8f8f8]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* LEFT COLUMN: Product, Brand Kit, Graphic Poster Design & AI Controls */}
            <div className="lg:col-span-5 space-y-5">
              {/* Card 1: Product Photo, Pricing & Shop Identity */}
              <div className="bb-card p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-[15px] font-semibold text-[#101214]">
                    1. Product, Price &amp; Shop Info
                  </h2>
                  {discountPct && (
                    <span className="px-2 py-0.5 rounded-[4px] bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                      Auto -{discountPct}% OFF
                    </span>
                  )}
                </div>

                {/* Product Upload */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUpload}
                  className="hidden"
                />
                {productPhoto ? (
                  <div className="flex items-center gap-3.5 p-3 rounded-[4px] bg-[#f8f8f8] border border-[#dddee1]">
                    <img
                      src={productPhoto}
                      alt="Uploaded product"
                      className="w-16 h-16 rounded-[4px] object-cover border border-[#dddee1] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium text-[#101214] truncate">
                        {productName || 'Product photo attached'}
                      </p>
                      <p className="text-[12px] text-[#505258]">
                        100% label lock · AI Vision reads exact details
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="h-8 px-2.5 rounded-[4px] bg-white border border-[#dddee1] text-[12px] text-[#292a2e] hover:border-[#1868db] cursor-pointer"
                    >
                      Change
                    </button>
                    <button
                      type="button"
                      onClick={() => setProductPhoto(null)}
                      className="p-1.5 rounded-[4px] text-[#505258] hover:text-red-600 cursor-pointer"
                      aria-label="Remove product photo"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-5 px-4 rounded-[4px] border border-dashed border-[#c1c7d0] hover:border-[#1868db] bg-[#fafbfc] hover:bg-[#e9f2fe]/40 transition-colors flex flex-col items-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-5 h-5 text-[#1868db]" />
                    <span className="text-[13px] font-medium text-[#101214]">
                      Upload product photo (Phone camera OK)
                    </span>
                    <span className="text-[12px] text-[#505258]">
                      AI reads real color, packaging &amp; details for your poster + Burmese ads
                    </span>
                  </button>
                )}

                <div className="space-y-1.5">
                  <label className="text-[12px] font-medium text-[#505258]">Product name</label>
                  <input
                    type="text"
                    value={productName}
                    onChange={e => setProductName(e.target.value)}
                    placeholder="e.g. Thanaka Whitening Serum 30ml"
                    className="w-full h-9 px-3 rounded-[4px] bg-[#fafbfc] border border-[#dfe1e6] text-[13px] text-[#101214] focus:outline-none focus:border-[#1868db]"
                  />
                </div>

                {/* Sale Price + Original Strikethrough Price */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-medium text-[#505258]">Sale Price (MMK)</label>
                    <input
                      type="text"
                      value={priceMmk}
                      onChange={e => setPriceMmk(e.target.value)}
                      placeholder="15,000 MMK"
                      className="w-full h-9 px-3 rounded-[4px] bg-[#fafbfc] border border-[#dfe1e6] text-[13px] text-[#101214] focus:outline-none focus:border-[#1868db]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-medium text-[#505258]">
                      Old Price <span className="text-[#8993a4]">(optional)</span>
                    </label>
                    <input
                      type="text"
                      value={oldPriceMmk}
                      onChange={e => setOldPriceMmk(e.target.value)}
                      placeholder="22,000 MMK"
                      className="w-full h-9 px-3 rounded-[4px] bg-[#fafbfc] border border-[#dfe1e6] text-[13px] text-[#101214] focus:outline-none focus:border-[#1868db]"
                    />
                  </div>
                </div>

                {/* Shop Name & Contact Footer */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-medium text-[#505258]">Shop / Page name</label>
                    <input
                      type="text"
                      value={shopName}
                      onChange={e => persistShopName(e.target.value)}
                      placeholder="My Yangon Shop"
                      className="w-full h-9 px-3 rounded-[4px] bg-[#fafbfc] border border-[#dfe1e6] text-[13px] text-[#101214] focus:outline-none focus:border-[#1868db]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-medium text-[#505258]">Phone / Viber / CTA</label>
                    <input
                      type="text"
                      value={contactLine}
                      onChange={e => persistContactLine(e.target.value)}
                      placeholder="09-777-888-999 · Inbox"
                      className="w-full h-9 px-3 rounded-[4px] bg-[#fafbfc] border border-[#dfe1e6] text-[13px] text-[#101214] focus:outline-none focus:border-[#1868db]"
                    />
                  </div>
                </div>
              </div>

              {/* Card 2: Graphic Design Poster Template & Brand Kit */}
              <div className="bb-card p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <LayoutTemplate className="w-4 h-4 text-[#1868db]" />
                    <h2 className="text-[15px] font-semibold text-[#101214]">
                      2. Graphic Poster Design &amp; Brand Kit
                    </h2>
                  </div>
                  <label className="inline-flex items-center gap-1.5 text-[12px] text-[#505258] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showPriceOverlay}
                      onChange={e => setShowPriceOverlay(e.target.checked)}
                      className="accent-[#1868db]"
                    />
                    <span>Show graphics</span>
                  </label>
                </div>

                {/* Render Mode: Behance + Burmese Floating Layer vs Pure AI Behance Poster */}
                <div className="grid grid-cols-2 gap-2 p-1 rounded-[6px] bg-[#f0f1f2] border border-[#dddee1]">
                  <button
                    type="button"
                    onClick={() => {
                      setPureAiGraphicPoster(false);
                      setShowPriceOverlay(true);
                    }}
                    className={`py-1.5 px-2.5 rounded-[4px] text-[12px] font-semibold cursor-pointer transition-colors ${
                      !pureAiGraphicPoster
                        ? 'bg-[#1868db] text-white'
                        : 'text-[#505258] hover:text-[#101214]'
                    }`}
                  >
                    Behance + Burmese Layer
                  </button>
                  <button
                    type="button"
                    onClick={() => setPureAiGraphicPoster(true)}
                    className={`py-1.5 px-2.5 rounded-[4px] text-[12px] font-semibold cursor-pointer transition-colors ${
                      pureAiGraphicPoster
                        ? 'bg-[#101214] text-white'
                        : 'text-[#505258] hover:text-[#101214]'
                    }`}
                  >
                    Pure AI Graphic Poster
                  </button>
                </div>

                {/* 6 Agency Poster Templates */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {POSTER_TEMPLATES.map(tpl => {
                    const active = posterTemplateId === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => {
                          setPosterTemplateId(tpl.id);
                          if (tpl.id === 'story_safe') setAspectRatio('9:16');
                        }}
                        className={`p-2.5 rounded-[4px] border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#e9f2fe] border-[#1868db]'
                            : 'bg-white border-[#dddee1] hover:border-[#b3b9c4]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[12px] font-semibold text-[#101214] truncate">
                            {tpl.name}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#505258] truncate mt-0.5">{tpl.nameMm}</p>
                      </button>
                    );
                  })}
                </div>

                {/* Brand Color Swatches + Shop Logo */}
                <div className="pt-2 border-t border-[#f0f1f2] grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-medium text-[#505258] inline-flex items-center gap-1">
                      <Palette className="w-3.5 h-3.5 text-[#1868db]" />
                      <span>Brand Color</span>
                    </label>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {BRAND_PALETTES.map(p => {
                        const active = paletteId === p.id && !customPrimaryColor;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            title={p.label}
                            onClick={() => selectPalette(p.id)}
                            className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                              active ? 'border-[#101214] scale-110' : 'border-white shadow-xs'
                            }`}
                            style={{ backgroundColor: p.primary }}
                          />
                        );
                      })}
                      <input
                        type="color"
                        value={effectivePrimaryColor}
                        onChange={e => setCustomPrimaryColor(e.target.value)}
                        title="Custom brand hex color"
                        className="w-7 h-7 rounded-full border border-[#dddee1] cursor-pointer p-0 bg-transparent"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[12px] font-medium text-[#505258]">Shop Logo (PNG)</label>
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                    {shopLogo ? (
                      <div className="flex items-center gap-2 h-8 px-2 rounded-[4px] bg-[#f8f8f8] border border-[#dddee1]">
                        <img src={shopLogo} alt="Shop logo" className="h-5 w-auto max-w-[80px] object-contain" />
                        <span className="text-[11px] text-[#505258] flex-1 truncate">Logo locked</span>
                        <button
                          type="button"
                          onClick={clearShopLogo}
                          className="text-[#505258] hover:text-red-600 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => logoInputRef.current?.click()}
                        className="w-full h-8 px-2.5 rounded-[4px] bg-[#fafbfc] hover:bg-[#e9f2fe]/50 border border-dashed border-[#c1c7d0] hover:border-[#1868db] text-[12px] text-[#292a2e] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5 text-[#1868db]" />
                        <span>Upload Logo</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Editable Poster Headline, Promo Tag & 3 Benefit Chips */}
                <div className="pt-2 border-t border-[#f0f1f2] space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="sm:col-span-2 space-y-1">
                      <label className="text-[11px] font-medium text-[#505258]">
                        Poster Headline (Myanmar / English)
                      </label>
                      <input
                        type="text"
                        value={customPosterHeadline}
                        onChange={e => setCustomPosterHeadline(e.target.value)}
                        placeholder={activeAngle?.posterHeadlineMm || 'Auto-filled by Vision AI...'}
                        className="w-full h-8 px-2.5 rounded-[4px] bg-[#fafbfc] border border-[#dfe1e6] text-[12px] text-[#101214] focus:outline-none focus:border-[#1868db]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-[#505258]">Promo Badge</label>
                      <input
                        type="text"
                        value={promoTag}
                        onChange={e => setPromoTag(e.target.value)}
                        placeholder={discountPct ? `-${discountPct}% OFF` : 'HOT DEAL'}
                        className="w-full h-8 px-2.5 rounded-[4px] bg-[#fafbfc] border border-[#dfe1e6] text-[12px] text-[#101214] focus:outline-none focus:border-[#1868db]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-[#505258]">
                      3 Poster Benefit Chips (auto-filled by Vision AI, editable)
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[0, 1, 2].map(idx => (
                        <input
                          key={idx}
                          type="text"
                          value={benefitChips[idx] || ''}
                          onChange={e => updateBenefitChip(idx, e.target.value)}
                          placeholder={`Benefit ${idx + 1}`}
                          className="h-8 px-2 rounded-[4px] bg-[#fafbfc] border border-[#dfe1e6] text-[11px] text-[#101214] focus:outline-none focus:border-[#1868db]"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 3: Buyer Context, Trust Proof & AI Studio Photo Settings */}
              <div className="bb-card p-5 sm:p-6 space-y-4">
                <h2 className="text-[15px] font-semibold text-[#101214]">
                  3. Buyer Context, Trust &amp; Studio Photo
                </h2>

                <div className="space-y-2">
                  <label className="text-[12px] font-medium text-[#505258]">
                    Who is buying &amp; why?
                  </label>
                  <input
                    type="text"
                    value={buyerSituation}
                    onChange={e => setBuyerSituation(e.target.value)}
                    placeholder="e.g. Office girls in hot Yangon sun wanting non-greasy glow"
                    className="w-full h-9 px-3 rounded-[4px] bg-[#fafbfc] border border-[#dfe1e6] text-[13px] text-[#101214] focus:outline-none focus:border-[#1868db]"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {BUYER_MOMENTS.map(m => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setBuyerSituation(m)}
                        className="px-2.5 py-1 rounded-[4px] text-[11px] bg-[#f8f8f8] hover:bg-[#e9f2fe] border border-[#dddee1] text-[#505258] hover:text-[#1868db] cursor-pointer transition-colors"
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Trust Guarantees */}
                <div className="space-y-2">
                  <label className="text-[12px] font-medium text-[#505258]">
                    Real Trust Guarantees (builds instant Myanmar buyer confidence)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {TRUST_GUARANTEES.map(item => {
                      const active = selectedTrust.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleTrust(item)}
                          className={`px-2.5 py-1.5 rounded-[4px] text-[12px] border transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                            active
                              ? 'bg-[#e9f2fe] border-[#1868db] text-[#1868db] font-medium'
                              : 'bg-white border-[#dddee1] text-[#505258] hover:border-[#b3b9c4]'
                          }`}
                        >
                          {active && <Check className="w-3.5 h-3.5" />}
                          <span>{item}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Tone + Ratio */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-medium text-[#505258]">Burmese Tone</label>
                    <div className="grid grid-cols-3 gap-1">
                      {TONES.map(t => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setTone(t.id)}
                          className={`h-8 px-1.5 rounded-[4px] text-[11px] border transition-colors cursor-pointer truncate ${
                            tone === t.id
                              ? 'bg-[#1868db] border-[#1868db] text-white font-medium'
                              : 'bg-white border-[#dddee1] text-[#505258] hover:border-[#b3b9c4]'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[12px] font-medium text-[#505258]">Poster Format</label>
                    <div className="grid grid-cols-3 gap-1">
                      {RATIOS.map(r => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setAspectRatio(r.id)}
                          className={`h-8 px-1.5 rounded-[4px] text-[11px] border transition-colors cursor-pointer ${
                            aspectRatio === r.id
                              ? 'bg-[#101214] border-[#101214] text-white font-medium'
                              : 'bg-white border-[#dddee1] text-[#505258] hover:border-[#b3b9c4]'
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Behance 3D Graphic Design Style + Brand Backdrop Lock */}
                <div className="space-y-2 pt-2 border-t border-[#f0f1f2]">
                  <label className="text-[12px] font-medium text-[#505258]">Behance 3D Social Media Style</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {AD_STYLES.map(st => {
                      const active = selectedStyleId === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setSelectedStyleId(st.id)}
                          className={`p-2 rounded-[4px] border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#e9f2fe] border-[#1868db]'
                              : 'bg-white border-[#dddee1] hover:border-[#b3b9c4]'
                          }`}
                        >
                          <div className="text-[12px] font-semibold text-[#101214] truncate">{st.label}</div>
                          <div className="text-[11px] text-[#505258] truncate">{st.labelMm}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[12px] font-medium text-[#505258]">
                      Studio Lighting Lock (saved)
                    </label>
                    <span className="text-[11px] text-[#1868db] font-medium">VISUAL_DESIGN.md</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {BRAND_STYLE_PRESETS.map(bp => {
                      const active = brandStyleId === bp.id;
                      return (
                        <button
                          key={bp.id}
                          type="button"
                          onClick={() => selectBrandStyle(bp.id)}
                          className={`px-2 py-1.5 rounded-[4px] border text-left transition-colors cursor-pointer flex items-center gap-1.5 ${
                            active
                              ? 'bg-[#e9f2fe] border-[#1868db] text-[#101214] font-semibold'
                              : 'bg-white border-[#dddee1] text-[#505258] hover:border-[#b3b9c4]'
                          }`}
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                            style={{ backgroundColor: bp.swatch }}
                          />
                          <span className="text-[11px] truncate">{bp.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    value={customBrandRule}
                    onChange={e => updateCustomBrandRule(e.target.value)}
                    placeholder="Optional brand rule (e.g. always soft rose petals & ivory linen)"
                    className="w-full h-8 px-2.5 rounded-[4px] bg-[#fafbfc] border border-[#dfe1e6] text-[12px] text-[#101214] focus:outline-none focus:border-[#1868db]"
                  />
                </div>

                {errorMsg && (
                  <div className="rounded-[4px] bg-red-50 border border-red-200 px-3 py-2 text-[12px] text-red-700">
                    {errorMsg}
                  </div>
                )}

                {/* Two Clear Action Buttons with Real Credit Pricing */}
                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={handleGeneratePhotoAndCopy}
                    disabled={isGeneratingPhoto || isGeneratingCopy}
                    className="w-full h-11 bb-pill-primary text-[14px] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {isGeneratingPhoto ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Creating Studio Photo + Graphic Poster + Copy...</span>
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-4 h-4" />
                        <span>Generate Studio Poster + Full Ad Pack</span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/15 text-[11px] font-bold">
                          <Coins className="w-3 h-3" />
                          {photoCreditCost + copyCreditCost} cr
                        </span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleGenerateCopyOnly}
                    disabled={isGeneratingCopy}
                    className="w-full h-10 rounded-[6px] bg-white hover:bg-[#f0f1f2] border border-[#dddee1] text-[#101214] text-[13px] font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 transition-colors"
                  >
                    {isGeneratingCopy ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-[#1868db]" />
                        <span>Writing 3 Angles + Carousel + Inbox Closer...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-[#1868db]" />
                        <span>Generate Vision Copy Pack Only (Keep My Photo)</span>
                        <span className="px-1.5 py-0.5 rounded bg-[#e9f2fe] text-[#1868db] text-[11px] font-bold">
                          {copyCreditCost} cr
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Live WYSIWYG Graphic Poster + Facebook Preview + 6-Tab Conversion Copy */}
            <div className="lg:col-span-7 space-y-5">
              {/* Live Graphic Poster & Facebook Feed Stage */}
              <div className="bb-card p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="inline-flex rounded-[6px] bg-[#f0f1f2] p-0.5 border border-[#dddee1]">
                      <button
                        type="button"
                        onClick={() => setPreviewMode('poster')}
                        className={`px-3 py-1 rounded-[4px] text-[12px] font-semibold cursor-pointer transition-colors ${
                          previewMode === 'poster'
                            ? 'bg-[#1868db] text-white'
                            : 'text-[#505258] hover:text-[#101214]'
                        }`}
                      >
                        HD Graphic Poster
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewMode('facebook')}
                        className={`px-3 py-1 rounded-[4px] text-[12px] font-semibold cursor-pointer transition-colors ${
                          previewMode === 'facebook'
                            ? 'bg-[#1868db] text-white'
                            : 'text-[#505258] hover:text-[#101214]'
                        }`}
                      >
                        Facebook Preview
                      </button>
                    </div>
                    {isRenderingPoster && (
                      <span className="text-[11px] text-[#505258] inline-flex items-center gap-1">
                        <Loader2 className="w-3 h-3 animate-spin" /> Rendering 2x HD...
                      </span>
                    )}
                  </div>

                  {stageImage && (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setFullscreenOpen(true)}
                        title="Open full-screen preview"
                        className="h-8 px-2.5 rounded-[4px] bg-white hover:bg-[#f0f1f2] border border-[#dddee1] text-[#101214] text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Maximize2 className="w-3.5 h-3.5 text-[#1868db]" />
                        <span>Full Screen</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadPoster(false)}
                        className="h-8 px-3 rounded-[4px] bg-[#1868db] hover:bg-[#0052cc] text-white text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download HD Poster</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadPoster(true)}
                        title="Download clean studio photo without graphic overlay"
                        className="h-8 px-2.5 rounded-[4px] bg-white hover:bg-[#f0f1f2] border border-[#dddee1] text-[#292a2e] text-[12px] font-medium inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Clean Photo</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleDownloadPoster(false);
                          window.open('https://www.canva.com/create/social-media-graphics/', '_blank', 'noopener,noreferrer');
                        }}
                        title="Download 2x HD PNG and open Canva to drag-and-drop customize"
                        className="h-8 px-2.5 rounded-[4px] bg-[#f5f3ff] hover:bg-[#ede9fe] border border-[#ddd6fe] text-[#6d28d9] text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Canva</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Stage Content */}
                {previewMode === 'poster' ? (
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-full ${
                        aspectRatio === '9:16'
                          ? 'max-w-[360px]'
                          : aspectRatio === '1:1'
                          ? 'max-w-[460px]'
                          : 'max-w-[440px]'
                      } rounded-[8px] border border-[#dddee1] bg-[#fafbfc] overflow-hidden shadow-sm`}
                    >
                      {stageImage ? (
                        <div
                          className="relative group cursor-zoom-in"
                          onClick={() => setFullscreenOpen(true)}
                        >
                          <img
                            src={renderedPosterUrl || stageImage}
                            alt="HD Graphic Ad Poster Preview"
                            className="w-full h-auto block"
                          />
                          <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-[5px] bg-black/65 text-white text-[11px] font-semibold inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Maximize2 className="w-3 h-3" />
                            <span>Full Screen</span>
                          </span>
                        </div>
                      ) : (
                        <div className="aspect-[4/5] flex flex-col items-center justify-center text-center px-6 py-12">
                          <LayoutTemplate className="w-8 h-8 text-[#b3b9c4] mb-3" />
                          <p className="text-[14px] font-semibold text-[#101214]">
                            Upload a product photo to see live HD graphic posters
                          </p>
                          <p className="text-[12px] text-[#505258] mt-1 max-w-xs">
                            Switch between all 6 agency templates, brand colors, logo, discount price &amp; benefit chips instantly — exports at 1080px HD PNG.
                          </p>
                        </div>
                      )}
                    </div>

                    {stageImage && (
                      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[11px] text-[#505258]">
                        <span className="px-2 py-0.5 rounded bg-[#f0f1f2] font-medium text-[#101214]">
                          Template: {activeTemplate.name}
                        </span>
                        <span>·</span>
                        <span>
                          Export:{' '}
                          {aspectRatio === '1:1'
                            ? '1080 × 1080 PNG'
                            : aspectRatio === '9:16'
                            ? '1080 × 1920 PNG'
                            : '1080 × 1350 PNG'}
                        </span>
                        <span>·</span>
                        <span>Crisp Noto Sans Myanmar Unicode</span>
                      </div>
                    )}
                  </div>
                ) : (
                  /* Realistic Mobile Facebook Ad Card Preview */
                  <div className="max-w-[460px] mx-auto rounded-[8px] border border-[#dddee1] bg-white overflow-hidden shadow-xs">
                    <div className="px-3.5 py-3 flex items-center justify-between">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {shopLogo ? (
                          <img
                            src={shopLogo}
                            alt="Logo"
                            className="w-9 h-9 rounded-full object-cover border border-[#dddee1] shrink-0"
                          />
                        ) : (
                          <div
                            className="w-9 h-9 rounded-full text-white text-[13px] font-bold flex items-center justify-center shrink-0"
                            style={{ backgroundColor: effectivePrimaryColor }}
                          >
                            {(shopName.trim()[0] || 'S').toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="text-[13px] font-semibold text-[#101214] truncate">
                            {shopName.trim() || 'My Yangon Shop'}
                          </div>
                          <div className="text-[11px] text-[#505258]">Sponsored · Public</div>
                        </div>
                      </div>
                      <span className="text-[11px] text-[#505258]">•••</span>
                    </div>

                    <div className="px-3.5 pb-2.5 text-[13px] text-[#101214] leading-[1.6] whitespace-pre-wrap">
                      {previewPostText ? (
                        fbExpanded ? (
                          <>
                            {previewPostText}{' '}
                            <button
                              type="button"
                              onClick={() => setFbExpanded(false)}
                              className="text-[#505258] font-medium hover:underline cursor-pointer"
                            >
                              See less
                            </button>
                          </>
                        ) : (
                          <>
                            {previewHookLines}
                            {'... '}
                            <button
                              type="button"
                              onClick={() => setFbExpanded(true)}
                              className="text-[#505258] font-semibold hover:underline cursor-pointer"
                            >
                              See more
                            </button>
                          </>
                        )
                      ) : (
                        <span className="text-[#8993a4]">
                          Your 2-line Myanmar opening hook will appear here above Facebook&apos;s &ldquo;...See more&rdquo; cutoff.
                        </span>
                      )}
                    </div>

                    <div className="relative bg-[#f0f1f2] w-full flex items-center justify-center overflow-hidden">
                      {stageImage ? (
                        <img
                          src={renderedPosterUrl || stageImage}
                          alt="Facebook Ad Preview"
                          className="w-full h-auto block"
                        />
                      ) : (
                        <div className="py-14 px-6 text-center text-[12px] text-[#505258]">
                          Upload a product photo or generate a studio poster
                        </div>
                      )}
                    </div>

                    <div className="px-3.5 py-2.5 bg-[#f8f8f8] border-t border-[#dddee1] flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[11px] text-[#505258] uppercase tracking-wide truncate">
                          {contactLine || 'Messenger · Order Now'}
                        </div>
                        <div className="text-[13px] font-semibold text-[#101214] truncate">
                          {effectivePosterHeadline || productName.trim() || 'Your Product Offer'}
                        </div>
                      </div>
                      <span className="px-3 py-1.5 rounded-[4px] bg-[#e4e6eb] text-[#101214] text-[12px] font-semibold shrink-0">
                        Send Message
                      </span>
                    </div>

                    <div className="px-4 py-2 border-t border-[#f0f1f2] grid grid-cols-3 text-[12px] text-[#505258] font-medium">
                      <div className="flex items-center justify-center gap-1.5">
                        <ThumbsUp className="w-3.5 h-3.5" /> Like
                      </div>
                      <div className="flex items-center justify-center gap-1.5">
                        <MessageCircle className="w-3.5 h-3.5" /> Comment
                      </div>
                      <div className="flex items-center justify-center gap-1.5">
                        <Share2 className="w-3.5 h-3.5" /> Share
                      </div>
                    </div>
                  </div>
                )}

                {campaignPack?.detectedProductDetailsMm && (
                  <div className="rounded-[4px] bg-[#e9f2fe] border border-[#b8d4fa] px-3.5 py-2.5 text-[12px] text-[#101214] flex items-start gap-2">
                    <Eye className="w-4 h-4 text-[#1868db] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold">Vision AI saw: </span>
                      <span>{campaignPack.detectedProductDetailsMm}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Upgraded Content & Sales Copywriting Studio (All 5 Upgrades) */}
              <div className="bb-card p-5 sm:p-6 space-y-4">
                {/* Header + Direct Copywriter AI Switcher (Upgrade #5) */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-[15px] font-semibold text-[#101214]">
                      Content Writing &amp; Sales Copywriting Studio
                    </h2>
                    <p className="text-[12px] text-[#505258]">
                      Switch between Sales Ads &amp; Organic Page Content · polish in 1 click with Claude 5.5
                    </p>
                  </div>

                  {/* Direct Copywriter AI Picker synced with QualityTier */}
                  <div className="inline-flex items-center rounded-[6px] bg-[#f0f1f2] p-0.5 border border-[#dddee1] text-[11px]">
                    {(
                      [
                        { id: 'standard', label: 'Fast · Gemini' },
                        { id: 'pro_claude', label: 'Pro · Claude 5.5' },
                        { id: 'pro_gpt', label: 'Pro · GPT-4o' }
                      ] as const
                    ).map(aiOpt => (
                      <button
                        key={aiOpt.id}
                        type="button"
                        onClick={() => setQualityTier(aiOpt.id)}
                        className={`px-2.5 py-1 rounded-[4px] font-semibold cursor-pointer transition-colors ${
                          qualityTier === aiOpt.id
                            ? 'bg-[#1868db] text-white'
                            : 'text-[#505258] hover:text-[#101214]'
                        }`}
                      >
                        {aiOpt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Upgrade #4: Saved Brand Voice & Fixed Shop Footer */}
                <div className="rounded-[6px] bg-[#fafbfc] border border-[#dddee1] p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#292a2e]">
                      Brand Voice Memory (saved for your shop)
                    </span>
                    {providerBadge && (
                      <span className="px-2 py-0.5 rounded-[4px] bg-white border border-[#dddee1] text-[10px] font-mono text-[#505258]">
                        Last AI: {providerBadge}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {BRAND_VOICES.map(v => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => persistBrandVoice(v.id)}
                        className={`h-7 px-2.5 rounded-[4px] text-[11px] border cursor-pointer transition-colors ${
                          brandVoice === v.id
                            ? 'bg-[#e9f2fe] border-[#1868db] text-[#1868db] font-semibold'
                            : 'bg-white border-[#dddee1] text-[#505258] hover:text-[#101214]'
                        }`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={fixedFooter}
                    onChange={e => persistFixedFooter(e.target.value)}
                    placeholder="Optional fixed shop footer (e.g. 📍 Bahan, Yangon · ☎️ 09-xxx · #MyShopMyanmar)"
                    className="w-full h-8 px-2.5 rounded-[4px] bg-white border border-[#dfe1e6] text-[12px] text-[#101214] focus:outline-none focus:border-[#1868db]"
                  />
                </div>

                {/* Upgrade #1: 2 Clear Content Modes (Sales Copywriting vs Organic Page Content) */}
                <div className="grid grid-cols-2 gap-2 p-1 rounded-[6px] bg-[#f0f1f2] border border-[#dddee1]">
                  <button
                    type="button"
                    onClick={() => switchContentMode('sales_copy')}
                    className={`py-1.5 px-3 rounded-[4px] text-[12px] font-semibold cursor-pointer transition-colors ${
                      contentMode === 'sales_copy'
                        ? 'bg-[#1868db] text-white'
                        : 'text-[#505258] hover:text-[#101214]'
                    }`}
                  >
                    Sales Copywriting (Ads &amp; Closer)
                  </button>
                  <button
                    type="button"
                    onClick={() => switchContentMode('page_content')}
                    className={`py-1.5 px-3 rounded-[4px] text-[12px] font-semibold cursor-pointer transition-colors ${
                      contentMode === 'page_content'
                        ? 'bg-[#101214] text-white'
                        : 'text-[#505258] hover:text-[#101214]'
                    }`}
                  >
                    Page Content (Organic &amp; 3-Day Plan)
                  </button>
                </div>

                {/* Mode-Specific Output Tabs */}
                <div className="flex flex-wrap gap-1.5 border-b border-[#dddee1] pb-3">
                  {(contentMode === 'sales_copy'
                    ? ([
                        { id: 'pas', label: 'Angle 1 · PAS' },
                        { id: 'review', label: 'Angle 2 · Review' },
                        { id: 'offer', label: 'Angle 3 · Offer' },
                        { id: 'carousel', label: '4-Slide Carousel' },
                        { id: 'tiktok', label: 'TikTok Script' },
                        { id: 'inbox', label: 'Comment + Inbox' }
                      ] as const)
                    : ([
                        { id: 'edu_tip', label: 'Educational Tip' },
                        { id: 'engagement', label: 'Engagement Post' },
                        { id: 'three_day', label: '3-Day Posting Plan' }
                      ] as const)
                  ).map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(tab.id);
                        setFbExpanded(false);
                      }}
                      className={`h-8 px-3 rounded-[4px] text-[12px] font-medium transition-colors cursor-pointer ${
                        activeTab === tab.id
                          ? 'bg-[#1868db] text-white'
                          : 'bg-[#f8f8f8] text-[#505258] hover:text-[#101214] border border-[#dddee1]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {campaignPack ? (
                  <div className="space-y-3">
                    {/* Visual 4-Slide Carousel Cards */}
                    {activeTab === 'carousel' && campaignPack.carouselSlidesMm && campaignPack.carouselSlidesMm.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {campaignPack.carouselSlidesMm.map(sl => (
                          <div
                            key={sl.slide}
                            className="p-3 rounded-[6px] bg-[#fafbfc] border border-[#dddee1] space-y-1"
                          >
                            <div className="text-[11px] font-bold text-[#1868db] uppercase">
                              {sl.title || `Slide ${sl.slide}`}
                            </div>
                            <div className="text-[13px] font-semibold text-[#101214]">
                              {sl.headlineMm}
                            </div>
                            <p className="text-[12px] text-[#505258] whitespace-pre-wrap leading-relaxed">
                              {sl.bodyMm}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Visual 3-Day Page Content Calendar Cards */}
                    {activeTab === 'three_day' && campaignPack.threeDayPlanMm && campaignPack.threeDayPlanMm.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {campaignPack.threeDayPlanMm.map(d => (
                          <div
                            key={d.day}
                            className="p-3 rounded-[6px] bg-[#fafbfc] border border-[#dddee1] space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[11px] font-bold text-[#1868db]">
                                {d.goal || `Day ${d.day}`}
                              </span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-white border border-[#dddee1] text-[#505258] font-mono">
                                {d.bestTime || '8:00 PM'}
                              </span>
                            </div>
                            <p className="text-[12px] text-[#292a2e] whitespace-pre-wrap leading-relaxed">
                              {d.postMm}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Upgrade #3: Live Facebook Hook & Burmese Readability Score Bar ($0 Cost) */}
                    {currentTabText.trim().length > 0 && (
                      <div className="rounded-[6px] bg-[#fafbfc] border border-[#dddee1] px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-[4px] text-[11px] font-bold ${
                              copyAnalysis.score >= 80
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : copyAnalysis.score >= 60
                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                : 'bg-red-50 text-red-700 border border-red-200'
                            }`}
                          >
                            FB Score: {copyAnalysis.score}/100
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {copyAnalysis.checks.map(chk => (
                            <span
                              key={chk.id}
                              title={chk.hint}
                              className={`px-2 py-0.5 rounded-[4px] text-[10px] font-medium border ${
                                chk.ok
                                  ? 'bg-white border-emerald-200 text-emerald-700'
                                  : 'bg-amber-50 border-amber-200 text-amber-800'
                              }`}
                            >
                              {chk.ok ? '✓' : '!'} {chk.label}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <textarea
                      rows={9}
                      value={currentTabText}
                      onChange={e =>
                        setEditedTextMap(prev => ({ ...prev, [activeTab]: e.target.value }))
                      }
                      className="w-full p-3.5 rounded-[4px] bg-[#fafbfc] border border-[#dfe1e6] text-[13px] text-[#101214] leading-[1.7] focus:outline-none focus:border-[#1868db]"
                    />

                    {/* Upgrade #2: 1-Click Polish & Rewrite Bar (1 cr) */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <span className="text-[11px] font-semibold text-[#505258] mr-1">
                        1-Click Polish (1 cr):
                      </span>
                      {(
                        [
                          { id: 'shorter', label: 'Shorter (တိုတိုထိထိ)' },
                          { id: 'spoken_burmese', label: 'Spoken Burmese (စကားပြောချော)' },
                          { id: 'stronger_urgency', label: 'Stronger Urgency' }
                        ] as const
                      ).map(btn => (
                        <button
                          key={btn.id}
                          type="button"
                          onClick={() => handlePolishCopy(btn.id)}
                          disabled={Boolean(polishingAction) || !currentTabText.trim()}
                          className="h-7 px-2.5 rounded-[4px] bg-white hover:bg-[#f0f1f2] border border-[#dddee1] text-[11px] font-medium text-[#292a2e] inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          {polishingAction === btn.id && <Loader2 className="w-3 h-3 animate-spin text-[#1868db]" />}
                          <span>{btn.label}</span>
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => handlePolishCopy('upgrade_claude')}
                        disabled={Boolean(polishingAction) || !currentTabText.trim()}
                        className="h-7 px-2.5 rounded-[4px] bg-[#e9f2fe] hover:bg-[#d6e7fd] border border-[#1868db]/40 text-[11px] font-semibold text-[#1868db] inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        {polishingAction === 'upgrade_claude' ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Sparkles className="w-3 h-3" />
                        )}
                        <span>Rewrite with Claude 5.5 Pro</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#f0f1f2]">
                      <button
                        type="button"
                        onClick={handleGenerateCopyOnly}
                        disabled={isGeneratingCopy}
                        className="h-9 px-3 rounded-[4px] bg-[#f8f8f8] hover:bg-[#f0f1f2] border border-[#dddee1] text-[12px] font-medium text-[#292a2e] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isGeneratingCopy ? 'animate-spin' : ''}`} />
                        <span>Regenerate Full Pack ({copyCreditCost} cr)</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleCopyCurrent}
                        className="h-9 px-4 rounded-[4px] bg-[#1868db] hover:bg-[#0052cc] text-white text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        <span>{copied ? 'Copied!' : 'Copy Burmese Text'}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="py-10 text-center space-y-2">
                    <p className="text-[14px] font-semibold text-[#101214]">
                      Ready to generate your complete Burmese Content &amp; Sales Ad Pack
                    </p>
                    <p className="text-[12px] text-[#505258] max-w-md mx-auto">
                      Click <strong>Generate Studio Poster + Full Ad Pack</strong> (or <strong>Vision Copy Pack Only</strong>) to generate 3 Sales Angles, 4-Slide Carousel, Educational Tip, Engagement Post, 3-Day Posting Plan, TikTok script, and Comment + 3-Step Inbox Closer.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <FullscreenImageModal
        isOpen={fullscreenOpen}
        onClose={() => setFullscreenOpen(false)}
        items={
          stageImage
            ? [
                {
                  url: renderedPosterUrl || stageImage,
                  title: effectivePosterHeadline || productName.trim() || 'HD Graphic Poster',
                  subtitle: `${activeTemplate.name} · ${aspectRatio} HD PNG`,
                  onDownload: () => handleDownloadPoster(false)
                },
                ...(renderedPosterUrl && stageImage !== renderedPosterUrl
                  ? [
                      {
                        url: stageImage,
                        title: `${productName.trim() || 'Product'} (Clean Studio Photo)`,
                        subtitle: 'Original photo without graphic overlay',
                        onDownload: () => handleDownloadPoster(true)
                      }
                    ]
                  : [])
              ]
            : []
        }
      />
    </div>
  );
};
