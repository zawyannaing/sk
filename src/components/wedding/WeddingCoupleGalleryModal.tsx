import React, { useState, useRef, useEffect } from 'react';
import {
  X, Sparkles, Upload, Image as ImageIcon, Check, Plus, Trash2, Camera,
  Users, Heart, ChevronRight, ArrowLeft, RefreshCw, Layers, Sliders, Sun, Eye, ShieldCheck
} from 'lucide-react';
import {
  WeddingCoupleTemplate,
  WEDDING_CATEGORIES,
  getWeddingCoupleTemplates,
  saveCustomWeddingCoupleTemplate,
  deleteCustomWeddingCoupleTemplate
} from '../../data/weddingCoupleTemplatesData';

export type VeilStyle = 'fingertip' | 'cathedral' | 'tiara_only' | 'none';
export type BouquetStyle = 'white_roses' | 'pink_peonies' | 'royal_orchids' | 'wildflowers';
export type GroomSuitStyle = 'classic_black' | 'navy_blue' | 'cream_linen' | 'traditional_taikpon';

export interface CoupleCustomizerOptions {
  veilOption: VeilStyle;
  bouquetOption: BouquetStyle;
  groomSuitOption: GroomSuitStyle;
  lightingHarmonization: boolean;
  faceSeparationStrict: boolean;
  irisCatchlightEnhance: boolean;
}

export interface CoupleAppliedPayload {
  template: WeddingCoupleTemplate;
  bridePhoto?: string;
  groomPhoto?: string;
  couplePhoto?: string;
  mode: 'dual' | 'single';
  customizer: CoupleCustomizerOptions;
  generatedPrecisionPrompt: string;
}

interface WeddingCoupleGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyTemplate: (payload: CoupleAppliedPayload) => void;
  flash?: (type: 'info' | 'error' | 'success', msg: string, ms?: number) => void;
}

