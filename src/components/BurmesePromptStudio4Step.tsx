import React, { useState, useMemo, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Eye,
  Image as ImageIcon,
  Layers,
  Loader2,
  Maximize2,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  Upload,
  Wand2,
  X
} from 'lucide-react';
import type { SavedPromptItem } from './SavedPromptsView';
import { QualityTierPill } from './QualityTierPill';
import { useQualityTier } from '../utils/qualityTier';
import { CentralAccountControl } from './CentralAccountBar';
import { FullscreenImageModal } from './FullscreenImageModal';
import { fetchWithTimeout } from '../utils/fetchWithTimeout';
import {
  PHONE_COLOR_FILTERS,
  getColorFilterById,
  buildBlendedCssFilter,
  scaleRgbaAlpha,
  renderFilteredImageToDataUrl
} from '../utils/colorFilterPresets';

export interface BurmesePromptStudio4StepProps {
  onBackToPortal: () => void;
  onSendToPhotoStudio: (
    prompt: string,
    options?: {
      ratio?: string;
      referencePhoto?: string | null;
      referencePhotos?: { url: string; name?: string; role?: 'character' | 'garment' | 'style' | 'background' }[];
      chosenOptions?: { label: string; value: string; emoji?: string }[];
    }
  ) => void;
  savedPrompts?: SavedPromptItem[];
  onSavePrompt?: (promptText: string, metadata: any) => void;
  onDeleteSavedPrompt?: (id: string) => void;
}

interface OptionItem {
  id: string;
  labelEn: string;
  labelMm: string;
  prompt: string;
}

const SUBJECTS: OptionItem[] = [
  { id: 'woman', labelEn: 'Woman', labelMm: 'အမျိုးသမီး', prompt: 'an authentic Burmese woman in her mid-20s' },
  { id: 'man', labelEn: 'Man', labelMm: 'အမျိုးသား', prompt: 'an authentic Burmese man in his late-20s' },
  { id: 'couple', labelEn: 'Couple', labelMm: 'စုံတွဲ', prompt: 'an authentic young Burmese couple standing close in warm harmony' },
  { id: 'child', labelEn: 'Child', labelMm: 'ကလေးငယ်', prompt: 'a joyful Burmese child with natural innocent expression' },
  { id: 'elder', labelEn: 'Elder', labelMm: 'သက်ကြီးရွယ်အို', prompt: 'a dignified elderly Burmese artisan with rich character lines' }
];

const ETHNICITIES: OptionItem[] = [
  { id: 'bamar', labelEn: 'Bamar', labelMm: 'ဗမာ', prompt: 'Bamar heritage' },
  { id: 'shan', labelEn: 'Shan', labelMm: 'ရှမ်း', prompt: 'Shan highland heritage' },
  { id: 'kachin', labelEn: 'Kachin', labelMm: 'ကချင်', prompt: 'Kachin northern heritage' },
  { id: 'kayin', labelEn: 'Kayin', labelMm: 'ကရင်', prompt: 'Kayin traditional heritage' },
  { id: 'mon', labelEn: 'Mon', labelMm: 'မွန်', prompt: 'Mon coastal heritage' },
  { id: 'chin', labelEn: 'Chin', labelMm: 'ချင်း', prompt: 'Chin mountain heritage' },
  { id: 'rakhine', labelEn: 'Rakhine', labelMm: 'ရခိုင်', prompt: 'Rakhine western heritage' },
  { id: 'kayah', labelEn: 'Kayah', labelMm: 'ကယား', prompt: 'Kayah highland heritage' }
];

const ATTIRES: OptionItem[] = [
  {
    id: 'luntaya_acheik',
    labelEn: 'Luntaya Acheik Silk',
    labelMm: 'လွန်းရာကျော် ပိုးချိတ်',
    prompt: 'handwoven Luntaya Acheik wave-pattern silk Htamein with tailored silk Yinzi blouse and sheer embroidered shawl'
  },
  {
    id: 'royal_konbaung',
    labelEn: 'Royal Konbaung Court',
    labelMm: 'ကုန်းဘောင် နန်းတွင်းဝတ်',
    prompt: 'museum-grade Konbaung Royal Court silk regalia with intricate gold-thread embroidery and flowing ceremonial drape'
  },
  {
    id: 'taikpon_paso',
    labelEn: 'Taikpon & Silk Paso',
    labelMm: 'တိုက်ပုံနှင့် ပိုးပုဆိုး',
    prompt: 'tailored formal Burmese silk Taikpon jacket over crisp white collar shirt and handwoven Acheik silk Paso'
  },
  {
    id: 'ethnic_regalia',
    labelEn: 'Ethnic Traditional Dress',
    labelMm: 'တိုင်းရင်းသား ရိုးရာဝတ်စုံ',
    prompt: 'authentic handwoven ethnic traditional ceremonial attire with intricate geometric silver and woven motifs'
  },
  {
    id: 'modern_silk',
    labelEn: 'Modern Yangon Silk',
    labelMm: 'ခေတ်မီ ပိုးထည်ဖက်ရှင်',
    prompt: 'refined contemporary Myanmar pastel silk outfit with minimalist tailored silhouette and delicate lace trim'
  },
  {
    id: 'everyday_cotton',
    labelEn: 'Natural Everyday Longyi',
    labelMm: 'သဘာဝ နေ့စဉ်ဝတ်စုံ',
    prompt: 'soft breathable hand-loomed cotton Longyi and clean traditional cotton shirt'
  }
];

const THANAKA_OPTIONS: OptionItem[] = [
  { id: 'none', labelEn: 'No Thanaka', labelMm: 'မလိမ်းပါ', prompt: '' },
  { id: 'soft_circles', labelEn: 'Soft Cheek Circles', labelMm: 'ပါးကွက်ပါးပါး', prompt: 'delicate circular Thanaka paste brushed naturally on both cheeks' },
  { id: 'leaf_pattern', labelEn: 'Leaf Motif', labelMm: 'သစ်ရွက်ပုံ သနပ်ခါး', prompt: 'artistic traditional leaf-pattern Thanaka paste delicately applied on cheeks' },
  { id: 'sheer_glow', labelEn: 'Sheer Natural Coat', labelMm: 'သနပ်ခါးရေကျဲ', prompt: 'subtle translucent sheer coat of natural Burmese Thanaka' }
];

const HAIRSTYLES: OptionItem[] = [
  { id: 'sadon_jasmine', labelEn: 'Sadon Updo + Jasmine', labelMm: 'စံပယ်တင် ဆံထုံး', prompt: 'classic Burmese Sadon hair updo adorned with a fresh fragrant white jasmine flower cascade' },
  { id: 'natural_long', labelEn: 'Natural Long Hair', labelMm: 'ဆံပင်ရှည် သဘာဝ', prompt: 'natural glossy dark hair styled softly over shoulders with subtle floral hairpin' },
  { id: 'classic_groom', labelEn: 'Clean Classic Grooming', labelMm: 'သပ်ရပ်သော အမျိုးသားဆံပင်', prompt: 'clean neatly combed black hair with natural masculine grooming' },
  { id: 'gaung_baung', labelEn: 'Traditional Headpiece', labelMm: 'ရိုးရာ ခေါင်းပေါင်း', prompt: 'authentic ceremonial silk Gaung Baung or traditional ethnic headpiece' }
];

const PROPS: OptionItem[] = [
  { id: 'none', labelEn: 'None', labelMm: 'မထည့်ပါ', prompt: '' },
  { id: 'pathein_parasol', labelEn: 'Pathein Parasol', labelMm: 'ပုသိမ်ထီး', prompt: 'holding a hand-painted traditional Burmese Pathein oiled-paper parasol' },
  { id: 'mogok_ruby', labelEn: 'Mogok Ruby & Gold', labelMm: 'မိုးကုတ်ပတ္တမြားနှင့် ရွှေ', prompt: 'wearing authentic antique Burmese gold jewelry set with deep red Mogok rubies and pearls' },
  { id: 'lotus_bouquet', labelEn: 'Fresh Lotus Flowers', labelMm: 'ကြာပန်းစည်း', prompt: 'holding fresh pink temple lotus blossoms gently in hand' }
];

const LOCATIONS: OptionItem[] = [
  {
    id: 'bagan',
    labelEn: 'Bagan Ancient Pagodas',
    labelMm: 'ပုဂံ ရှေးဟောင်းစေတီများ',
    prompt: 'ancient terracotta brick pagodas of Bagan plains stretching into soft golden horizon mist'
  },
  {
    id: 'mandalay_palace',
    labelEn: 'Mandalay Royal Palace',
    labelMm: 'မန္တလေး နန်းတွင်း',
    prompt: 'carved golden teakwood colonnade of historic Mandalay Royal Palace with warm carved pillars'
  },
  {
    id: 'inle_lake',
    labelEn: 'Inle Lake Wooden Boat',
    labelMm: 'အင်းလေးကန်',
    prompt: 'tranquil mirror-like waters of Inle Lake surrounded by misty Shan mountain silhouettes and wooden longboats'
  },
  {
    id: 'shwedagon',
    labelEn: 'Golden Pagoda Terrace',
    labelMm: 'ရွှေတိဂုံ စေတီရင်ပြင်',
    prompt: 'glowing gilded pagoda terrace with warm marble reflection and serene architectural details'
  },
  {
    id: 'u_bein',
    labelEn: 'U Bein Teak Bridge',
    labelMm: 'ဦးပိန်တံတား',
    prompt: 'weathered historic teakwood walkway of U Bein Bridge overlooking calm Taungthaman Lake'
  },
  {
    id: 'clean_studio',
    labelEn: 'Clean Daylight Studio',
    labelMm: 'စတူဒီယို အဖြူသန့်သန့်',
    prompt: 'minimalist luxury daylight portrait studio with soft ivory linen backdrop and architectural window light'
  }
];

const LIGHTINGS: OptionItem[] = [
  {
    id: 'golden_hour',
    labelEn: 'Golden Hour Sunset',
    labelMm: 'ရွှေရောင် ဆည်းဆာ',
    prompt: 'warm 5200K golden hour sunlight creating soft rim light along hair and gentle cheek shadow fall-off'
  },
  {
    id: 'dawn_mist',
    labelEn: 'Soft Dawn Mist',
    labelMm: 'မနက်ခင်း မြူခိုး',
    prompt: 'cool-warm morning sunrise light diffusing gently through atmospheric valley mist'
  },
  {
    id: 'studio_softbox',
    labelEn: 'Studio Softbox',
    labelMm: 'စတူဒီယို Softbox',
    prompt: 'balanced 5500K commercial studio softbox key light with natural catchlights and soft shadow fill'
  },
  {
    id: 'candle_lantern',
    labelEn: 'Warm Oil Lamps',
    labelMm: 'ဆီမီးအလင်းရောင်',
    prompt: 'intimate warm amber oil-lamp and lantern candlelight glow against rich evening depth'
  }
];

const CAMERAS: OptionItem[] = [
  {
    id: 'portrait_85',
    labelEn: '85mm f/1.4 Portrait',
    labelMm: '85mm Portrait',
    prompt: 'shot on Hasselblad X2D 100C with 85mm f/1.4 prime portrait lens, creamy natural bokeh, razor-sharp iris catchlights'
  },
  {
    id: 'candid_35',
    labelEn: '35mm Documentary',
    labelMm: '35mm သဘာဝရိုက်ချက်',
    prompt: 'shot on Leica M11 with 35mm Summilux f/1.4 lens, candid environmental storytelling framing'
  },
  {
    id: 'editorial_50',
    labelEn: '50mm Full-Body Editorial',
    labelMm: '50mm တစ်ကိုယ်လုံးပုံ',
    prompt: 'full-length fashion editorial photograph on 50mm f/1.8 lens showing complete silk weave and graceful posture'
  },
  {
    id: 'closeup_105',
    labelEn: '105mm Close-Up Beauty',
    labelMm: '105mm မျက်နှာအနီးကပ်',
    prompt: 'intimate close-up beauty portrait on 105mm macro portrait lens revealing real skin micro-pores and fine embroidery'
  }
];

const RATIOS = ['4:5', '1:1', '9:16', '16:9', '3:2'] as const;
const FORMATS = [
  { id: 'photo-studio', label: '35mm Photo Studio' },
  { id: 'midjourney', label: 'Midjourney v6.1' },
  { id: 'flux', label: 'Flux / Nano Banana' }
] as const;

const STEP_LABELS = [
  { num: 1, title: 'Subject', titleMm: 'လူပုံ / မျက်နှာ' },
  { num: 2, title: 'Attire details', titleMm: 'ဝတ်စုံ / သနပ်ခါး' },
  { num: 3, title: 'Scene & light', titleMm: 'နောက်ခံ / အလင်း' },
  { num: 4, title: 'Color & finish', titleMm: 'Filter & အပြီးသတ်' }
];