export const WeddingCoupleGalleryModal: React.FC<WeddingCoupleGalleryModalProps> = ({
  isOpen,
  onClose,
  onApplyTemplate,
  flash
}) => {
  const [templates, setTemplates] = useState<WeddingCoupleTemplate[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeTemplate, setActiveTemplate] = useState<WeddingCoupleTemplate | null>(null);

  // Upload slots state
  const [uploadMode, setUploadMode] = useState<'dual' | 'single'>('dual');
  const [bridePhoto, setBridePhoto] = useState<string | null>(null);
  const [groomPhoto, setGroomPhoto] = useState<string | null>(null);
  const [couplePhoto, setCouplePhoto] = useState<string | null>(null);

  // =========================================================================
  // 3 NEW STUDIO-GRADE FEATURES
  // 1. Attire & Style Customizer
  // 2. Ambient Lighting & Melanin Harmonizer
  // 3. Precision Dual-Zone Face Mapping & Iris Refiner
  // =========================================================================
  const [veilStyle, setVeilStyle] = useState<VeilStyle>('fingertip');
  const [bouquetStyle, setBouquetStyle] = useState<BouquetStyle>('white_roses');
  const [groomSuitStyle, setGroomSuitStyle] = useState<GroomSuitStyle>('classic_black');

  const [lightingHarmonization, setLightingHarmonization] = useState<boolean>(true);
  const [faceSeparationStrict, setFaceSeparationStrict] = useState<boolean>(true);
  const [irisCatchlightEnhance, setIrisCatchlightEnhance] = useState<boolean>(true);

  // New custom template creation modal state
  const [showAddCustomModal, setShowAddCustomModal] = useState<boolean>(false);
  const [customTitleEn, setCustomTitleEn] = useState<string>('');
  const [customTitleMm, setCustomTitleMm] = useState<string>('');
  const [customCategory, setCustomCategory] = useState<WeddingCoupleTemplate['category']>('outdoor_garden');
  const [customImageUrl, setCustomImageUrl] = useState<string>('');
  const [customBrideAttire, setCustomBrideAttire] = useState<string>('');
  const [customGroomAttire, setCustomGroomAttire] = useState<string>('');
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const customFileInputRef = useRef<HTMLInputElement>(null);

  // File input refs for bride, groom, couple
  const brideInputRef = useRef<HTMLInputElement>(null);
  const groomInputRef = useRef<HTMLInputElement>(null);
  const coupleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTemplates(getWeddingCoupleTemplates());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredTemplates = selectedCategory === 'all'
    ? templates
    : templates.filter(t => t.category === selectedCategory);

  // Helper to compile the 3 new features into a master precision prompt
  const buildPrecisionWeddingPrompt = (
    template: WeddingCoupleTemplate,
    hasBride: boolean,
    hasGroom: boolean,
    hasCouple: boolean
  ): string => {
    // 1. Veil Prompt Snippet
    const veilMap: Record<VeilStyle, string> = {
      fingertip: 'delicate fingertip-length embroidered sheer bridal veil floating gently in natural air',
      cathedral: 'dramatic floor-length cathedral sparkling bridal veil with scalloped lace edges',
      tiara_only: 'sparkling crystal tiara and pearl hairpins, zero veil, elegant royal bridal updo',
      none: 'natural clean bridal hairstyle decorated with fresh floral blossoms, no veil'
    };

    // 2. Bouquet Prompt Snippet
    const bouquetMap: Record<BouquetStyle, string> = {
      white_roses: 'cascading fresh bridal bouquet of classic white avalanche roses and delicate baby\'s breath',
      pink_peonies: 'romantic blush pink peonies and cream garden roses tied with silk ribbon',
      royal_orchids: 'cascading royal white and purple vanda orchids with scented jasmine blossoms',
      wildflowers: 'rustic bohemian bouquet of eucalyptus, wildflowers, and ivory dahlias'
    };

    // 3. Groom Suit Prompt Snippet
    const suitMap: Record<GroomSuitStyle, string> = {
      classic_black: 'tailored bespoke classic black tuxedo with satin lapels, white shirt, and black silk necktie',
      navy_blue: 'modern midnight navy blue tailored wedding suit with white silk pocket square and black necktie',
      cream_linen: 'relaxed unstructured cream linen summer wedding suit with open collar and natural drape',
      traditional_taikpon: 'ceremonial gold-threaded Burmese silk Taikpon jacket with matching handwoven silk Paso'
    };

    const selectedVeil = veilMap[veilStyle];
    const selectedBouquet = bouquetMap[bouquetStyle];
    const selectedSuit = suitMap[groomSuitStyle];

    // Feature 1: Precision Dual-Zone Face Mapping Directives
    let identityDirective = '';
    if (uploadMode === 'dual' && (hasBride || hasGroom)) {
      identityDirective = `
[PRECISION DUAL-ZONE IDENTITY LOCK]:
${hasBride ? '- ZONE 1 (BRIDE): Inject 100% exact facial likeness, eye shape, nose bridge, lips, and facial bone geometry from Bride Reference Photo (Reference Photo #2) exclusively onto the bride. Zero masculine crossover, identical face identity.' : ''}
${hasGroom ? '- ZONE 2 (GROOM): Inject 100% exact facial likeness, masculine jawline, eyes, nose, lips from Groom Reference Photo (Reference Photo #3) exclusively onto the groom. Zero feminine makeup bleeding, identical gentleman identity.' : ''}
Strictly generate two distinct individuals with zero face-merging or feature contamination between them.`;
    } else if (uploadMode === 'single' && hasCouple) {
      identityDirective = `
[COUPLE LIKENESS DIRECTIVE]: Preserve 100% exact facial identity and likeness of both individuals from the Couple Reference Photo (Reference Photo #2). Replicate exact facial bone geometry, natural eyes, nose, lips without altering identity.`;
    }

    // Feature 2: Ambient Lighting & Melanin Harmonization Directives
    let lightingDirective = '';
    if (lightingHarmonization) {
      lightingDirective = `
[AMBIENT LIGHTING & SKIN MELANIN HARMONIZATION]:
- Sample the ground truth scene lighting direction, rim lights, ambient color temperature (soft directional daylight), and neck/chest skin melanin tone from Reference Photo #1 (Template Canvas).
- Harmonize the lighting gradients across both faces with natural epidermal micro-pores, soft specular cheek highlights, and authentic shadow fall-off.
- Completely eliminate any cut-out, floating sticker, or discolored face effect; make subjects look as if physically present in the template environment.`;
    }

    // Feature 3: Attire & Iris Catchlight Directives
    const irisDirective = irisCatchlightEnhance
      ? '[ULTRA-HD IRIS & CATCHLIGHT ENHANCEMENT]: Render razor-sharp iris catchlights, authentic pupil depth, delicate eyelashes, and authentic eyelid creases with zero blurring.'
      : '';

    return `[Subject]: Wedding couple portrait in romantic harmony.
- Bride: wearing ${template.brideAttire}, styled with ${selectedVeil}, holding ${selectedBouquet}.
- Groom: wearing ${selectedSuit} with boutonnière and formal grooming.
- Pose & Composition: Replicating the exact pose, posture, and intimacy from Reference Photo #1 (${template.poseAndMood}).
${identityDirective}
${lightingDirective}
${irisDirective}
[Technical Optics]: Raw 35mm optical photograph, Hasselblad X2D 100C with 85mm f/1.4 prime portrait lens, natural epidermal skin micro-pores, authentic Kodak Portra 400 color science, balanced depth of field, strictly avoiding 3D CGI render, plastic airbrushed skin, anime, or cartoon distortion --ar ${template.aspectRatio}`.replace(/\s+/g, ' ').trim();
  };

  const handleApply = () => {
    if (!activeTemplate) return;

    const hasBride = Boolean(bridePhoto);
    const hasGroom = Boolean(groomPhoto);
    const hasCouple = Boolean(couplePhoto);

    if (uploadMode === 'dual' && !hasBride && !hasGroom) {
      flash?.('info', 'သတို့သမီး သို့မဟုတ် သတို့သား ဓာတ်ပုံ အနည်းဆုံး (၁) ပုံ တင်ပေးပါ');
      return;
    }
    if (uploadMode === 'single' && !hasCouple) {
      flash?.('info', 'စုံတွဲဓာတ်ပုံ တင်ပေးပါ');
      return;
    }

    const precisionPrompt = buildPrecisionWeddingPrompt(
      activeTemplate,
      hasBride,
      hasGroom,
      hasCouple
    );

    onApplyTemplate({
      template: activeTemplate,
      bridePhoto: bridePhoto || undefined,
      groomPhoto: groomPhoto || undefined,
      couplePhoto: couplePhoto || undefined,
      mode: uploadMode,
      customizer: {
        veilOption: veilStyle,
        bouquetOption: bouquetStyle,
        groomSuitOption: groomSuitStyle,
        lightingHarmonization,
        faceSeparationStrict,
        irisCatchlightEnhance
      },
      generatedPrecisionPrompt: precisionPrompt
    });
    onClose();
  };

  const handleCustomImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      if (ev.target?.result) {
        setCustomImageUrl(ev.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customImageUrl) {
      flash?.('error', 'Template ဓာတ်ပုံ Upload ပြုလုပ်ပေးပါ');
      return;
    }
    const titleEn = customTitleEn.trim() || 'Custom Wedding Couple';
    const titleMm = customTitleMm.trim() || 'မင်္ဂလာစုံတွဲ Template အသစ်';

    const created = saveCustomWeddingCoupleTemplate({
      titleEn,
      titleMm,
      category: customCategory,
      categoryLabelEn: 'Custom Template',
      categoryLabelMm: 'စိတ်ကြိုက် Template',
      badge: 'CUSTOM ✨',
      imageUrl: customImageUrl,
      brideAttire: customBrideAttire.trim() || 'Custom bridal wedding gown',
      groomAttire: customGroomAttire.trim() || 'Custom formal groom suit',
      poseAndMood: 'Romantic affectionate wedding couple pose',
      lightingAndOptics: 'Natural optical lighting, Hasselblad X2D 100C',
      masterPrompt: customPrompt.trim() || `[Subject]: Wedding couple. Bride: ${customBrideAttire || 'bridal gown'}. Groom: ${customGroomAttire || 'groom suit'}. 100% exact facial likeness, Hasselblad X2D 100C optical photorealism --ar 16:9`,
      aspectRatio: '16:9'
    });

    setTemplates(getWeddingCoupleTemplates());
    setActiveTemplate(created);
    setShowAddCustomModal(false);
    flash?.('success', '✨ Template အသစ်ကို Gallery ထဲသို့ အောင်မြင်စွာ ထည့်သွင်းပြီးပါပြီ!');

    // Reset form
    setCustomTitleEn('');
    setCustomTitleMm('');
    setCustomImageUrl('');
    setCustomBrideAttire('');
    setCustomGroomAttire('');
    setCustomPrompt('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl max-h-[92vh] flex flex-col rounded-3xl bg-[#0e1117] border border-zinc-800 shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-zinc-800/80 flex items-center justify-between bg-zinc-950/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-rose-500/20 via-pink-500/20 to-amber-500/20 border border-rose-500/30 flex items-center justify-center text-rose-300">
              <Heart className="w-5 h-5 fill-rose-500/20 text-rose-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
                  Wedding Couple Template Studio
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 font-bold uppercase tracking-wider">
                  Dual Face & Light Lock
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                မင်္ဂလာစုံတွဲ အလှပုံ Templates များကို ရွေးချယ်ပြီး သတို့သား/သတို့သမီး မျက်နှာဖြင့် အလင်းအမှောင် သဘာဝကျကျ ထုတ်လုပ်ပါ
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAddCustomModal(true)}
              className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white border border-zinc-700 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
            >
              <Plus className="w-3.5 h-3.5 text-rose-400" />
              <span className="hidden sm:inline">Add Custom Template</span>
              <span className="sm:hidden">Add</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        {!activeTemplate && (
          <div className="px-5 py-2.5 border-b border-zinc-800/60 bg-zinc-900/30 flex items-center gap-1.5 overflow-x-auto scrollbar-none shrink-0">
            {WEDDING_CATEGORIES.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                  selectedCategory === cat.id
                    ? 'bg-rose-500/20 text-rose-200 border border-rose-500/40 shadow-xs'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 border border-transparent'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.labelMm}</span>
              </button>
            ))}
          </div>
        )}

        {/* Modal Body: Active Template Configurator OR Gallery Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 scrollbar-thin">
          {activeTemplate ? (
            /* ================= DUAL UPLOADER & CONFIGURATOR VIEW ================= */
            <div className="space-y-6">
              <button
                type="button"
                onClick={() => setActiveTemplate(null)}
                className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Template Gallery</span>
              </button>

              <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-6 items-start">
                {/* Left: Template Preview Card */}
                <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-4">
                  <div className="relative rounded-xl overflow-hidden aspect-[16/10] bg-black">
                    <img
                      src={activeTemplate.imageUrl}
                      alt={activeTemplate.titleEn}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2.5 left-2.5">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-black/60 backdrop-blur-md text-rose-300 border border-rose-500/30 shadow-sm">
                        {activeTemplate.badge || 'WEDDING TEMPLATE'}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-base font-bold text-white tracking-tight">
                      {activeTemplate.titleMm}
                    </h4>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      {activeTemplate.titleEn}
                    </p>
                  </div>

                  <div className="space-y-2 text-xs border-t border-zinc-800/80 pt-3">
                    <div className="flex items-start gap-2 text-zinc-300">
                      <span className="font-semibold text-rose-400 shrink-0">👰 Bride Base:</span>
                      <span className="text-zinc-400 leading-relaxed">{activeTemplate.brideAttire}</span>
                    </div>
                    <div className="flex items-start gap-2 text-zinc-300">
                      <span className="font-semibold text-blue-400 shrink-0">🤵 Groom Base:</span>
                      <span className="text-zinc-400 leading-relaxed">{activeTemplate.groomAttire}</span>
                    </div>
                    <div className="flex items-start gap-2 text-zinc-300">
                      <span className="font-semibold text-emerald-400 shrink-0">📸 Optics:</span>
                      <span className="text-zinc-400 leading-relaxed">{activeTemplate.lightingAndOptics}</span>
                    </div>
                  </div>
                </div>

                {/* Right: Dual Face Uploader & 3 New Features Controls */}
                <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-5 space-y-5">
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                    <div>
                      <h4 className="text-sm font-bold text-white">Upload Faces (မျက်နှာပုံများ တင်ရန်)</h4>
                      <p className="text-[11px] text-zinc-400 mt-0.5">
                        AI က Template ၏ အလင်းအမှောင်အတိုင်း မျက်နှာကို အလိုအလျောက် ပေါင်းစပ်ပေးပါမည်
                      </p>
                    </div>

                    {/* Mode Toggle */}
                    <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 rounded-lg p-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setUploadMode('dual')}
                        className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                          uploadMode === 'dual'
                            ? 'bg-zinc-800 text-white shadow-xs'
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        👰+🤵 ၂ ယောက်ခွဲ
                      </button>
                      <button
                        type="button"
                        onClick={() => setUploadMode('single')}
                        className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                          uploadMode === 'single'
                            ? 'bg-zinc-800 text-white shadow-xs'
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        👫 စုံတွဲ ၁ ပုံ
                      </button>
                    </div>
                  </div>

                  {uploadMode === 'dual' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {/* Slot 1: Bride Face */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-rose-300 flex items-center justify-between">
                          <span>👰 သတို့သမီး မျက်နှာ</span>
                          {bridePhoto && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                              Zone 1 Locked
                            </span>
                          )}
                        </label>
                        <input
                          ref={brideInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={e => {
                            const f = e.target.files?.[0];
                            if (f) {
                              const r = new FileReader();
                              r.onload = ev => setBridePhoto(ev.target?.result as string);
                              r.readAsDataURL(f);
                            }
                          }}
                        />
                        {bridePhoto ? (
                          <div className="relative rounded-xl overflow-hidden aspect-square border border-rose-500/40 bg-black group">
                            <img src={bridePhoto} alt="Bride" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => setBridePhoto(null)}
                              className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center text-xs shadow-md cursor-pointer"
                            >
                              ×
                            </button>
                            <span className="absolute bottom-1.5 left-1.5 text-[10px] px-2 py-0.5 rounded-md bg-black/70 text-rose-300 border border-rose-500/30">
                              Bride Likeness Lock
                            </span>
                          </div>
                        ) : (
                          <div
                            onClick={() => brideInputRef.current?.click()}
                            className="aspect-square rounded-xl border-2 border-dashed border-zinc-800 hover:border-rose-500/50 bg-black/30 flex flex-col items-center justify-center p-3 text-center cursor-pointer transition-all hover:bg-rose-950/10 group"
                          >
                            <Upload className="w-6 h-6 text-zinc-500 group-hover:text-rose-400 transition-colors" />
                            <span className="text-[11px] font-medium text-zinc-300 mt-2">
                              သတို့သမီးပုံ တင်ရန်
                            </span>
                            <span className="text-[10px] text-zinc-500 mt-0.5">
                              ကြည်လင်သော မျက်နှာပုံ
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Slot 2: Groom Face */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-blue-300 flex items-center justify-between">
                          <span>🤵 သတို့သား မျက်နှာ</span>
                          {groomPhoto && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                              Zone 2 Locked
                            </span>
                          )}
                        </label>
                        <input
                          ref={groomInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={e => {
                            const f = e.target.files?.[0];
                            if (f) {
                              const r = new FileReader();
                              r.onload = ev => setGroomPhoto(ev.target?.result as string);
                              r.readAsDataURL(f);
                            }
                          }}
                        />
                        {groomPhoto ? (
                          <div className="relative rounded-xl overflow-hidden aspect-square border border-blue-500/40 bg-black group">
                            <img src={groomPhoto} alt="Groom" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => setGroomPhoto(null)}
                              className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center text-xs shadow-md cursor-pointer"
                            >
                              ×
                            </button>
                            <span className="absolute bottom-1.5 left-1.5 text-[10px] px-2 py-0.5 rounded-md bg-black/70 text-blue-300 border border-blue-500/30">
                              Groom Likeness Lock
                            </span>
                          </div>
                        ) : (
                          <div
                            onClick={() => groomInputRef.current?.click()}
                            className="aspect-square rounded-xl border-2 border-dashed border-zinc-800 hover:border-blue-500/50 bg-black/30 flex flex-col items-center justify-center p-3 text-center cursor-pointer transition-all hover:bg-blue-950/10 group"
                          >
                            <Upload className="w-6 h-6 text-zinc-500 group-hover:text-blue-400 transition-colors" />
                            <span className="text-[11px] font-medium text-zinc-300 mt-2">
                              သတို့သားပုံ တင်ရန်
                            </span>
                            <span className="text-[10px] text-zinc-500 mt-0.5">
                              ကြည်လင်သော မျက်နှာပုံ
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    /* Single Couple Photo Mode */
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-purple-300">
                        👫 စုံတွဲတွဲရိုက်ထားသော ဓာတ်ပုံ (Single Couple Photo)
                      </label>
                      <input
                        ref={coupleInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={e => {
                          const f = e.target.files?.[0];
                          if (f) {
                            const r = new FileReader();
                            r.onload = ev => setCouplePhoto(ev.target?.result as string);
                            r.readAsDataURL(f);
                          }
                        }}
                      />
                      {couplePhoto ? (
                        <div className="relative rounded-xl overflow-hidden aspect-[16/9] border border-purple-500/40 bg-black group">
                          <img src={couplePhoto} alt="Couple" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setCouplePhoto(null)}
                            className="absolute top-2 right-2 w-6 h-6 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center text-xs shadow-md cursor-pointer"
                          >
                            ×
                          </button>
                        </div>
                      ) : (
                        <div
                          onClick={() => coupleInputRef.current?.click()}
                          className="aspect-[16/9] rounded-xl border-2 border-dashed border-zinc-800 hover:border-purple-500/50 bg-black/30 flex flex-col items-center justify-center p-4 text-center cursor-pointer transition-all hover:bg-purple-950/10 group"
                        >
                          <Upload className="w-8 h-8 text-zinc-500 group-hover:text-purple-400 transition-colors" />
                          <span className="text-xs font-medium text-zinc-300 mt-2">
                            စုံတွဲဓာတ်ပုံ တင်ရန် နှိပ်ပါ
                          </span>
                          <span className="text-[10px] text-zinc-500 mt-0.5">
                            သတို့သားနှင့် သတို့သမီး မျက်နှာနှစ်ခုလုံး ရှင်းလင်းစွာ ပါဝင်သော ဓာတ်ပုံ
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ========================================================================= */}
                  {/* FEATURE 3: WEDDING ATTIRE & DETAIL CUSTOMIZER */}
                  {/* ========================================================================= */}
                  <div className="rounded-xl bg-zinc-900/50 border border-zinc-800 p-3.5 space-y-3">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                      <Sliders className="w-3.5 h-3.5 text-rose-400" />
                      <span>Wedding Attire Customizer (ဝတ်စုံ & ပန်းစည်း စိတ်ကြိုက်ရွေးချယ်မှု)</span>
                    </div>

                    {/* Veil Style Selector */}
                    <div className="space-y-1">
                      <span className="text-[11px] text-zinc-400 font-medium">👰 သတို့သမီး ခေါင်းဖုံးပဝါ (Veil Style):</span>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {[
                          { id: 'fingertip', label: 'Fingertip (ပခုံးဝဲ)' },
                          { id: 'cathedral', label: 'Cathedral (အရှည်ကြီး)' },
                          { id: 'tiara_only', label: 'Tiara Only (သရဖူသာ)' },
                          { id: 'none', label: 'No Veil (မပါ)' }
                        ].map(opt => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setVeilStyle(opt.id as VeilStyle)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all cursor-pointer ${
                              veilStyle === opt.id
                                ? 'bg-rose-500/25 border border-rose-500/50 text-rose-200 font-bold shadow-xs'
                                : 'bg-zinc-800/80 border border-zinc-700/60 text-zinc-400 hover:text-zinc-200'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Bouquet Style Selector */}
                    <div className="space-y-1">
                      <span className="text-[11px] text-zinc-400 font-medium">💐 မင်္ဂလာပန်းစည်း (Bouquet Style):</span>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {[
                          { id: 'white_roses', label: 'White Roses (နှင်းဆီဖြူ)' },
                          { id: 'pink_peonies', label: 'Pink Peonies (ပန်းရောင်)' },
                          { id: 'royal_orchids', label: 'Orchids (သစ်ခွပန်း)' },
                          { id: 'wildflowers', label: 'Wildflowers (တောပန်း)' }
                        ].map(opt => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setBouquetStyle(opt.id as BouquetStyle)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all cursor-pointer ${
                              bouquetStyle === opt.id
                                ? 'bg-rose-500/25 border border-rose-500/50 text-rose-200 font-bold shadow-xs'
                                : 'bg-zinc-800/80 border border-zinc-700/60 text-zinc-400 hover:text-zinc-200'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Groom Suit Style Selector */}
                    <div className="space-y-1">
                      <span className="text-[11px] text-zinc-400 font-medium">🤵 သတို့သား ဝတ်စုံ (Groom Suit):</span>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {[
                          { id: 'classic_black', label: 'Classic Black (အနက်)' },
                          { id: 'navy_blue', label: 'Navy Blue (နက်ပြာ)' },
                          { id: 'cream_linen', label: 'Cream Linen (ဖျော့)' },
                          { id: 'traditional_taikpon', label: 'Silk Taikpon (ပိုးတိုက်ပုံ)' }
                        ].map(opt => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setGroomSuitStyle(opt.id as GroomSuitStyle)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all cursor-pointer ${
                              groomSuitStyle === opt.id
                                ? 'bg-blue-500/25 border border-blue-500/50 text-blue-200 font-bold shadow-xs'
                                : 'bg-zinc-800/80 border border-zinc-700/60 text-zinc-400 hover:text-zinc-200'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* ========================================================================= */}
                  {/* FEATURES 1 & 2: PRO QUALITY TOGGLES (Dual-Zone Lock + Light Harmonizer) */}
                  {/* ========================================================================= */}
                  <div className="rounded-xl bg-zinc-900/60 border border-zinc-800 p-3 space-y-2.5 text-[11px]">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-zinc-200 font-semibold">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Precision Dual-Zone Face Lock (သီးခြား Lock)</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFaceSeparationStrict(!faceSeparationStrict)}
                        className={`w-8 h-4.5 rounded-full transition-colors relative cursor-pointer ${
                          faceSeparationStrict ? 'bg-emerald-500' : 'bg-zinc-700'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                            faceSeparationStrict ? 'translate-x-3.5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-zinc-200 font-semibold">
                        <Sun className="w-3.5 h-3.5 text-amber-400" />
                        <span>Ambient Lighting & Melanin Harmonizer (အလင်းညှိစနစ်)</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setLightingHarmonization(!lightingHarmonization)}
                        className={`w-8 h-4.5 rounded-full transition-colors relative cursor-pointer ${
                          lightingHarmonization ? 'bg-emerald-500' : 'bg-zinc-700'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                            lightingHarmonization ? 'translate-x-3.5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-zinc-200 font-semibold">
                        <Eye className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Ultra-HD Iris & Catchlight Refiner (မျက်ဝန်းကြည်စနစ်)</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIrisCatchlightEnhance(!irisCatchlightEnhance)}
                        className={`w-8 h-4.5 rounded-full transition-colors relative cursor-pointer ${
                          irisCatchlightEnhance ? 'bg-emerald-500' : 'bg-zinc-700'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                            irisCatchlightEnhance ? 'translate-x-3.5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    <p className="text-[10px] text-zinc-400 leading-relaxed pt-1 border-t border-zinc-800/80">
                      Template ရဲ့ အလင်းထောင့်နှင့် လည်ပင်း/ပခုံး အသားအရောင်ကို ဖတ်ယူပြီး သတို့သားနှင့် သတို့သမီး မျက်နှာနှစ်ခုလုံးကို မရောနှောစေဘဲ သဘာဝကျကျ အလင်းပေါင်းစပ်ထုတ်လုပ်ပေးပါမည်။
                    </p>
                  </div>

                  {/* Actions */}
                  <button
                    type="button"
                    onClick={handleApply}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-600 via-pink-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-rose-600/30 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.99]"
                  >
                    <Sparkles className="w-4 h-4 text-white" />
                    <span>Apply to Studio & Generate (Studio သို့ သွင်းမည်)</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* ================= TEMPLATE GALLERY GRID VIEW ================= */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTemplates.map(t => (
                <div
                  key={t.id}
                  onClick={() => setActiveTemplate(t)}
                  className="group rounded-2xl border border-zinc-800/80 bg-zinc-900/40 hover:bg-zinc-800/60 hover:border-rose-500/40 transition-all cursor-pointer flex flex-col overflow-hidden shadow-sm hover:shadow-xl hover:shadow-rose-950/20"
                >
                  {/* Template Image */}
                  <div className="relative aspect-[16/10] bg-black overflow-hidden">
                    <img
                      src={t.imageUrl}
                      alt={t.titleEn}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
                    
                    {t.badge && (
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/60 backdrop-blur-md text-rose-300 border border-rose-500/30">
                        {t.badge}
                      </span>
                    )}

                    <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between">
                      <span className="text-[10px] font-semibold text-zinc-300 px-2 py-0.5 rounded-md bg-black/50 backdrop-blur-xs">
                        {t.categoryLabelMm}
                      </span>
                      <span className="text-[10px] font-mono text-zinc-400">
                        {t.aspectRatio}
                      </span>
                    </div>

                    {t.isCustom && (
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          deleteCustomWeddingCoupleTemplate(t.id);
                          setTemplates(getWeddingCoupleTemplates());
                          flash?.('info', 'Template ကို ဖျက်ပြီးပါပြီ');
                        }}
                        className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-black/60 hover:bg-rose-600 text-zinc-300 hover:text-white flex items-center justify-center text-xs transition-colors"
                        title="Delete custom template"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {/* Card Content */}
                  <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2.5">
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-rose-300 transition-colors line-clamp-1">
                        {t.titleMm}
                      </h4>
                      <p className="text-[11px] text-zinc-400 line-clamp-1 mt-0.5">
                        {t.titleEn}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-zinc-800/60 flex items-center justify-between text-[11px]">
                      <span className="text-zinc-500">Dual Face Swap</span>
                      <span className="text-rose-400 group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5 font-semibold">
                        Use Template
                        <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ================= ADD CUSTOM TEMPLATE MODAL ================= */}
        {showAddCustomModal && (
          <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
            <div className="w-full max-w-lg rounded-3xl bg-[#12141a] border border-zinc-800 p-5 space-y-4 shadow-2xl overflow-y-auto max-h-[90vh]">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Plus className="w-4 h-4 text-rose-400" />
                  <span>Add New Wedding Template (ပုံအသစ် ထည့်မည်)</span>
                </h4>
                <button
                  type="button"
                  onClick={() => setShowAddCustomModal(false)}
                  className="w-7 h-7 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveCustom} className="space-y-3.5 text-xs">
                {/* Image Upload */}
                <div className="space-y-1">
                  <label className="text-zinc-300 font-semibold">Template Image *</label>
                  <input
                    ref={customFileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleCustomImageUpload}
                  />
                  {customImageUrl ? (
                    <div className="relative aspect-video rounded-xl overflow-hidden bg-black border border-zinc-700">
                      <img src={customImageUrl} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setCustomImageUrl('')}
                        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center"
                      >
                        ×
                      </button>
                    </div>
                  ) : (
                    <div
                      onClick={() => customFileInputRef.current?.click()}
                      className="aspect-video rounded-xl border-2 border-dashed border-zinc-800 hover:border-rose-500/50 bg-black/30 flex flex-col items-center justify-center p-4 cursor-pointer"
                    >
                      <Upload className="w-6 h-6 text-zinc-500" />
                      <span className="text-zinc-400 mt-1.5 font-medium">Click to upload template image</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-zinc-400 font-medium">Title (မြန်မာအမည်)</label>
                    <input
                      type="text"
                      value={customTitleMm}
                      onChange={e => setCustomTitleMm(e.target.value)}
                      placeholder="ဥပမာ- ရင်ခုန်ဖွယ် ဥယျာဉ်မင်္ဂလာ"
                      className="mt-1 w-full bg-black/40 border border-zinc-800 rounded-xl px-3 py-2 text-zinc-200 focus:outline-none focus:border-rose-500/50"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-400 font-medium">Title (English)</label>
                    <input
                      type="text"
                      value={customTitleEn}
                      onChange={e => setCustomTitleEn(e.target.value)}
                      placeholder="e.g. Romantic Garden Wedding"
                      className="mt-1 w-full bg-black/40 border border-zinc-800 rounded-xl px-3 py-2 text-zinc-200 focus:outline-none focus:border-rose-500/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-zinc-400 font-medium">Category</label>
                  <select
                    value={customCategory}
                    onChange={e => setCustomCategory(e.target.value as any)}
                    className="mt-1 w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-zinc-200 focus:outline-none"
                  >
                    <option value="outdoor_garden">🌿 Outdoor Garden</option>
                    <option value="royal_burmese">👑 Royal Burmese</option>
                    <option value="grand_ballroom">🏰 Grand Ballroom</option>
                    <option value="korean_minimalist">📸 Korean Studio</option>
                    <option value="sunset_beach">🌅 Sunset Beach</option>
                    <option value="heritage_pagoda">🏛️ Ancient Heritage</option>
                  </select>
                </div>

                <div>
                  <label className="text-zinc-400 font-medium">Bride Attire (သတို့သမီး ဝတ်စုံအကြောင်း)</label>
                  <input
                    type="text"
                    value={customBrideAttire}
                    onChange={e => setCustomBrideAttire(e.target.value)}
                    placeholder="e.g. White lace gown with veil"
                    className="mt-1 w-full bg-black/40 border border-zinc-800 rounded-xl px-3 py-2 text-zinc-200 focus:outline-none focus:border-rose-500/50"
                  />
                </div>

                <div>
                  <label className="text-zinc-400 font-medium">Groom Attire (သတို့သား ဝတ်စုံအကြောင်း)</label>
                  <input
                    type="text"
                    value={customGroomAttire}
                    onChange={e => setCustomGroomAttire(e.target.value)}
                    placeholder="e.g. Black tailored suit with bow tie"
                    className="mt-1 w-full bg-black/40 border border-zinc-800 rounded-xl px-3 py-2 text-zinc-200 focus:outline-none focus:border-rose-500/50"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2 border-t border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setShowAddCustomModal(false)}
                    className="px-4 py-2 rounded-xl text-zinc-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold cursor-pointer"
                  >
                    Save Template
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