export const BurmesePromptStudio4Step: React.FC<BurmesePromptStudio4StepProps> = ({
  onBackToPortal,
  onSendToPhotoStudio,
  savedPrompts = [],
  onSavePrompt,
  onDeleteSavedPrompt
}) => {
  const [qualityTier, , tierMeta] = useQualityTier();
  const [step, setStep] = useState<number>(1);

  // Step 1: Subject + Subject Reference Photo
  const [subjectId, setSubjectId] = useState<string>('woman');
  const [ethnicityId, setEthnicityId] = useState<string>('bamar');
  const [faceRefPhoto, setFaceRefPhoto] = useState<string | null>(null);

  // Step 2: Attire Details + Attire Reference Photo
  const [attireId, setAttireId] = useState<string>('luntaya_acheik');
  const [thanakaId, setThanakaId] = useState<string>('soft_circles');
  const [hairId, setHairId] = useState<string>('sadon_jasmine');
  const [propId, setPropId] = useState<string>('none');
  const [attireRefPhoto, setAttireRefPhoto] = useState<string | null>(null);

  // Step 3: Scene & Lighting + Scene Reference Photo
  const [locationId, setLocationId] = useState<string>('bagan');
  const [lightingId, setLightingId] = useState<string>('golden_hour');
  const [sceneRefPhoto, setSceneRefPhoto] = useState<string | null>(null);

  // Step 4: Camera + Phone-Filter Color Grading + Client Request Notes
  const [cameraId, setCameraId] = useState<string>('portrait_85');
  const [colorFilterId, setColorFilterId] = useState<string>('portra_warm');
  const [filterIntensity, setFilterIntensity] = useState<number>(85);
  const [showOriginalCompare, setShowOriginalCompare] = useState<boolean>(false);
  const [fullscreenOpen, setFullscreenOpen] = useState<boolean>(false);
  const [customNote, setCustomNote] = useState<string>('');

  // Output & Direct Composition Controls
  const [aspectRatio, setAspectRatio] = useState<string>('4:5');
  const [resolutionTier, setResolutionTier] = useState<'1k' | '2k'>('1k');
  const [outputFormat, setOutputFormat] = useState<'photo-studio' | 'midjourney' | 'flux'>('photo-studio');
  const [aiEnhancedPrompt, setAiEnhancedPrompt] = useState<string | null>(null);
  const [aiExplanationMm, setAiExplanationMm] = useState<string | null>(null);
  const [isEnhancing, setIsEnhancing] = useState<boolean>(false);
  const [isComposing, setIsComposing] = useState<boolean>(false);
  const [composeStage, setComposeStage] = useState<string>('');
  const [composedImage, setComposedImage] = useState<string | null>(null);
  const [composedProvider, setComposedProvider] = useState<string>('');
  const [enhanceError, setEnhanceError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [savedNotice, setSavedNotice] = useState<boolean>(false);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [showPromptDrawer, setShowPromptDrawer] = useState<boolean>(false);

  const faceInputRef = useRef<HTMLInputElement>(null);
  const attireInputRef = useRef<HTMLInputElement>(null);
  const sceneInputRef = useRef<HTMLInputElement>(null);

  const selectedSubject = SUBJECTS.find(s => s.id === subjectId) || SUBJECTS[0];
  const selectedEthnicity = ETHNICITIES.find(e => e.id === ethnicityId) || ETHNICITIES[0];
  const selectedAttire = ATTIRES.find(a => a.id === attireId) || ATTIRES[0];
  const selectedThanaka = THANAKA_OPTIONS.find(t => t.id === thanakaId) || THANAKA_OPTIONS[0];
  const selectedHair = HAIRSTYLES.find(h => h.id === hairId) || HAIRSTYLES[0];
  const selectedProp = PROPS.find(p => p.id === propId) || PROPS[0];
  const selectedLocation = LOCATIONS.find(l => l.id === locationId) || LOCATIONS[0];
  const selectedLighting = LIGHTINGS.find(l => l.id === lightingId) || LIGHTINGS[0];
  const selectedCamera = CAMERAS.find(c => c.id === cameraId) || CAMERAS[0];
  const selectedColorFilter = getColorFilterById(colorFilterId);

  // Sample photo for Phone-Filter live thumbnail preview (prioritizes result -> subject -> scene -> attire)
  const filterThumbSample = composedImage || faceRefPhoto || sceneRefPhoto || attireRefPhoto || null;

  const activeReferencePhotos = useMemo(() => {
    const list: { url: string; name: string; role: 'character' | 'garment' | 'background' }[] = [];
    if (faceRefPhoto) list.push({ url: faceRefPhoto, name: 'Subject Face Identity', role: 'character' });
    if (attireRefPhoto) list.push({ url: attireRefPhoto, name: 'Attire Garment Reference', role: 'garment' });
    if (sceneRefPhoto) list.push({ url: sceneRefPhoto, name: 'Scene & Lighting Plate', role: 'background' });
    return list;
  }, [faceRefPhoto, attireRefPhoto, sceneRefPhoto]);

  // Auto-compiled clean master prompt
  const livePrompt = useMemo(() => {
    const refDirectives: string[] = [];
    if (faceRefPhoto) {
      refDirectives.push('Preserve 100% exact facial identity, age, bone structure, eyes, nose, and lips of the subject from the Subject reference photo with zero distortion.');
    }
    if (attireRefPhoto) {
      refDirectives.push('Transfer ONLY the exact outfit, silk weave, colors, and embroidery from the Attire reference photo onto the subject (strictly ignore any model face in the Attire photo).');
    }
    if (sceneRefPhoto) {
      refDirectives.push('Place the subject naturally inside the exact Scene & Lighting reference photo environment, matching directional key light, edge rim light, Kelvin color temperature, and ground contact shadows.');
    }

    const parts = [
      `Raw 35mm optical photograph of ${selectedSubject.prompt} (${selectedEthnicity.prompt}), wearing ${attireRefPhoto ? 'the exact attire shown in the Attire reference photo' : selectedAttire.prompt}`,
      selectedHair.prompt,
      selectedThanaka.prompt,
      selectedProp.prompt,
      `photographed at ${sceneRefPhoto ? 'the exact location and backdrop from the Scene reference photo' : selectedLocation.prompt}`,
      `illuminated by ${selectedLighting.prompt}`,
      selectedCamera.prompt,
      selectedColorFilter.promptCue,
      customNote.trim() ? `Client request & creative direction: ${customNote.trim()}` : '',
      'natural epidermal skin micro-pores, authentic fabric weave, strictly real candid photography with zero 3D CGI or plastic airbrushing'
    ].filter(Boolean);

    const base = `${refDirectives.length > 0 ? `${refDirectives.join(' ')} ` : ''}${parts.join(', ')}.`;
    if (outputFormat === 'midjourney') {
      return `${base} --ar ${aspectRatio} --style raw --v 6.1`;
    }
    return `${base} --ar ${aspectRatio}`;
  }, [
    faceRefPhoto,
    attireRefPhoto,
    sceneRefPhoto,
    selectedSubject,
    selectedEthnicity,
    selectedAttire,
    selectedHair,
    selectedThanaka,
    selectedProp,
    selectedLocation,
    selectedLighting,
    selectedCamera,
    selectedColorFilter,
    customNote,
    aspectRatio,
    outputFormat
  ]);

  const activePrompt = aiEnhancedPrompt ?? livePrompt;

  // Clear AI override whenever user clicks a new option so live preview stays honest
  const markEdited = () => {
    if (aiEnhancedPrompt) {
      setAiEnhancedPrompt(null);
      setAiExplanationMm(null);
    }
  };

  const handleReset = () => {
    setStep(1);
    setSubjectId('woman');
    setEthnicityId('bamar');
    setFaceRefPhoto(null);
    setAttireId('luntaya_acheik');
    setThanakaId('soft_circles');
    setHairId('sadon_jasmine');
    setPropId('none');
    setAttireRefPhoto(null);
    setLocationId('bagan');
    setLightingId('golden_hour');
    setSceneRefPhoto(null);
    setCameraId('portrait_85');
    setColorFilterId('portra_warm');
    setFilterIntensity(85);
    setShowOriginalCompare(false);
    setCustomNote('');
    setAspectRatio('4:5');
    setAiEnhancedPrompt(null);
    setAiExplanationMm(null);
    setComposedImage(null);
    setComposedProvider('');
    setEnhanceError(null);
  };

  const handleImageFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (dataUrl: string | null) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      if (typeof ev.target?.result === 'string') {
        setter(ev.target.result);
        markEdited();
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Direct Multi-Reference Composition Engine (Vision Blueprint -> Role-Tagged Image Generation)
  const handleComposeAndGenerate = async (overrideResolution?: '1k' | '2k') => {
    setEnhanceError(null);
    setIsComposing(true);
    const targetRes = overrideResolution || (tierMeta.isPro ? '2k' : resolutionTier);

    try {
      // Stage 1: Vision Pre-Scan & Relighting Composition Blueprint
      setComposeStage(
        activeReferencePhotos.length > 0
          ? `Analyzing ${activeReferencePhotos.length} reference photo(s) & matching lighting...`
          : 'Building Myanmar studio photography blueprint...'
      );

      let finalPrompt = activePrompt;
      try {
        const bpRes = await fetchWithTimeout('/api/burmese-studio/compose-blueprint', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          timeoutMs: 60_000,
          body: JSON.stringify({
            subjectImage: faceRefPhoto,
            attireImage: attireRefPhoto,
            sceneImage: sceneRefPhoto,
            promptDraft: livePrompt,
            colorPresetLabel: selectedColorFilter.label,
            colorPresetPrompt: selectedColorFilter.promptCue,
            clientNotes: customNote.trim(),
            aspectRatio,
            qualityTier
          })
        });
        const bpData = await bpRes.json();
        if (bpRes.ok && bpData?.composedPrompt) {
          finalPrompt = bpData.composedPrompt;
          setAiEnhancedPrompt(bpData.composedPrompt);
          if (bpData.visionSummaryMm) setAiExplanationMm(bpData.visionSummaryMm);
        }
      } catch {
        // Fallback smoothly to livePrompt if blueprint call skips
      }

      // Stage 2: Role-Tagged Multi-Reference Composition Image Render
      setComposeStage(`Composing ${targetRes.toUpperCase()} studio photograph...`);
      const genRes = await fetchWithTimeout('/api/photo-studio/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        timeoutMs: 110_000,
        body: JSON.stringify({
          prompt: finalPrompt,
          model: tierMeta.isPro || targetRes === '2k' ? 'nano-banana-pro' : 'nano-banana-2',
          aspectRatio,
          resolution: targetRes,
          qualityTier,
          studioType: 'burmese',
          count: 1,
          referenceImage: faceRefPhoto || attireRefPhoto || sceneRefPhoto || null,
          referenceImages: activeReferencePhotos.map(r => r.url),
          referenceImagesWithRoles: activeReferencePhotos,
          location: sceneRefPhoto ? null : selectedLocation.labelEn,
          lighting: selectedLighting.labelEn
        })
      });
      const genData = await genRes.json();
      const outUrl = genData?.imageUrl || genData?.images?.[0] || null;
      if (!genRes.ok || !genData?.success || !outUrl) {
        throw new Error(genData?.error || 'Could not generate composed image.');
      }

      setComposedImage(outUrl);
      setComposedProvider(genData.provider || 'Nano Banana Pro');
      setShowOriginalCompare(false);
      window.dispatchEvent(new CustomEvent('showcare-central-auth-changed'));
    } catch (err: any) {
      setEnhanceError(err?.message || 'Composition generation failed.');
    } finally {
      setIsComposing(false);
      setComposeStage('');
    }
  };

  const handleDownloadFilteredPhoto = async () => {
    if (!composedImage) return;
    setIsDownloading(true);
    try {
      const baked = await renderFilteredImageToDataUrl(
        composedImage,
        showOriginalCompare ? 'natural_raw' : colorFilterId,
        filterIntensity
      );
      const a = document.createElement('a');
      a.href = baked;
      a.download = `burmese-studio-${colorFilterId}-${Date.now()}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setTimeout(() => setIsDownloading(false), 300);
    }
  };

  // Real working Gemini / Pro AI Polish calling /api/generate-prompt
  const handleAiEnhance = async () => {
    setEnhanceError(null);
    setIsEnhancing(true);
    try {
      const res = await fetchWithTimeout('/api/generate-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        timeoutMs: 45_000,
        body: JSON.stringify({
          mode: 'single',
          language: 'my',
          qualityTier,
          customInstruction: `Refine this Myanmar cultural photography specification into one concise, vivid, photorealistic 35mm photography prompt preserving every Burmese detail (and translating any Myanmar note cleanly into visual English): ${livePrompt}`,
          selection: {
            subject: selectedSubject.labelEn,
            archetype: `${selectedEthnicity.labelEn} ${selectedSubject.labelEn}`,
            attire: selectedAttire.labelEn,
            location: selectedLocation.labelEn,
            lighting: selectedLighting.labelEn,
            camera: selectedCamera.labelEn,
            aspectRatio
          }
        })
      });
      const data = await res.json();
      const enhanced = data?.promptData?.masterPrompt || data?.prompt;
      if (!res.ok || !enhanced) {
        throw new Error(data?.error || 'Could not enhance prompt right now.');
      }
      setAiEnhancedPrompt(enhanced);
      if (data?.promptData?.burmeseExplanation) {
        setAiExplanationMm(data.promptData.burmeseExplanation);
      }
    } catch (err: any) {
      setEnhanceError(err?.message || 'AI enhance failed.');
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(activePrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSave = () => {
    onSavePrompt?.(activePrompt, {
      archetype: `${selectedEthnicity.labelEn} ${selectedSubject.labelEn}`,
      setting: selectedLocation.labelEn,
      ratio: aspectRatio
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleSendToPhoto = () => {
    onSendToPhotoStudio(activePrompt, {
      ratio: aspectRatio,
      referencePhoto: faceRefPhoto || attireRefPhoto || sceneRefPhoto || null,
      referencePhotos: activeReferencePhotos,
      chosenOptions: [
        { label: 'Subject', value: selectedSubject.labelEn },
        { label: 'Ethnicity', value: selectedEthnicity.labelEn },
        { label: 'Attire', value: attireRefPhoto ? 'Custom Attire Photo' : selectedAttire.labelEn },
        { label: 'Location', value: sceneRefPhoto ? 'Custom Scene Photo' : selectedLocation.labelEn },
        { label: 'Color Filter', value: selectedColorFilter.label }
      ]
    });
  };

  const renderReferenceUploadCard = (params: {
    label: string;
    badge: string;
    helperMm: string;
    helperEn: string;
    photo: string | null;
    onClear: () => void;
    inputRef: React.RefObject<HTMLInputElement | null>;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  }) => (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <label className="text-[14px] font-semibold text-[#101214] truncate">{params.label}</label>
          <span className="px-2 py-0.5 rounded-[4px] bg-[#e9f2fe] text-[#1868db] text-[11px] font-semibold whitespace-nowrap">
            {params.badge}
          </span>
        </div>
        {params.photo && (
          <button
            type="button"
            onClick={() => {
              params.onClear();
              markEdited();
            }}
            className="text-[12px] font-medium text-[#1868db] hover:underline cursor-pointer shrink-0"
          >
            Remove
          </button>
        )}
      </div>

      <div
        onClick={() => params.inputRef.current?.click()}
        className={`rounded-[8px] border-2 border-dashed px-4 py-3.5 flex items-center gap-3.5 cursor-pointer transition-colors ${
          params.photo
            ? 'border-[#1868db] bg-[#e9f2fe]/35'
            : 'border-[#dfe1e6] hover:border-[#1868db] bg-[#fafbfc]'
        }`}
      >
        {params.photo ? (
          <div className="flex items-center gap-3.5 w-full min-w-0">
            <img
              src={params.photo}
              alt={params.label}
              className="w-16 h-16 rounded-[6px] object-cover border border-[#dddee1] bg-white shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-semibold text-[#101214] flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#1868db] shrink-0" />
                <span className="truncate">Reference photo ready</span>
              </div>
              <p className="font-myanmar text-[12px] text-[#505258] mt-0.5 truncate">{params.helperMm}</p>
            </div>
            <span className="px-2.5 py-1 rounded-[4px] bg-white border border-[#dddee1] text-[12px] font-medium text-[#292a2e] shrink-0">
              Change
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-3 text-[#505258] w-full">
            <div className="w-10 h-10 rounded-[8px] bg-[#e9f2fe] flex items-center justify-center text-[#1868db] shrink-0">
              <Upload className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[13.5px] font-semibold text-[#101214]">{params.helperEn}</div>
              <div className="font-myanmar text-[12px] text-[#505258] mt-0.5">{params.helperMm}</div>
            </div>
          </div>
        )}
        <input ref={params.inputRef} type="file" accept="image/*" onChange={params.onChange} className="hidden" />
      </div>
    </div>
  );

  const renderChoiceGrid = (
    items: OptionItem[],
    activeId: string,
    onSelect: (id: string) => void,
    colsClass = 'grid-cols-2 sm:grid-cols-3'
  ) => (
    <div className={`grid ${colsClass} gap-2.5`}>
      {items.map(item => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onSelect(item.id);
              markEdited();
            }}
            className={`px-3.5 py-3 rounded-[8px] border text-left transition-colors cursor-pointer ${
              active
                ? 'bg-[#e9f2fe] border-[#1868db] text-[#101214]'
                : 'bg-white border-[#dddee1] hover:border-[#b7b9be] text-[#292a2e]'
            }`}
          >
            <div className={`text-[14px] font-semibold leading-snug ${active ? 'text-[#1868db]' : 'text-[#101214]'}`}>
              {item.labelEn}
            </div>
            <div className="font-myanmar text-[12px] text-[#505258] mt-0.5 truncate">
              {item.labelMm}
            </div>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-[#ffffff] text-[#292a2e] flex flex-col antialiased">
      {/* Bitbucket 68px Sticky Navbar */}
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
              Burmese Prompt Studio
            </h1>
            <p className="text-[12px] text-[#505258] hidden sm:block truncate">
              4-step Myanmar cultural &amp; portrait prompt builder
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <div className="hidden xl:block">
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

          <button
            type="button"
            onClick={() => handleComposeAndGenerate()}
            disabled={isComposing}
            className="h-10 px-4 sm:px-5 bb-pill-primary text-[13.5px] sm:text-[14px] inline-flex items-center gap-1.5 disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            {isComposing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
            <span>{isComposing ? 'Composing...' : 'Compose Photo'}</span>
          </button>
        </div>
      </header>

      {/* Clean Horizontal 4-Step Progress Bar with Attached-Reference Indicators */}
      <div className="w-full border-b border-[#dddee1] bg-[#f8f8f8]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-3 grid grid-cols-4 gap-2">
          {STEP_LABELS.map(s => {
            const isCurrent = step === s.num;
            const isDone = step > s.num;
            const hasPhoto =
              (s.num === 1 && !!faceRefPhoto) ||
              (s.num === 2 && !!attireRefPhoto) ||
              (s.num === 3 && !!sceneRefPhoto) ||
              (s.num === 4 && colorFilterId !== 'natural_raw');
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num)}
                className={`relative flex items-center gap-2.5 px-2.5 sm:px-3 py-2 rounded-[8px] border text-left transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-white border-[#1868db] shadow-2xs'
                    : 'bg-transparent border-transparent hover:bg-white/70'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full text-[12px] font-bold flex items-center justify-center shrink-0 ${
                    isCurrent
                      ? 'bg-[#1868db] text-white'
                      : isDone
                        ? 'bg-[#5b7f24] text-white'
                        : 'bg-[#f0f1f2] text-[#505258]'
                  }`}
                >
                  {isDone ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : s.num}
                </span>
                <div className="min-w-0 hidden sm:block flex-1">
                  <div className={`text-[13px] font-semibold truncate flex items-center gap-1.5 ${isCurrent ? 'text-[#1868db]' : 'text-[#101214]'}`}>
                    <span className="truncate">{s.title}</span>
                    {hasPhoto && <span className="w-1.5 h-1.5 rounded-full bg-[#1868db] shrink-0" />}
                  </div>
                  <div className="font-myanmar text-[11px] text-[#505258] truncate">{s.titleMm}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        
        {/* LEFT COLUMN (7 cols): Active Step Card */}
        <main className="lg:col-span-7 bb-card-bordered p-5 sm:p-7 space-y-6">
          {step === 1 && (
            <>
              <div className="space-y-1">
                <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#1868db]">Step 1 of 4</p>
                <h2 className="text-[22px] sm:text-[24px] font-bold text-[#101214]">Subject &amp; face reference</h2>
                <p className="text-[14px] text-[#505258]">Upload the client&apos;s portrait to lock facial identity, then pick subject &amp; ethnicity.</p>
              </div>

              {renderReferenceUploadCard({
                label: 'Subject / Face reference photo',
                badge: '100% Face Lock',
                helperEn: 'Upload client portrait photo (optional)',
                helperMm: 'မူရင်းမျက်နှာအတိုင်း ၁၀၀% ထုတ်လုပ်လိုပါက မျက်နှာပုံ ၁ ပုံထည့်ပါ',
                photo: faceRefPhoto,
                onClear: () => setFaceRefPhoto(null),
                inputRef: faceInputRef,
                onChange: e => handleImageFileUpload(e, setFaceRefPhoto)
              })}

              <div className="space-y-3 pt-2 border-t border-[#dddee1]">
                <label className="text-[14px] font-semibold text-[#101214] block">Who is in the photo?</label>
                {renderChoiceGrid(SUBJECTS, subjectId, setSubjectId, 'grid-cols-2 sm:grid-cols-3')}
              </div>

              <div className="space-y-3 pt-2 border-t border-[#dddee1]">
                <label className="text-[14px] font-semibold text-[#101214] block">Myanmar ethnicity</label>
                {renderChoiceGrid(ETHNICITIES, ethnicityId, setEthnicityId, 'grid-cols-2 sm:grid-cols-4')}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="space-y-1">
                <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#1868db]">Step 2 of 4</p>
                <h2 className="text-[22px] sm:text-[24px] font-bold text-[#101214]">Attire &amp; details</h2>
                <p className="text-[14px] text-[#505258]">Upload any dress/acheik reference photo (only the outfit is copied, never the model&apos;s face) or pick a preset.</p>
              </div>

              {renderReferenceUploadCard({
                label: 'Attire / Outfit reference photo',
                badge: 'Garment Only',
                helperEn: 'Upload custom dress, Acheik, or Taikpon photo (optional)',
                helperMm: 'ကြိုက်နှစ်သက်ရာ ဝတ်စုံပုံထည့်ပါ (ဝတ်စုံအထည်သားသာ ယူပြီး မျက်နှာမကူးပါ)',
                photo: attireRefPhoto,
                onClear: () => setAttireRefPhoto(null),
                inputRef: attireInputRef,
                onChange: e => handleImageFileUpload(e, setAttireRefPhoto)
              })}

              <div className="space-y-3 pt-2 border-t border-[#dddee1]">
                <label className="text-[14px] font-semibold text-[#101214] block">
                  Traditional attire preset {attireRefPhoto ? <span className="text-[12px] font-normal text-[#505258]">(custom photo active)</span> : null}
                </label>
                {renderChoiceGrid(ATTIRES, attireId, setAttireId, 'grid-cols-1 sm:grid-cols-2')}
              </div>

              <div className="space-y-3 pt-2 border-t border-[#dddee1]">
                <label className="text-[14px] font-semibold text-[#101214] block">Hairstyle</label>
                {renderChoiceGrid(HAIRSTYLES, hairId, setHairId, 'grid-cols-2')}
              </div>

              <div className="space-y-3 pt-2 border-t border-[#dddee1]">
                <label className="text-[14px] font-semibold text-[#101214] block">Thanaka</label>
                {renderChoiceGrid(THANAKA_OPTIONS, thanakaId, setThanakaId, 'grid-cols-2 sm:grid-cols-4')}
              </div>

              <div className="space-y-3 pt-2 border-t border-[#dddee1]">
                <label className="text-[14px] font-semibold text-[#101214] block">Jewelry &amp; props</label>
                {renderChoiceGrid(PROPS, propId, setPropId, 'grid-cols-2 sm:grid-cols-4')}
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="space-y-1">
                <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#1868db]">Step 3 of 4</p>
                <h2 className="text-[22px] sm:text-[24px] font-bold text-[#101214]">Scene &amp; lighting</h2>
                <p className="text-[14px] text-[#505258]">Upload a backdrop/lighting reference photo for automatic optical relighting, or select a Myanmar scene.</p>
              </div>

              {renderReferenceUploadCard({
                label: 'Scene & Lighting reference photo',
                badge: 'Auto Relight',
                helperEn: 'Upload custom background or studio lighting photo (optional)',
                helperMm: 'နောက်ခံရှုခင်းနှင့် အလင်းပုံထည့်ပါ — လူနှင့်ဝတ်စုံပေါ် အလင်းအလိုအလျောက် ညှိပေးမည်',
                photo: sceneRefPhoto,
                onClear: () => setSceneRefPhoto(null),
                inputRef: sceneInputRef,
                onChange: e => handleImageFileUpload(e, setSceneRefPhoto)
              })}

              <div className="space-y-3 pt-2 border-t border-[#dddee1]">
                <label className="text-[14px] font-semibold text-[#101214] block">
                  Location preset {sceneRefPhoto ? <span className="text-[12px] font-normal text-[#505258]">(custom scene active)</span> : null}
                </label>
                {renderChoiceGrid(LOCATIONS, locationId, setLocationId, 'grid-cols-1 sm:grid-cols-2')}
              </div>

              <div className="space-y-3 pt-2 border-t border-[#dddee1]">
                <label className="text-[14px] font-semibold text-[#101214] block">Lighting mood</label>
                {renderChoiceGrid(LIGHTINGS, lightingId, setLightingId, 'grid-cols-2')}
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <div className="space-y-1">
                <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#1868db]">Step 4 of 4</p>
                <h2 className="text-[22px] sm:text-[24px] font-bold text-[#101214]">Camera &amp; Color Grading</h2>
                <p className="text-[14px] text-[#505258]">Pick a phone-filter style color grade (live-switchable on your result photo with zero extra credit) and add client notes.</p>
              </div>

              {/* Phone-Filter Style Visual Color Grading Grid */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-[14px] font-semibold text-[#101214]">
                    Color Grading Presets <span className="text-[12px] font-normal text-[#505258]">(Phone Filter Style)</span>
                  </label>
                  <span className="text-[12px] font-semibold text-[#1868db]">{selectedColorFilter.label}</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {PHONE_COLOR_FILTERS.map(filter => {
                    const active = filter.id === colorFilterId;
                    return (
                      <button
                        key={filter.id}
                        type="button"
                        onClick={() => {
                          setColorFilterId(filter.id);
                          setShowOriginalCompare(false);
                          markEdited();
                        }}
                        className={`rounded-[8px] overflow-hidden border text-left transition-colors cursor-pointer bg-white ${
                          active
                            ? 'border-[#1868db] ring-2 ring-[#1868db]/20'
                            : 'border-[#dddee1] hover:border-[#b7b9be]'
                        }`}
                      >
                        {/* Live Filter Swatch / Photo Thumbnail */}
                        <div className="relative h-20 w-full overflow-hidden bg-[#f0f1f2]">
                          {filterThumbSample ? (
                            <>
                              <img
                                src={filterThumbSample}
                                alt={filter.label}
                                className="w-full h-full object-cover"
                                style={{ filter: filter.cssFilter }}
                              />
                              <div
                                className="absolute inset-0 pointer-events-none"
                                style={{ backgroundColor: filter.tintColor }}
                              />
                            </>
                          ) : (
                            <div
                              className="w-full h-full flex items-end justify-end p-2"
                              style={{
                                background: `linear-gradient(135deg, ${filter.swatchColors[0]} 0%, ${filter.swatchColors[1]} 100%)`
                              }}
                            >
                              <span className="w-3.5 h-3.5 rounded-full bg-white/80 border border-black/10" />
                            </div>
                          )}
                          {active && (
                            <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#1868db] text-white flex items-center justify-center">
                              <Check className="w-3 h-3 stroke-[3]" />
                            </span>
                          )}
                        </div>
                        <div className="px-2.5 py-2">
                          <div className={`text-[12.5px] font-semibold truncate ${active ? 'text-[#1868db]' : 'text-[#101214]'}`}>
                            {filter.label}
                          </div>
                          <div className="font-myanmar text-[11px] text-[#505258] truncate">{filter.labelMm}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-[#dddee1]">
                <label className="text-[14px] font-semibold text-[#101214] block">Camera &amp; lens</label>
                {renderChoiceGrid(CAMERAS, cameraId, setCameraId, 'grid-cols-2')}
              </div>

              <div className="space-y-2 pt-2 border-t border-[#dddee1]">
                <label htmlFor="burmese-custom-note" className="text-[14px] font-semibold text-[#101214] block">
                  Client request / composition notes (optional)
                </label>
                <textarea
                  id="burmese-custom-note"
                  rows={3}
                  value={customNote}
                  onChange={e => {
                    setCustomNote(e.target.value);
                    markEdited();
                  }}
                  placeholder="ဥပမာ - ဖောက်သည်က အပြုံးနုနုလေးနဲ့ ဝတ်စုံအပြည့်ပေါ်ချင်တယ်၊ နောက်ခံနည်းနည်း blur ဖြစ်စေချင်တယ်..."
                  className="w-full p-3 rounded-[4px] bg-[#fafbfc] border-2 border-[#dfe1e6] text-[14px] text-[#172b4d] placeholder:text-[#505258] focus:outline-none focus:border-[#1868db] resize-none"
                />
              </div>
            </>
          )}

          {/* Step Footer Navigation */}
          <div className="pt-5 border-t border-[#dddee1] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep(s => Math.max(1, s - 1))}
              disabled={step === 1}
              className="h-10 px-5 bb-pill-outline text-[14px] inline-flex items-center gap-1.5 disabled:opacity-35 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep(s => Math.min(4, s + 1))}
                className="h-10 px-6 bb-pill-primary text-[14px] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Next step</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleComposeAndGenerate()}
                disabled={isComposing}
                className="h-10 px-6 bb-pill-primary text-[14px] inline-flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
              >
                {isComposing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                <span>{isComposing ? 'Composing...' : 'Compose & Generate Result'}</span>
              </button>
            )}
          </div>
        </main>

        {/* RIGHT COLUMN (5 cols): Sticky Live Composition Studio & Phone-Filter Result */}
        <aside className="lg:col-span-5 lg:sticky lg:top-[84px] space-y-5">
          <div className="bb-card-bordered p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-[17px] font-bold text-[#101214]">Live Composition Result</h2>
                <p className="text-[12px] text-[#505258]">
                  {activeReferencePhotos.length > 0
                    ? `${activeReferencePhotos.length} reference photo(s) + ${selectedColorFilter.label}`
                    : `Preset composition + ${selectedColorFilter.label}`}
                </p>
              </div>
              <span className="px-2 py-0.5 rounded-[4px] bg-[#e9f2fe] text-[#1868db] text-[11px] font-semibold">
                {tierMeta.isPro ? tierMeta.shortLabel : 'Smart Draft'}
              </span>
            </div>

            {/* 4-Slot Visual Composition Recipe Bar (click any slot to jump to step) */}
            <div className="grid grid-cols-4 gap-2">
              {[
                { num: 1, title: 'Subject', img: faceRefPhoto, fallback: selectedSubject.labelEn },
                { num: 2, title: 'Attire', img: attireRefPhoto, fallback: selectedAttire.labelEn.split(' ')[0] },
                { num: 3, title: 'Scene', img: sceneRefPhoto, fallback: selectedLocation.labelEn.split(' ')[0] }
              ].map(slot => (
                <button
                  key={slot.num}
                  type="button"
                  onClick={() => setStep(slot.num)}
                  className={`rounded-[6px] border p-1.5 text-left transition-colors cursor-pointer ${
                    step === slot.num ? 'border-[#1868db] bg-[#e9f2fe]/40' : 'border-[#dddee1] bg-[#fafbfc] hover:border-[#b7b9be]'
                  }`}
                >
                  <div className="aspect-square rounded-[4px] overflow-hidden bg-white border border-[#e6e8ec] flex items-center justify-center mb-1">
                    {slot.img ? (
                      <img src={slot.img} alt={slot.title} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-[10px] font-medium text-[#505258] text-center px-1 leading-tight line-clamp-2">
                        {slot.fallback}
                      </span>
                    )}
                  </div>
                  <div className="text-[10.5px] font-semibold text-[#101214] truncate text-center">{slot.title}</div>
                </button>
              ))}

              {/* Slot 4: Active Phone Filter */}
              <button
                type="button"
                onClick={() => setStep(4)}
                className={`rounded-[6px] border p-1.5 text-left transition-colors cursor-pointer ${
                  step === 4 ? 'border-[#1868db] bg-[#e9f2fe]/40' : 'border-[#dddee1] bg-[#fafbfc] hover:border-[#b7b9be]'
                }`}
              >
                <div
                  className="aspect-square rounded-[4px] border border-[#e6e8ec] mb-1"
                  style={{
                    background: `linear-gradient(135deg, ${selectedColorFilter.swatchColors[0]} 0%, ${selectedColorFilter.swatchColors[1]} 100%)`
                  }}
                />
                <div className="text-[10.5px] font-semibold text-[#1868db] truncate text-center">
                  {selectedColorFilter.label.split(' ')[0]}
                </div>
              </button>
            </div>

            {/* Composed Result Photo Canvas + Live Phone-Filter Bar */}
            {composedImage ? (
              <div className="space-y-3">
                <div
                  className="relative rounded-[10px] overflow-hidden border border-[#dddee1] bg-[#f8f9fb] cursor-zoom-in group"
                  onClick={() => setFullscreenOpen(true)}
                >
                  <img
                    src={composedImage}
                    alt="Composed Burmese Studio Result"
                    className="w-full h-auto max-h-[460px] object-contain mx-auto block"
                    style={{
                      filter: showOriginalCompare
                        ? 'none'
                        : buildBlendedCssFilter(selectedColorFilter, filterIntensity)
                    }}
                  />
                  {!showOriginalCompare && (
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        backgroundColor: scaleRgbaAlpha(selectedColorFilter.tintColor, filterIntensity),
                        boxShadow:
                          selectedColorFilter.vignette > 0
                            ? `inset 0 0 90px rgba(10,10,14,${(selectedColorFilter.vignette * (filterIntensity / 100)).toFixed(3)})`
                            : undefined
                      }}
                    />
                  )}

                  {/* Top-left engine badge & top-right Original Compare + Full Screen */}
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-[4px] bg-white/90 border border-[#dddee1] text-[11px] font-semibold text-[#101214] truncate max-w-[50%]">
                      {showOriginalCompare ? 'Original (Unfiltered)' : `${selectedColorFilter.label} · ${filterIntensity}%`}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          setShowOriginalCompare(v => !v);
                        }}
                        className="px-2.5 py-1 rounded-[4px] bg-white/95 hover:bg-white border border-[#dddee1] text-[11px] font-semibold text-[#101214] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3 h-3 text-[#1868db]" />
                        <span>{showOriginalCompare ? 'Show Filter' : 'Original'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          setFullscreenOpen(true);
                        }}
                        title="Open full-screen preview"
                        className="px-2.5 py-1 rounded-[4px] bg-black/70 hover:bg-black/90 text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Maximize2 className="w-3 h-3" />
                        <span>Full Screen</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Live Phone-Filter Quick Switcher Strip (0.1s Instant, Zero Extra Credit!) */}
                <div className="space-y-2 rounded-[8px] bg-[#fafbfc] border border-[#dddee1] p-3">
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span className="font-semibold text-[#101214] inline-flex items-center gap-1.5">
                      <SlidersHorizontal className="w-3.5 h-3.5 text-[#1868db]" />
                      <span>Live Phone Filters (Instant · Free)</span>
                    </span>
                    <span className="font-mono text-[#505258]">{filterIntensity}%</span>
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    {PHONE_COLOR_FILTERS.map(f => {
                      const active = f.id === colorFilterId && !showOriginalCompare;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => {
                            setColorFilterId(f.id);
                            setShowOriginalCompare(false);
                          }}
                          className={`shrink-0 w-16 rounded-[6px] overflow-hidden border text-center cursor-pointer transition-colors bg-white ${
                            active ? 'border-[#1868db] ring-1 ring-[#1868db]' : 'border-[#dddee1] hover:border-[#b7b9be]'
                          }`}
                        >
                          <div className="h-11 w-full overflow-hidden relative bg-[#f0f1f2]">
                            <img
                              src={composedImage}
                              alt={f.label}
                              className="w-full h-full object-cover"
                              style={{ filter: f.cssFilter }}
                            />
                            <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: f.tintColor }} />
                          </div>
                          <div className={`text-[10px] py-1 px-1 truncate font-semibold ${active ? 'text-[#1868db]' : 'text-[#292a2e]'}`}>
                            {f.label.split(' ')[0]}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {colorFilterId !== 'natural_raw' && !showOriginalCompare && (
                    <div className="flex items-center gap-2.5 pt-0.5">
                      <span className="text-[11px] text-[#505258] shrink-0">Strength</span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={filterIntensity}
                        onChange={e => setFilterIntensity(Number(e.target.value))}
                        className="flex-1 accent-[#1868db] cursor-pointer"
                      />
                    </div>
                  )}
                </div>

                {/* Result Download & Upgrade Actions */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadFilteredPhoto}
                    disabled={isDownloading}
                    className="h-10 px-3 bb-pill-primary text-[13px] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {isDownloading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                    <span>Download HD</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleComposeAndGenerate('2k')}
                    disabled={isComposing}
                    className="h-10 px-3 bb-pill-outline text-[13px] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {isComposing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Layers className="w-3.5 h-3.5 text-[#1868db]" />}
                    <span>Re-render 2K Pro</span>
                  </button>
                </div>

                {composedProvider && (
                  <p className="text-[11px] text-[#505258] text-center">Rendered via {composedProvider}</p>
                )}
              </div>
            ) : (
              <div className="rounded-[10px] border border-dashed border-[#cfd3da] bg-[#fafbfc] px-4 py-8 text-center space-y-2">
                <div className="w-10 h-10 rounded-[8px] bg-[#e9f2fe] text-[#1868db] flex items-center justify-center mx-auto">
                  {isComposing ? <Loader2 className="w-5 h-5 animate-spin" /> : <ImageIcon className="w-5 h-5" />}
                </div>
                <div className="text-[14px] font-semibold text-[#101214]">
                  {isComposing ? composeStage || 'Composing your studio photo...' : 'Ready to compose your photo'}
                </div>
                <p className="font-myanmar text-[12px] text-[#505258] max-w-xs mx-auto leading-relaxed">
                  {isComposing
                    ? 'Subject၊ Attire၊ Scene အလင်းနှင့် Color Grading ကို တစ်သားတည်း ပေါင်းစပ်နေပါသည်...'
                    : 'Step 1–4 မှာ ကြိုက်ရာ Reference ပုံများနှင့် Filter ရွေးပြီး အောက်က Compose ခလုတ်ကို နှိပ်ပါ။'}
                </p>
              </div>
            )}

            {aiExplanationMm && (
              <div className="rounded-[6px] bg-[#e9f2fe] px-3.5 py-2.5 text-[12px] font-myanmar text-[#1c2b42] leading-relaxed">
                {aiExplanationMm}
              </div>
            )}

            {enhanceError && (
              <div className="rounded-[4px] bg-red-50 border border-red-200 px-3 py-2 text-[12px] text-red-700">
                {enhanceError}
              </div>
            )}

            {/* Resolution & Aspect Ratio */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-[#505258]">Aspect ratio &amp; output size</span>
                <div className="inline-flex rounded-[4px] border border-[#dddee1] bg-[#f8f9fb] p-0.5 text-[11.5px]">
                  <button
                    type="button"
                    onClick={() => setResolutionTier('1k')}
                    className={`px-2 py-0.5 rounded-[3px] font-semibold cursor-pointer ${
                      resolutionTier === '1k' ? 'bg-white text-[#101214] shadow-2xs' : 'text-[#505258]'
                    }`}
                  >
                    1K Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => setResolutionTier('2k')}
                    className={`px-2 py-0.5 rounded-[3px] font-semibold cursor-pointer ${
                      resolutionTier === '2k' ? 'bg-[#1868db] text-white' : 'text-[#505258]'
                    }`}
                  >
                    2K Pro
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {RATIOS.map(r => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setAspectRatio(r);
                      markEdited();
                    }}
                    className={`flex-1 h-9 rounded-[4px] text-[12px] font-medium border cursor-pointer transition-colors ${
                      aspectRatio === r
                        ? 'bg-[#e9f2fe] border-[#1868db] text-[#1868db] font-semibold'
                        : 'bg-white border-[#dddee1] text-[#292a2e] hover:border-[#b7b9be]'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Primary Compose Button + Secondary Studio Handoff */}
            <div className="space-y-2.5 pt-2 border-t border-[#dddee1]">
              <button
                type="button"
                onClick={() => handleComposeAndGenerate()}
                disabled={isComposing}
                className="w-full h-12 bb-pill-primary text-[15px] inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {isComposing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                <span>
                  {isComposing
                    ? composeStage || 'Composing...'
                    : composedImage
                      ? 'Regenerate Composition'
                      : 'Compose & Generate Photo'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleSendToPhoto}
                className="w-full h-10 bb-pill-outline text-[13px] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Open all references in Photo Studio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Collapsible Master Prompt Drawer */}
            <div className="pt-2 border-t border-[#f0f1f2]">
              <button
                type="button"
                onClick={() => setShowPromptDrawer(v => !v)}
                className="w-full flex items-center justify-between text-[12.5px] font-semibold text-[#505258] hover:text-[#101214] cursor-pointer py-1"
              >
                <span>Master Prompt &amp; AI Polish</span>
                {showPromptDrawer ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showPromptDrawer && (
                <div className="space-y-3 pt-2.5">
                  <textarea
                    value={activePrompt}
                    onChange={e => setAiEnhancedPrompt(e.target.value)}
                    rows={5}
                    className="w-full p-3 rounded-[4px] bg-[#fafbfc] border border-[#dfe1e6] text-[12px] leading-relaxed text-[#172b4d] font-mono focus:outline-none focus:border-[#1868db] resize-y"
                  />

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={handleAiEnhance}
                      disabled={isEnhancing}
                      className="h-9 px-2.5 rounded-full bg-[#e9f2fe] hover:bg-[#d8e8fd] text-[#1868db] text-[12px] font-semibold inline-flex items-center justify-center gap-1 disabled:opacity-60 cursor-pointer"
                    >
                      {isEnhancing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
                      <span>AI Polish</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopy}
                      className="h-9 px-2.5 bb-pill-outline text-[12px] inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-[#5b7f24]" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSave}
                      className="h-9 px-2.5 rounded-full bg-[#f8f8f8] hover:bg-[#f0f1f2] border border-[#dddee1] text-[#101214] text-[12px] font-medium inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      {savedNotice ? <Check className="w-3.5 h-3.5 text-[#5b7f24]" /> : <Bookmark className="w-3.5 h-3.5" />}
                      <span>{savedNotice ? 'Saved' : 'Save'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Inline Saved Prompts List (No separate Vault room needed!) */}
          {savedPrompts.length > 0 && (
            <div className="rounded-[20px] bg-[#f8f8f8] border border-[#dddee1] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[13px] font-bold uppercase tracking-[0.04em] text-[#505258]">
                  Saved prompts ({savedPrompts.length})
                </h3>
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {savedPrompts.map(item => (
                  <div
                    key={item.id}
                    className="rounded-[8px] bg-white border border-[#dddee1] p-3 flex items-start justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => setAiEnhancedPrompt(item.prompt)}
                      className="text-left min-w-0 flex-1 cursor-pointer group"
                    >
                      <div className="text-[13px] font-semibold text-[#101214] group-hover:text-[#1868db] truncate">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-[#505258] line-clamp-1 mt-0.5">
                        {item.prompt}
                      </div>
                    </button>

                    {onDeleteSavedPrompt && (
                      <button
                        type="button"
                        onClick={() => onDeleteSavedPrompt(item.id)}
                        className="text-[#505258] hover:text-red-600 p-1 cursor-pointer shrink-0"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      <FullscreenImageModal
        isOpen={fullscreenOpen}
        onClose={() => setFullscreenOpen(false)}
        items={
          composedImage
            ? [
                {
                  url: composedImage,
                  title: 'Burmese Prompt Studio Composition',
                  subtitle: showOriginalCompare
                    ? 'Original (Unfiltered)'
                    : `${selectedColorFilter.label} · ${filterIntensity}%`,
                  cssFilter: showOriginalCompare
                    ? 'none'
                    : buildBlendedCssFilter(selectedColorFilter, filterIntensity),
                  onDownload: handleDownloadFilteredPhoto
                }
              ]
            : []
        }
      />
    </div>
  );
};
