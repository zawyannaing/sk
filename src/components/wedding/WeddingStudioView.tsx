import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft, ArrowRight, Upload, Check, Plus, Minus, Trash2, Download,
  RefreshCw, Loader2, Sun, X, AlertTriangle, CheckCircle2, Maximize2
} from 'lucide-react';
import { FullscreenImageModal } from '../FullscreenImageModal';
import { fetchWithTimeout } from '../../utils/fetchWithTimeout';
import {
  WeddingCoupleTemplate,
  WeddingPackageBundle,
  WeddingPackageScene,
  WEDDING_CATEGORIES,
  WEDDING_PACKAGE_BUNDLES,
  WEDDING_COLOR_LUTS,
  BRIDAL_RETOUCH_PRESETS,
  getWeddingCoupleTemplates,
  saveCustomWeddingCoupleTemplate,
  deleteCustomWeddingCoupleTemplate
} from '../../data/weddingCoupleTemplatesData';
import {
  analyzeUserFacePhotoQuality,
  applyUnifiedWeddingColorLut,
  type FacePhotoQualityReport
} from '../../utils/weddingColorHarmonizer';
import { QualityTierPill } from '../QualityTierPill';
import { useQualityTier } from '../../utils/qualityTier';
import { CentralAccountControl } from '../CentralAccountBar';

interface VisionLightingBlueprint {
  lightDirection: string;
  colorTemperature: string;
  shadowCharacter: string;
  ambientBounce: string;
  skinToneBaseline?: string;
  bridePosition: 'left' | 'right' | 'center';
  groomPosition: 'left' | 'right' | 'center';
  relightingDirective: string;
}

type VeilStyle = 'fingertip' | 'cathedral' | 'tiara_only' | 'none';
type BouquetStyle = 'white_roses' | 'pink_peonies' | 'royal_orchids' | 'wildflowers';
type GroomSuitStyle = 'classic_black' | 'navy_blue' | 'cream_linen' | 'traditional_taikpon';

interface GeneratedWeddingItem {
  id: string;
  url: string;
  sceneTitle: string;
  templateImage: string;
  lutId: string;
  prompt: string;
  aspectRatio: string;
  createdAt: number;
}

export interface WeddingStudioViewProps {
  onBackToPortal: () => void;
  onOpenPhotoStudio?: (prompt?: string, imageUrl?: string) => void;
  onOpenProfile?: () => void;
}

function sceneToTemplate(pkg: WeddingPackageBundle, scene: WeddingPackageScene): WeddingCoupleTemplate {
  return {
    id: scene.id,
    titleEn: scene.sceneNameEn,
    titleMm: scene.sceneNameMm,
    category: pkg.id.includes('burmese')
      ? 'royal_burmese'
      : pkg.id.includes('vintage')
        ? 'heritage_pagoda'
        : pkg.id.includes('ivory')
          ? 'grand_ballroom'
          : pkg.id.includes('korean')
            ? 'korean_minimalist'
            : 'outdoor_garden',
    categoryLabelEn: pkg.titleEn,
    categoryLabelMm: pkg.titleMm,
    imageUrl: scene.imageUrl,
    brideAttire: scene.brideAttire,
    groomAttire: scene.groomAttire,
    poseAndMood: scene.poseAndMood,
    lightingAndOptics: scene.lightingAndOptics,
    lightingProfile: scene.lightingProfile,
    masterPrompt: scene.masterPrompt,
    aspectRatio: scene.aspectRatio
  };
}

export const WeddingStudioView: React.FC<WeddingStudioViewProps> = ({
  onBackToPortal,
  onOpenPhotoStudio
}) => {
  const [qualityTier, , tierMeta] = useQualityTier();
  // Navigation & gallery mode (Bitbucket DESIGN.md — bright white canvas, single #1868db primary, zero popups)
  const [browseMode, setBrowseMode] = useState<'packages' | 'templates'>('packages');
  const [selectedPackageId, setSelectedPackageId] = useState<string>(WEDDING_PACKAGE_BUNDLES[0].id);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [templates, setTemplates] = useState<WeddingCoupleTemplate[]>(() => getWeddingCoupleTemplates());

  const activePackage =
    WEDDING_PACKAGE_BUNDLES.find(p => p.id === selectedPackageId) || WEDDING_PACKAGE_BUNDLES[0];

  const [activeTemplate, setActiveTemplate] = useState<WeddingCoupleTemplate>(() =>
    sceneToTemplate(WEDDING_PACKAGE_BUNDLES[0], WEDDING_PACKAGE_BUNDLES[0].scenes[0])
  );

  // Photo uploads
  const [uploadMode, setUploadMode] = useState<'single' | 'dual'>('single');
  const [couplePhoto, setCouplePhoto] = useState<string | null>(null);
  const [bridePhoto, setBridePhoto] = useState<string | null>(null);
  const [groomPhoto, setGroomPhoto] = useState<string | null>(null);
  const [coupleQuality, setCoupleQuality] = useState<FacePhotoQualityReport | null>(null);
  const [brideQuality, setBrideQuality] = useState<FacePhotoQualityReport | null>(null);
  const [groomQuality, setGroomQuality] = useState<FacePhotoQualityReport | null>(null);

  // Look Controls
  const [selectedLutId, setSelectedLutId] = useState<string>(WEDDING_PACKAGE_BUNDLES[0].defaultLut);
  const [selectedRetouchId, setSelectedRetouchId] = useState<string>(WEDDING_PACKAGE_BUNDLES[0].defaultRetouch);

  // Expandable Customize & Settings (collapsed by default)
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [veilStyle, setVeilStyle] = useState<VeilStyle>('fingertip');
  const [bouquetStyle, setBouquetStyle] = useState<BouquetStyle>('white_roses');
  const [groomSuitStyle, setGroomSuitStyle] = useState<GroomSuitStyle>('classic_black');
  const [selectedModel, setSelectedModel] = useState<'nano-banana-pro' | 'seedream-5-pro' | 'nano-banana-2'>('nano-banana-pro');
  const [resolutionTier, setResolutionTier] = useState<'1k' | '2k'>('1k');
  const [isUpscaling, setIsUpscaling] = useState<boolean>(false);
  const [fullscreenOpen, setFullscreenOpen] = useState<boolean>(false);
  const [fullscreenIndex, setFullscreenIndex] = useState<number>(0);
  const [pureFaceLock, setPureFaceLock] = useState<boolean>(true);
  const [lightingHarmonization, setLightingHarmonization] = useState<boolean>(true);
  const [postLutUnifier, setPostLutUnifier] = useState<boolean>(true);

  // Live Vision Lighting Blueprint
  const [detectedLighting, setDetectedLighting] = useState<VisionLightingBlueprint | null>(null);
  const [isAnalyzingLighting, setIsAnalyzingLighting] = useState<boolean>(false);

  // Inline Custom Template form
  const [showCustomForm, setShowCustomForm] = useState<boolean>(false);
  const [customTitle, setCustomTitle] = useState<string>('');
  const [customImageUrl, setCustomImageUrl] = useState<string>('');
  const [customBrideAttire, setCustomBrideAttire] = useState<string>('');
  const [customGroomAttire, setCustomGroomAttire] = useState<string>('');

  // Generation & Stage state
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationStatus, setGenerationStatus] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [generatedHistory, setGeneratedHistory] = useState<GeneratedWeddingItem[]>([]);
  const [activeResult, setActiveResult] = useState<GeneratedWeddingItem | null>(null);
  const [stageView, setStageView] = useState<'result' | 'template' | 'original'>('template');

  const coupleInputRef = useRef<HTMLInputElement>(null);
  const brideInputRef = useRef<HTMLInputElement>(null);
  const groomInputRef = useRef<HTMLInputElement>(null);
  const customInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!activeTemplate?.imageUrl) return;
    let cancelled = false;
    setIsAnalyzingLighting(true);

    fetchWithTimeout('/api/wedding/analyze-template-lighting', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageUrl: activeTemplate.imageUrl }),
      timeoutMs: 20_000,
      autoOpenLogin: false
    })
      .then(r => r.json())
      .then(data => {
        if (!cancelled && data?.success && data?.blueprint) {
          setDetectedLighting(data.blueprint);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setIsAnalyzingLighting(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeTemplate?.imageUrl]);

  const handleSelectPackage = (pkg: WeddingPackageBundle) => {
    setSelectedPackageId(pkg.id);
    setSelectedLutId(pkg.defaultLut);
    setSelectedRetouchId(pkg.defaultRetouch);
    const firstScene = pkg.scenes[0];
    if (firstScene) {
      setActiveTemplate(sceneToTemplate(pkg, firstScene));
      setStageView('template');
    }
  };

  const handleSelectScene = (pkg: WeddingPackageBundle, scene: WeddingPackageScene) => {
    setActiveTemplate(sceneToTemplate(pkg, scene));
    setStageView('template');
  };

  const handleSelectTemplate = (tpl: WeddingCoupleTemplate) => {
    setActiveTemplate(tpl);
    setStageView('template');
  };

  const handlePhotoUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    slot: 'couple' | 'bride' | 'groom' | 'custom'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async ev => {
      const dataUrl = ev.target?.result as string;
      if (!dataUrl) return;
      if (slot === 'custom') {
        setCustomImageUrl(dataUrl);
        return;
      }
      const report = await analyzeUserFacePhotoQuality(dataUrl);
      if (slot === 'couple') {
        setCouplePhoto(dataUrl);
        setCoupleQuality(report);
      } else if (slot === 'bride') {
        setBridePhoto(dataUrl);
        setBrideQuality(report);
      } else {
        setGroomPhoto(dataUrl);
        setGroomQuality(report);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveCustomTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customImageUrl) return;
    const title = customTitle.trim() || 'Custom Wedding Scene';
    const created = saveCustomWeddingCoupleTemplate({
      titleEn: title,
      titleMm: title,
      category: 'outdoor_garden',
      categoryLabelEn: 'Custom',
      categoryLabelMm: 'စိတ်ကြိုက်',
      imageUrl: customImageUrl,
      brideAttire: customBrideAttire.trim() || 'tailored bridal wedding gown',
      groomAttire: customGroomAttire.trim() || 'bespoke formal wedding suit',
      poseAndMood: 'Romantic affectionate wedding couple pose',
      lightingAndOptics: 'Natural 35mm editorial wedding lighting, Hasselblad X2D 100C',
      masterPrompt: `Photorealistic 35mm wedding portrait matching the custom template mood. Bride wearing ${customBrideAttire.trim() || 'bridal gown'}, Groom wearing ${customGroomAttire.trim() || 'formal suit'}. --ar 16:9`,
      aspectRatio: '16:9'
    });
    setTemplates(getWeddingCoupleTemplates());
    setBrowseMode('templates');
    setActiveTemplate(created);
    setStageView('template');
    setShowCustomForm(false);
    setCustomTitle('');
    setCustomImageUrl('');
    setCustomBrideAttire('');
    setCustomGroomAttire('');
  };

  const handleDeleteCustom = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    deleteCustomWeddingCoupleTemplate(id);
    const next = getWeddingCoupleTemplates();
    setTemplates(next);
    if (activeTemplate.id === id && next[0]) {
      setActiveTemplate(next[0]);
    }
  };

  const buildWeddingPrompt = () => {
    const veilMap: Record<VeilStyle, string> = {
      fingertip: 'delicate fingertip-length embroidered sheer bridal veil floating softly',
      cathedral: 'floor-length cathedral bridal veil with scalloped lace edges',
      tiara_only: 'crystal bridal tiara and pearl hairpins, no veil',
      none: 'clean bridal updo with subtle fresh flowers, no veil'
    };
    const bouquetMap: Record<BouquetStyle, string> = {
      white_roses: 'fresh bridal bouquet of white avalanche roses and baby\'s breath',
      pink_peonies: 'blush pink peonies and cream garden roses tied with silk ribbon',
      royal_orchids: 'cascading white and purple orchids with jasmine blossoms',
      wildflowers: 'organic eucalyptus, ivory dahlias, and garden wildflowers'
    };
    const suitMap: Record<GroomSuitStyle, string> = {
      classic_black: 'tailored classic black formal wedding suit, white shirt, black silk necktie',
      navy_blue: 'midnight navy tailored wedding suit, white pocket square, black necktie',
      cream_linen: 'refined cream linen wedding suit with crisp open-collar dress shirt',
      traditional_taikpon: 'ceremonial gold-threaded Burmese silk Taikpon jacket with matching silk Paso'
    };

    const currentLut = WEDDING_COLOR_LUTS.find(l => l.id === selectedLutId) || WEDDING_COLOR_LUTS[0];
    const currentRetouch = BRIDAL_RETOUCH_PRESETS.find(r => r.id === selectedRetouchId) || BRIDAL_RETOUCH_PRESETS[0];

    const hasCouple = uploadMode === 'single' && Boolean(couplePhoto);
    const hasBride = uploadMode === 'dual' && Boolean(bridePhoto);
    const hasGroom = uploadMode === 'dual' && Boolean(groomPhoto);
    const hasUploadedFace = hasCouple || hasBride || hasGroom;

    let nextRef = 1;
    const brideRef = hasBride ? nextRef++ : null;
    const groomRef = hasGroom ? nextRef++ : null;
    const coupleRef = hasCouple ? nextRef++ : null;
    const templateRef = nextRef;

    const usePureIdentity = hasUploadedFace && pureFaceLock;

    let openingLine = '';
    let identityBlock = '';

    if (usePureIdentity) {
      const subjectDesc = coupleRef
        ? `the EXACT real couple (both the Bride and the Groom) from Reference Photo #${coupleRef}`
        : [
            brideRef ? `the EXACT Bride from Reference Photo #${brideRef}` : null,
            groomRef ? `the EXACT Groom from Reference Photo #${groomRef}` : null
          ].filter(Boolean).join(' and ');

      openingLine = `Photorealistic 35mm luxury wedding photograph of ${subjectDesc}, transformed into a "${activeTemplate.titleEn}" wedding portrait (${activeTemplate.poseAndMood}).`;
      identityBlock = `
[100% PURE FACIAL IDENTITY LOCK — ZERO AGE SHIFT]:
${brideRef ? `- BRIDE (Ref #${brideRef}): Preserve 100% exact face, youthful age, eyes, nose, lips, skin tone, and hair of the Bride from Reference Photo #${brideRef}.` : ''}
${groomRef ? `- GROOM (Ref #${groomRef}): Preserve 100% exact face, youthful age, jawline, eyes, nose, lips, and hair of the Groom from Reference Photo #${groomRef}. Bare natural eyes (NO glasses unless wearing glasses in Ref #${groomRef}).` : ''}
${coupleRef ? `- BOTH PEOPLE (Ref #${coupleRef}): Preserve 100% exact recognizable faces, youthful age, eyes, eyebrows, nose, lips, skin tone, and hairstyles of BOTH the Bride and Groom from Reference Photo #${coupleRef} with zero age shift. Bare natural eyes (NO glasses unless wearing glasses in Ref #${coupleRef}).` : ''}
- REPLACE BACKGROUND & LIGHTING COMPLETELY: Discard original walls, dark indoor lighting, and backdrop of the uploaded photo; place them physically inside "${activeTemplate.titleEn}" (${activeTemplate.lightingAndOptics}).`;
    } else if (hasUploadedFace) {
      const subjectDesc = coupleRef
        ? `the EXACT real couple from Reference Photo #${coupleRef}`
        : [
            brideRef ? `the EXACT Bride from Reference Photo #${brideRef}` : null,
            groomRef ? `the EXACT Groom from Reference Photo #${groomRef}` : null
          ].filter(Boolean).join(' and ');
      openingLine = `Photorealistic 35mm wedding portrait of ${subjectDesc}, photographed in the exact setting, pose, outfits, and lighting of Reference Photo #${templateRef}.`;
      identityBlock = `
[STRICT IDENTITY LOCK & TEMPLATE MODEL EXCLUSION]:
Preserve 100% exact facial likeness, youthful age, bone structure, and hair of the real couple from the uploaded Reference Photo(s). Completely discard the placeholder models' faces, age, and any eyeglasses from Reference Photo #${templateRef}.`;
    } else {
      openingLine = `Photorealistic 35mm luxury wedding portrait in romantic harmony matching Reference Photo #${templateRef} (${activeTemplate.titleEn}).`;
      identityBlock = `[COUPLE SYNTHESIS]: Natural affectionate wedding couple with real epidermal skin micro-pores and authentic expressions, zero plastic CGI look.`;
    }

    const visionBlock = detectedLighting?.relightingDirective
      || (activeTemplate.lightingProfile
        ? `[TEMPLATE LIGHTING BLUEPRINT]: Key light: ${activeTemplate.lightingProfile.lightDirection}. Color temperature: ${activeTemplate.lightingProfile.colorTemperature}. Shadows: ${activeTemplate.lightingProfile.shadowCharacter}. Bounce: ${activeTemplate.lightingProfile.ambientBounce}.`
        : '');

    const lightingBlock = lightingHarmonization
      ? `${visionBlock}\n[SEAMLESS RELIGHTING]: Re-light both faces to match exact key light direction, Kelvin temperature, cheek shadow fall-off, hair rim light, and neck/chest skin transition of "${activeTemplate.titleEn}" (${activeTemplate.lightingAndOptics}).`
      : '';

    return `${identityBlock}
${openingLine}
- Bride: wearing ${activeTemplate.brideAttire}, styled with ${veilMap[veilStyle]}, holding ${bouquetMap[bouquetStyle]}.
- Groom: wearing ${suitMap[groomSuitStyle]} with boutonnière and formal grooming.
- Scene & Pose: ${activeTemplate.poseAndMood}. Optics: ${activeTemplate.lightingAndOptics}.
${lightingBlock}
${currentLut.promptDirective}
${currentRetouch.promptDirective}
[Optics]: Raw 35mm optical photograph, 85mm f/1.4 portrait lens, natural skin micro-pores, razor-sharp iris catchlights, zero 3D render or plastic airbrushing --ar ${activeTemplate.aspectRatio}`
      .replace(/\s+/g, ' ')
      .trim();
  };

  const handleGenerate = async () => {
    setErrorMsg(null);
    setIsGenerating(true);
    setGenerationStatus('Reading scene lighting and preserving facial identity...');

    try {
      const prompt = buildWeddingPrompt();
      const refs: { url: string; name: string; role: string }[] = [];

      if (uploadMode === 'single' && couplePhoto) {
        refs.push({ url: couplePhoto, name: 'Ref #1: Couple Identity', role: 'character' });
      } else if (uploadMode === 'dual') {
        if (bridePhoto) refs.push({ url: bridePhoto, name: `Ref #${refs.length + 1}: Bride Identity`, role: 'character' });
        if (groomPhoto) refs.push({ url: groomPhoto, name: `Ref #${refs.length + 1}: Groom Identity`, role: 'character' });
      }

      const attachTemplate = refs.length === 0 || !pureFaceLock;
      if (attachTemplate) {
        refs.push({
          url: activeTemplate.imageUrl,
          name: `Ref #${refs.length + 1}: ${activeTemplate.titleEn} (Template Canvas & Lighting)`,
          role: 'composition'
        });
      }

      setGenerationStatus('Locking facial identity and relighting 35mm portrait...');
      const res = await fetchWithTimeout('/api/photo-studio/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        timeoutMs: 110_000,
        body: JSON.stringify({
          prompt,
          model: selectedModel,
          aspectRatio: activeTemplate.aspectRatio || '16:9',
          resolution: tierMeta.isPro ? '2k' : resolutionTier,
          qualityTier,
          studioType: 'wedding',
          count: 1,
          referenceImagesWithRoles: refs
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success || !data.images?.[0]) {
        throw new Error(data.error || 'Image generation failed. Please check API credits and try again.');
      }
      window.dispatchEvent(new CustomEvent('showcare-central-auth-changed'));

      let finalUrl: string = data.images[0];
      if (postLutUnifier) {
        setGenerationStatus('Applying unified film color pass...');
        try {
          finalUrl = await applyUnifiedWeddingColorLut(finalUrl, selectedLutId);
        } catch {}
      }

      const item: GeneratedWeddingItem = {
        id: `wed-${Date.now()}`,
        url: finalUrl,
        sceneTitle: activeTemplate.titleMm || activeTemplate.titleEn,
        templateImage: activeTemplate.imageUrl,
        lutId: selectedLutId,
        prompt,
        aspectRatio: activeTemplate.aspectRatio || '16:9',
        createdAt: Date.now()
      };

      setActiveResult(item);
      setGeneratedHistory(prev => [item, ...prev].slice(0, 12));
      setStageView('result');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Generation failed.');
    } finally {
      setIsGenerating(false);
      setGenerationStatus('');
    }
  };

  const handleDownload = (item: GeneratedWeddingItem) => {
    const a = document.createElement('a');
    a.href = item.url;
    a.download = `wedding-${item.id}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleUpscaleWinner = async (item: GeneratedWeddingItem) => {
    setErrorMsg(null);
    setIsUpscaling(true);
    try {
      const res = await fetchWithTimeout('/api/v1/process-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        timeoutMs: 90_000,
        body: JSON.stringify({
          action: 'upscale',
          image_url: item.url,
          scale_factor: 2,
          resolution: '4k'
        })
      });
      const data = await res.json();
      const upUrl = data?.result_image_url || data?.output_image_url || data?.result_url || data?.imageUrl || data?.images?.[0];
      if (!res.ok || !upUrl) {
        throw new Error(data?.error || 'Upscale failed. Check FAL_KEY or OpenRouter balance.');
      }
      const upgraded: GeneratedWeddingItem = {
        ...item,
        id: `wed-4k-${Date.now()}`,
        url: upUrl,
        sceneTitle: `${item.sceneTitle} (4K HD)`
      };
      setActiveResult(upgraded);
      setGeneratedHistory(prev => [upgraded, ...prev].slice(0, 12));
      setStageView('result');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Upscale failed.');
    } finally {
      setIsUpscaling(false);
    }
  };

  const handleNextSceneInPackage = () => {
    const idx = activePackage.scenes.findIndex(s => s.id === activeTemplate.id);
    const nextIdx = idx >= 0 ? (idx + 1) % activePackage.scenes.length : 0;
    const nextScene = activePackage.scenes[nextIdx];
    if (nextScene) handleSelectScene(activePackage, nextScene);
  };

  const currentLut = WEDDING_COLOR_LUTS.find(l => l.id === selectedLutId) || WEDDING_COLOR_LUTS[0];
  const filteredTemplates =
    selectedCategory === 'all' ? templates : templates.filter(t => t.category === selectedCategory);

  const originalPreviewPhoto = uploadMode === 'single' ? couplePhoto : (bridePhoto || groomPhoto);
  const hasUploadedFace = uploadMode === 'single' ? Boolean(couplePhoto) : (Boolean(bridePhoto) || Boolean(groomPhoto));

  const stageImageSrc =
    stageView === 'result' && activeResult
      ? activeResult.url
      : stageView === 'original' && originalPreviewPhoto
        ? originalPreviewPhoto
        : activeTemplate.imageUrl;

  return (
    <div className="min-h-screen bg-[#ffffff] text-[#292a2e] flex flex-col">
      {/* Bitbucket DESIGN.md 68px Sticky Nav Bar with flush #1868db brand tile */}
      <header className="sticky top-0 z-30 h-[68px] bb-nav flex items-center justify-between pr-4 sm:pr-6">
        <div className="flex items-center h-full min-w-0">
          {/* Flush square Bitbucket brand tile */}
          <button
            type="button"
            onClick={onBackToPortal}
            title="Back to Studio Hub"
            className="w-[68px] h-[68px] bg-[#1868db] hover:bg-[#0052cc] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-6 pl-5 min-w-0">
            <span className="text-[18px] font-bold tracking-[-0.01em] text-[#101214] whitespace-nowrap">
              Wedding Studio
            </span>

            {/* Clean Bitbucket nav-links */}
            <nav className="hidden sm:flex items-center h-[68px] gap-1">
              <button
                type="button"
                onClick={() => setBrowseMode('packages')}
                className={`h-full px-4 text-[15px] border-b-2 transition-colors cursor-pointer ${
                  browseMode === 'packages'
                    ? 'border-[#1868db] text-[#1868db] font-semibold'
                    : 'border-transparent text-[#292a2e] hover:text-[#1868db]'
                }`}
              >
                Packages
              </button>
              <button
                type="button"
                onClick={() => setBrowseMode('templates')}
                className={`h-full px-4 text-[15px] border-b-2 transition-colors cursor-pointer ${
                  browseMode === 'templates'
                    ? 'border-[#1868db] text-[#1868db] font-semibold'
                    : 'border-transparent text-[#292a2e] hover:text-[#1868db]'
                }`}
              >
                All Templates
              </button>
            </nav>
          </div>
        </div>

        {/* Right actions: Quality Tier + Central Account + Custom Template */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="hidden xl:block">
            <QualityTierPill compact />
          </div>
          <CentralAccountControl />

          {onOpenPhotoStudio && (
            <button
              type="button"
              onClick={() => onOpenPhotoStudio(activeResult?.prompt || activeTemplate.masterPrompt, activeResult?.url)}
              className="hidden md:inline-flex items-center gap-1.5 text-[15px] text-[#1868db] hover:text-[#0052cc] font-normal cursor-pointer transition-colors"
            >
              <span>Photo Studio</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <div className="hidden md:block h-5 w-px bg-[#dddee1]" />

          <button
            type="button"
            onClick={() => setShowCustomForm(v => !v)}
            className={`h-10 px-5 rounded-full text-[14px] font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
              showCustomForm
                ? 'bg-[#101214] text-white'
                : 'bg-white text-[#101214] border-2 border-[#101214] hover:bg-[#f8f8f8]'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>Custom template</span>
          </button>
        </div>
      </header>

      {/* Mobile mode tabs */}
      <div className="sm:hidden border-b border-[#dddee1] bg-white px-4 flex items-center gap-4">
        <button
          type="button"
          onClick={() => setBrowseMode('packages')}
          className={`py-3 text-sm border-b-2 cursor-pointer ${
            browseMode === 'packages'
              ? 'border-[#1868db] text-[#1868db] font-semibold'
              : 'border-transparent text-[#292a2e]'
          }`}
        >
          Packages
        </button>
        <button
          type="button"
          onClick={() => setBrowseMode('templates')}
          className={`py-3 text-sm border-b-2 cursor-pointer ${
            browseMode === 'templates'
              ? 'border-[#1868db] text-[#1868db] font-semibold'
              : 'border-transparent text-[#292a2e]'
          }`}
        >
          All Templates
        </button>
      </div>

      {/* Main 1-Section Workspace on Crisp White Canvas (max-w-1280px centered) */}
      <div className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-[368px_1fr] gap-8 items-start">
        
        {/* LEFT COLUMN: Single Hairline-Bordered 20px Bitbucket Control Card */}
        <aside className="lg:sticky lg:top-[92px] space-y-5">
          
          {/* Inline Custom Template Panel (No Popups) */}
          {showCustomForm && (
            <form
              onSubmit={handleSaveCustomTemplate}
              className="bb-card-bordered p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-[18px] font-bold text-[#101214]">Add custom template</h2>
                <button
                  type="button"
                  onClick={() => setShowCustomForm(false)}
                  className="text-[#505258] hover:text-[#101214] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div
                onClick={() => customInputRef.current?.click()}
                className="h-32 rounded-[4px] border-2 border-dashed border-[#dfe1e6] hover:border-[#1868db] bg-[#fafbfc] flex flex-col items-center justify-center cursor-pointer overflow-hidden transition-colors"
              >
                {customImageUrl ? (
                  <img src={customImageUrl} alt="Custom preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="flex flex-col items-center gap-1.5 text-[#505258]">
                    <Upload className="w-4 h-4 text-[#1868db]" />
                    <span className="text-[13px] font-medium text-[#172b4d]">Upload reference image</span>
                  </div>
                )}
                <input
                  ref={customInputRef}
                  type="file"
                  accept="image/*"
                  onChange={e => handlePhotoUpload(e, 'custom')}
                  className="hidden"
                />
              </div>

              <input
                type="text"
                value={customTitle}
                onChange={e => setCustomTitle(e.target.value)}
                placeholder="Template title (e.g. Bagan Sunset)"
                className="w-full h-[42px] px-3 rounded-[4px] bg-[#fafbfc] border-2 border-[#dfe1e6] text-[14px] text-[#091e42] placeholder:text-[#505258] focus:outline-none focus:border-[#1868db]"
              />

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={customBrideAttire}
                  onChange={e => setCustomBrideAttire(e.target.value)}
                  placeholder="Bride gown"
                  className="h-[39px] px-3 rounded-[4px] bg-[#fafbfc] border border-[#dddee1] text-[13px] text-[#172b4d] placeholder:text-[#505258] focus:outline-none focus:border-[#1868db]"
                />
                <input
                  type="text"
                  value={customGroomAttire}
                  onChange={e => setCustomGroomAttire(e.target.value)}
                  placeholder="Groom suit"
                  className="h-[39px] px-3 rounded-[4px] bg-[#fafbfc] border border-[#dddee1] text-[13px] text-[#172b4d] placeholder:text-[#505258] focus:outline-none focus:border-[#1868db]"
                />
              </div>

              <button
                type="submit"
                disabled={!customImageUrl}
                className="w-full h-10 bb-pill-primary text-[14px] disabled:opacity-40 cursor-pointer"
              >
                Save template
              </button>
            </form>
          )}

          {/* Main Flat Hairline-Bordered Card (DESIGN.md: 1px #b7b9be, 20px radius, zero shadow) */}
          <div className="bb-card-bordered divide-y divide-[#dddee1]">
            
            {/* Section 1: Upload Photo */}
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[16px] font-semibold text-[#101214]">1. Couple photo</h2>
                <div className="flex items-center bg-[#f0f1f2] rounded-[4px] p-0.5 text-[12px]">
                  <button
                    type="button"
                    onClick={() => setUploadMode('single')}
                    className={`px-2.5 py-1 rounded-[3px] transition-colors cursor-pointer ${
                      uploadMode === 'single'
                        ? 'bg-white text-[#101214] font-semibold shadow-2xs'
                        : 'text-[#505258] hover:text-[#101214]'
                    }`}
                  >
                    Single photo
                  </button>
                  <button
                    type="button"
                    onClick={() => setUploadMode('dual')}
                    className={`px-2.5 py-1 rounded-[3px] transition-colors cursor-pointer ${
                      uploadMode === 'dual'
                        ? 'bg-white text-[#101214] font-semibold shadow-2xs'
                        : 'text-[#505258] hover:text-[#101214]'
                    }`}
                  >
                    Separate
                  </button>
                </div>
              </div>

              {uploadMode === 'single' ? (
                <div className="space-y-2">
                  <div
                    onClick={() => coupleInputRef.current?.click()}
                    className="relative h-40 rounded-[8px] border-2 border-dashed border-[#dfe1e6] hover:border-[#1868db] bg-[#fafbfc] flex flex-col items-center justify-center cursor-pointer overflow-hidden transition-colors"
                  >
                    {couplePhoto ? (
                      <>
                        <img src={couplePhoto} alt="Uploaded couple" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            setCouplePhoto(null);
                            setCoupleQuality(null);
                          }}
                          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white text-[#101214] border border-[#b7b9be] flex items-center justify-center cursor-pointer hover:bg-[#f8f8f8]"
                          title="Remove photo"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <div className="flex flex-col items-center gap-1.5 px-5 text-center">
                        <div className="w-10 h-10 rounded-full bg-[#e9f2fe] flex items-center justify-center text-[#1868db]">
                          <Upload className="w-4 h-4" />
                        </div>
                        <span className="text-[14px] font-medium text-[#101214]">
                          Upload couple photo
                        </span>
                        <span className="text-[12px] text-[#505258]">
                          စုံတွဲဓာတ်ပုံ ၁ ပုံ ထည့်ပါ (သို့) AI စုံတွဲဖြင့် အစမ်းကြည့်နိုင်ပါသည်
                        </span>
                      </div>
                    )}
                    <input
                      ref={coupleInputRef}
                      type="file"
                      accept="image/*"
                      onChange={e => handlePhotoUpload(e, 'couple')}
                      className="hidden"
                    />
                  </div>

                  {coupleQuality && (
                    <div className="flex items-center gap-1.5 text-[12px] text-[#505258]">
                      {coupleQuality.grade === 'excellent' ? (
                        <CheckCircle2 className="w-4 h-4 text-[#5b7f24] shrink-0" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      )}
                      <span className="truncate">{coupleQuality.summaryMm}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {/* Bride */}
                  <div className="space-y-1.5">
                    <div
                      onClick={() => brideInputRef.current?.click()}
                      className="relative h-32 rounded-[8px] border-2 border-dashed border-[#dfe1e6] hover:border-[#1868db] bg-[#fafbfc] flex flex-col items-center justify-center cursor-pointer overflow-hidden transition-colors"
                    >
                      {bridePhoto ? (
                        <>
                          <img src={bridePhoto} alt="Bride" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              setBridePhoto(null);
                              setBrideQuality(null);
                            }}
                            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-white text-[#101214] border border-[#b7b9be] flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </>
                      ) : (
                        <div className="flex flex-col items-center gap-1 text-center px-2">
                          <Upload className="w-4 h-4 text-[#1868db]" />
                          <span className="text-[13px] font-medium text-[#101214]">Bride</span>
                          <span className="text-[11px] text-[#505258]">သတို့သမီးပုံ</span>
                        </div>
                      )}
                      <input
                        ref={brideInputRef}
                        type="file"
                        accept="image/*"
                        onChange={e => handlePhotoUpload(e, 'bride')}
                        className="hidden"
                      />
                    </div>
                    {brideQuality && (
                      <span className="block text-[11px] text-[#505258] truncate">
                        {brideQuality.grade === 'excellent' ? 'Clear face detected' : brideQuality.warningsMm[0]}
                      </span>
                    )}
                  </div>

                  {/* Groom */}
                  <div className="space-y-1.5">
                    <div
                      onClick={() => groomInputRef.current?.click()}
                      className="relative h-32 rounded-[8px] border-2 border-dashed border-[#dfe1e6] hover:border-[#1868db] bg-[#fafbfc] flex flex-col items-center justify-center cursor-pointer overflow-hidden transition-colors"
                    >
                      {groomPhoto ? (
                        <>
                          <img src={groomPhoto} alt="Groom" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              setGroomPhoto(null);
                              setGroomQuality(null);
                            }}
                            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-white text-[#101214] border border-[#b7b9be] flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </>
                      ) : (
                        <div className="flex flex-col items-center gap-1 text-center px-2">
                          <Upload className="w-4 h-4 text-[#1868db]" />
                          <span className="text-[13px] font-medium text-[#101214]">Groom</span>
                          <span className="text-[11px] text-[#505258]">သတို့သားပုံ</span>
                        </div>
                      )}
                      <input
                        ref={groomInputRef}
                        type="file"
                        accept="image/*"
                        onChange={e => handlePhotoUpload(e, 'groom')}
                        className="hidden"
                      />
                    </div>
                    {groomQuality && (
                      <span className="block text-[11px] text-[#505258] truncate">
                        {groomQuality.grade === 'excellent' ? 'Clear face detected' : groomQuality.warningsMm[0]}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Section 2: Color Tone & Skin Retouch (Bitbucket input-email field style) */}
            <div className="p-6 space-y-4">
              <h2 className="text-[16px] font-semibold text-[#101214]">2. Color & retouch</h2>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[13px] text-[#505258]">
                    <label htmlFor="bb-lut-select" className="font-medium text-[#292a2e]">Color tone (LUT)</label>
                    <div className="flex items-center gap-1">
                      {currentLut.paletteColors.slice(0, 3).map((hex, i) => (
                        <span
                          key={i}
                          className="w-2.5 h-2.5 rounded-full border border-[#b7b9be]"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                  <select
                    id="bb-lut-select"
                    value={selectedLutId}
                    onChange={e => setSelectedLutId(e.target.value)}
                    className="w-full h-[42px] px-3 rounded-[4px] bg-[#fafbfc] border-2 border-[#dfe1e6] text-[14px] text-[#172b4d] focus:outline-none focus:border-[#1868db] cursor-pointer"
                  >
                    {WEDDING_COLOR_LUTS.map(lut => (
                      <option key={lut.id} value={lut.id}>
                        {lut.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="bb-retouch-select" className="text-[13px] font-medium text-[#292a2e] block">
                    Skin retouch
                  </label>
                  <select
                    id="bb-retouch-select"
                    value={selectedRetouchId}
                    onChange={e => setSelectedRetouchId(e.target.value)}
                    className="w-full h-[42px] px-3 rounded-[4px] bg-[#fafbfc] border-2 border-[#dfe1e6] text-[14px] text-[#172b4d] focus:outline-none focus:border-[#1868db] cursor-pointer"
                  >
                    {BRIDAL_RETOUCH_PRESETS.map(r => (
                      <option key={r.id} value={r.id}>
                        {r.nameMm}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Section 3: Bitbucket FAQ-row style collapsible Customize & Settings */}
            <div className="px-6 py-4">
              <button
                type="button"
                onClick={() => setShowAdvanced(v => !v)}
                className="w-full flex items-center justify-between text-left cursor-pointer group"
              >
                <span className="text-[15px] font-semibold text-[#101214] group-hover:text-[#1868db] transition-colors">
                  Outfit & advanced settings
                </span>
                <span className="w-6 h-6 rounded-full border border-[#1558bc] text-[#1558bc] flex items-center justify-center shrink-0">
                  {showAdvanced ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                </span>
              </button>

              {showAdvanced && (
                <div className="pt-4 space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[12px] font-medium text-[#505258]">Veil</label>
                      <select
                        value={veilStyle}
                        onChange={e => setVeilStyle(e.target.value as VeilStyle)}
                        className="w-full h-[38px] px-2.5 rounded-[4px] bg-[#f4f5f7] border border-[#dfe1e6] text-[13px] text-[#172b4d]"
                      >
                        <option value="fingertip">Fingertip sheer</option>
                        <option value="cathedral">Cathedral long</option>
                        <option value="tiara_only">Tiara only</option>
                        <option value="none">No veil</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[12px] font-medium text-[#505258]">Bouquet</label>
                      <select
                        value={bouquetStyle}
                        onChange={e => setBouquetStyle(e.target.value as BouquetStyle)}
                        className="w-full h-[38px] px-2.5 rounded-[4px] bg-[#f4f5f7] border border-[#dfe1e6] text-[13px] text-[#172b4d]"
                      >
                        <option value="white_roses">White roses</option>
                        <option value="pink_peonies">Blush peonies</option>
                        <option value="royal_orchids">Royal orchids</option>
                        <option value="wildflowers">Wildflowers</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[12px] font-medium text-[#505258]">Groom suit</label>
                      <select
                        value={groomSuitStyle}
                        onChange={e => setGroomSuitStyle(e.target.value as GroomSuitStyle)}
                        className="w-full h-[38px] px-2.5 rounded-[4px] bg-[#f4f5f7] border border-[#dfe1e6] text-[13px] text-[#172b4d]"
                      >
                        <option value="classic_black">Classic black</option>
                        <option value="navy_blue">Midnight navy</option>
                        <option value="cream_linen">Cream linen</option>
                        <option value="traditional_taikpon">Myanmar Taikpon</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[12px] font-medium text-[#505258]">Render engine</label>
                      <select
                        value={selectedModel}
                        onChange={e => setSelectedModel(e.target.value as 'nano-banana-pro' | 'seedream-5-pro' | 'nano-banana-2')}
                        className="w-full h-[38px] px-2.5 rounded-[4px] bg-[#f4f5f7] border border-[#dfe1e6] text-[13px] text-[#172b4d]"
                      >
                        <option value="nano-banana-pro">Nano Banana Pro (Best Face Lock)</option>
                        <option value="seedream-5-pro">Seedream 5 Pro (Alternative)</option>
                        <option value="nano-banana-2">Nano Banana 2 (Fast Draft)</option>
                      </select>
                    </div>

                    <div className="space-y-1 col-span-2">
                      <label className="text-[12px] font-medium text-[#505258]">Output tier (Cost control)</label>
                      <select
                        value={resolutionTier}
                        onChange={e => setResolutionTier(e.target.value as '1k' | '2k')}
                        className="w-full h-[38px] px-2.5 rounded-[4px] bg-[#f4f5f7] border border-[#dfe1e6] text-[13px] text-[#172b4d]"
                      >
                        <option value="1k">1K Smart Draft (Lowest cost — upscale winner to 4K)</option>
                        <option value="2k">2K High-Def Direct</option>
                      </select>
                    </div>
                  </div>

                  {/* Clean flat toggles */}
                  <div className="space-y-3 pt-3 border-t border-[#dddee1]">
                    {[
                      {
                        label: '98% Pure Face Lock',
                        desc: 'Uses Vision Lighting Blueprint without template face blending',
                        checked: pureFaceLock,
                        toggle: () => setPureFaceLock(v => !v)
                      },
                      {
                        label: 'Auto scene relighting',
                        desc: 'Match scene Kelvin and cheekbone shadow direction',
                        checked: lightingHarmonization,
                        toggle: () => setLightingHarmonization(v => !v)
                      },
                      {
                        label: '35mm film color pass',
                        desc: 'Unified tone curve and micro-grain harmonization',
                        checked: postLutUnifier,
                        toggle: () => setPostLutUnifier(v => !v)
                      }
                    ].map(item => (
                      <div key={item.label} className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-[13px] font-medium text-[#101214]">{item.label}</div>
                          <div className="text-[12px] text-[#505258]">{item.desc}</div>
                        </div>
                        <button
                          type="button"
                          onClick={item.toggle}
                          className={`mt-0.5 w-9 h-5 rounded-full transition-colors relative shrink-0 cursor-pointer ${
                            item.checked ? 'bg-[#1868db]' : 'bg-[#b7b9be]'
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                              item.checked ? 'translate-x-4' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Quiet Vision Blueprint status */}
                  <div className="pt-3 border-t border-[#dddee1] flex items-center gap-2 text-[12px] text-[#505258]">
                    <Sun className="w-3.5 h-3.5 text-[#1868db] shrink-0" />
                    {isAnalyzingLighting ? (
                      <span>Reading scene lighting...</span>
                    ) : detectedLighting ? (
                      <span className="truncate">
                        {detectedLighting.colorTemperature} · {detectedLighting.lightDirection}
                      </span>
                    ) : (
                      <span>Scene lighting profile ready</span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Section 4: Primary CTA Pill (DESIGN.md button-primary-hero: #1868db, rounded-full, 48px tall) */}
            <div className="p-6 space-y-3">
              {errorMsg && (
                <div className="rounded-[4px] bg-red-50 border border-red-200 px-3 py-2 text-[13px] text-red-700">
                  {errorMsg}
                </div>
              )}

              <button
                type="button"
                onClick={handleGenerate}
                disabled={isGenerating}
                className="w-full h-12 bb-pill-primary text-[16px] flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Generating portrait...</span>
                  </>
                ) : (
                  <span>{hasUploadedFace ? 'Generate wedding photo' : 'Preview scene'}</span>
                )}
              </button>
            </div>
          </div>
        </aside>

        {/* RIGHT COLUMN: Hero Stage + Clean Photo Directory */}
        <main className="space-y-8 min-w-0">
          
          {/* Hero Stage Card (Flat white, 1px #b7b9be hairline, 20px corners) */}
          <section className="bb-card-bordered overflow-hidden">
            <div
              className="relative aspect-[16/10] max-h-[560px] w-full bg-[#f4f5f7] flex items-center justify-center overflow-hidden group cursor-zoom-in"
              onClick={() => {
                if (isGenerating) return;
                if (stageView === 'result' && activeResult && generatedHistory.length > 0) {
                  const idx = Math.max(0, generatedHistory.findIndex(h => h.id === activeResult.id));
                  setFullscreenIndex(idx);
                } else {
                  setFullscreenIndex(0);
                }
                setFullscreenOpen(true);
              }}
            >
              <img
                src={stageImageSrc}
                alt={activeTemplate.titleEn}
                className={`w-full h-full object-contain transition-opacity duration-300 ${
                  isGenerating ? 'opacity-35' : 'opacity-100'
                }`}
              />

              {!isGenerating && (
                <button
                  type="button"
                  onClick={e => {
                    e.stopPropagation();
                    if (stageView === 'result' && activeResult && generatedHistory.length > 0) {
                      const idx = Math.max(0, generatedHistory.findIndex(h => h.id === activeResult.id));
                      setFullscreenIndex(idx);
                    } else {
                      setFullscreenIndex(0);
                    }
                    setFullscreenOpen(true);
                  }}
                  title="Open full-screen preview"
                  className="absolute top-3 right-3 h-9 px-3 rounded-[6px] bg-black/65 hover:bg-black/85 text-white text-[12px] font-semibold inline-flex items-center gap-1.5 backdrop-blur-xs shadow-sm cursor-pointer transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Full Screen</span>
                </button>
              )}

              {isGenerating && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center bg-white/75 backdrop-blur-[2px]">
                  <Loader2 className="w-7 h-7 text-[#1868db] animate-spin" />
                  <div className="space-y-1">
                    <p className="text-[16px] font-semibold text-[#101214]">Creating your wedding portrait</p>
                    <p className="text-[13px] text-[#505258]">{generationStatus || 'Please wait ~15 seconds...'}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Clean White Footer Bar under the photo (never covers photography) */}
            <div className="px-6 py-4 bg-white border-t border-[#dddee1] flex items-center justify-between gap-4 flex-wrap">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="inline-block px-2 py-0.5 rounded-[4px] bg-[#f0f1f2] text-[#505258] text-[12px]">
                    {stageView === 'result' && activeResult
                      ? 'Generated 35mm'
                      : stageView === 'original'
                        ? 'Original upload'
                        : activeTemplate.categoryLabelEn}
                  </span>
                </div>
                <h1 className="text-[20px] font-bold text-[#101214] tracking-[-0.01em] truncate">
                  {stageView === 'result' && activeResult
                    ? activeResult.sceneTitle
                    : activeTemplate.titleMm || activeTemplate.titleEn}
                </h1>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                {/* Compare switcher when a result exists */}
                {activeResult && (
                  <div className="flex items-center bg-[#f0f1f2] rounded-[4px] p-0.5 text-[13px]">
                    <button
                      type="button"
                      onClick={() => setStageView('result')}
                      className={`px-3 py-1 rounded-[3px] cursor-pointer transition-colors ${
                        stageView === 'result'
                          ? 'bg-white text-[#101214] font-semibold shadow-2xs'
                          : 'text-[#505258] hover:text-[#101214]'
                      }`}
                    >
                      Result
                    </button>
                    <button
                      type="button"
                      onClick={() => setStageView('template')}
                      className={`px-3 py-1 rounded-[3px] cursor-pointer transition-colors ${
                        stageView === 'template'
                          ? 'bg-white text-[#101214] font-semibold shadow-2xs'
                          : 'text-[#505258] hover:text-[#101214]'
                      }`}
                    >
                      Template
                    </button>
                    {originalPreviewPhoto && (
                      <button
                        type="button"
                        onClick={() => setStageView('original')}
                        className={`px-3 py-1 rounded-[3px] cursor-pointer transition-colors ${
                          stageView === 'original'
                            ? 'bg-white text-[#101214] font-semibold shadow-2xs'
                            : 'text-[#505258] hover:text-[#101214]'
                        }`}
                      >
                        Original
                      </button>
                    )}
                  </div>
                )}

                {activeResult && !isGenerating && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        const idx = Math.max(0, generatedHistory.findIndex(h => h.id === activeResult.id));
                        setFullscreenIndex(idx);
                        setFullscreenOpen(true);
                      }}
                      className="h-10 px-4 bb-pill-outline text-[14px] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Maximize2 className="w-4 h-4" />
                      <span>Full Screen</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownload(activeResult)}
                      className="h-10 px-5 bb-pill-primary text-[14px] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download HD</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleUpscaleWinner(activeResult)}
                      disabled={isUpscaling}
                      className="h-10 px-4 bb-pill-outline text-[14px] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {isUpscaling ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                      <span>{isUpscaling ? 'Upscaling...' : 'Upscale 4K'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleGenerate}
                      className="h-10 px-4 bb-pill-outline text-[14px] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Retry</span>
                    </button>

                    {browseMode === 'packages' && (
                      <button
                        type="button"
                        onClick={handleNextSceneInPackage}
                        className="inline-flex items-center gap-1 text-[14px] font-medium text-[#1868db] hover:text-[#0052cc] cursor-pointer"
                      >
                        <span>Next scene</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </section>

          {/* Session Album Strip */}
          {generatedHistory.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-[13px] font-bold uppercase tracking-[0.04em] text-[#505258]">
                Generated in this session ({generatedHistory.length})
              </h3>
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {generatedHistory.map(item => {
                  const selected = activeResult?.id === item.id && stageView === 'result';
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveResult(item);
                        setStageView('result');
                      }}
                      className={`relative w-28 h-18 rounded-[8px] overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                        selected ? 'border-[#1868db]' : 'border-[#dddee1] hover:border-[#b7b9be]'
                      }`}
                    >
                      <img src={item.url} alt={item.sceneTitle} className="w-full h-full object-cover" />
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Scene & Template Directory (Bitbucket Surface-Soft Band + Pipe-Card Grid) */}
          <section className="rounded-[20px] bg-[#f8f8f8] border border-[#dddee1] p-6 space-y-5">
            {browseMode === 'packages' ? (
              <>
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div>
                    <p className="text-[12px] uppercase tracking-[0.06em] font-semibold text-[#505258]">
                      Cohesive 4-scene packages
                    </p>
                    <h2 className="text-[22px] font-bold text-[#101214] mt-0.5">
                      Choose a wedding album
                    </h2>
                  </div>
                </div>

                {/* Bitbucket category-item tabs */}
                <div className="flex items-center gap-2 flex-wrap">
                  {WEDDING_PACKAGE_BUNDLES.map(pkg => {
                    const isActive = pkg.id === activePackage.id;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => handleSelectPackage(pkg)}
                        className={`px-3.5 py-2 rounded-[4px] text-[14px] transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#e9f2fe] text-[#1868db] font-semibold'
                            : 'bg-white text-[#1c2b42] border border-[#dddee1] hover:border-[#b7b9be]'
                        }`}
                      >
                        {pkg.titleMm}
                      </button>
                    );
                  })}
                </div>

                {/* 4 Clean Bitbucket Directory Cards (pipe-card style: white, 8px radius, crisp photo + clean label) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  {activePackage.scenes.map((scene, idx) => {
                    const isSelected = activeTemplate.id === scene.id;
                    return (
                      <button
                        key={scene.id}
                        type="button"
                        onClick={() => handleSelectScene(activePackage, scene)}
                        className={`group bb-card-directory overflow-hidden text-left transition-all cursor-pointer ${
                          isSelected ? 'ring-2 ring-[#1868db]' : 'hover:ring-1 hover:ring-[#b7b9be]'
                        }`}
                      >
                        <div className="relative aspect-[4/3] w-full bg-[#f0f1f2] overflow-hidden">
                          <img
                            src={scene.imageUrl}
                            alt={scene.sceneNameEn}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                          />
                          {isSelected && (
                            <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#1868db] text-white flex items-center justify-center">
                              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                            </span>
                          )}
                        </div>
                        <div className="p-3.5 space-y-1.5 bg-white">
                          <span className="inline-block px-2 py-0.5 rounded-[4px] bg-[#f0f1f2] text-[#505258] text-[11px]">
                            Scene 0{idx + 1}
                          </span>
                          <div className="text-[14px] font-semibold text-[#101214] leading-snug line-clamp-1">
                            {scene.sceneNameMm}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div>
                    <p className="text-[12px] uppercase tracking-[0.06em] font-semibold text-[#505258]">
                      Template directory
                    </p>
                    <h2 className="text-[22px] font-bold text-[#101214] mt-0.5">
                      All wedding templates ({filteredTemplates.length})
                    </h2>
                  </div>
                </div>

                {/* Category Filter Tabs */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {WEDDING_CATEGORIES.map(cat => {
                    const active = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`px-3 py-1.5 rounded-[4px] text-[13px] transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#e9f2fe] text-[#1868db] font-semibold'
                            : 'text-[#1c2b42] hover:bg-white'
                        }`}
                      >
                        {cat.labelMm}
                      </button>
                    );
                  })}
                </div>

                {/* Clean Bitbucket Directory Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredTemplates.map(tpl => {
                    const isSelected = activeTemplate.id === tpl.id;
                    return (
                      <div
                        key={tpl.id}
                        onClick={() => handleSelectTemplate(tpl)}
                        className={`group bb-card-directory overflow-hidden transition-all cursor-pointer ${
                          isSelected ? 'ring-2 ring-[#1868db]' : 'hover:ring-1 hover:ring-[#b7b9be]'
                        }`}
                      >
                        <div className="relative aspect-[4/3] w-full bg-[#f0f1f2] overflow-hidden">
                          <img
                            src={tpl.imageUrl}
                            alt={tpl.titleEn}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                          />
                          {tpl.isCustom ? (
                            <button
                              type="button"
                              onClick={e => handleDeleteCustom(e, tpl.id)}
                              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white text-[#101214] hover:text-red-600 border border-[#b7b9be] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                              title="Delete custom template"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          ) : isSelected ? (
                            <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#1868db] text-white flex items-center justify-center">
                              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                            </span>
                          ) : null}
                        </div>
                        <div className="p-3.5 space-y-1.5 bg-white">
                          <span className="inline-block px-2 py-0.5 rounded-[4px] bg-[#f0f1f2] text-[#505258] text-[11px]">
                            {tpl.categoryLabelEn}
                          </span>
                          <div className="text-[14px] font-semibold text-[#101214] leading-snug line-clamp-1">
                            {tpl.titleMm || tpl.titleEn}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        </main>
      </div>

      <FullscreenImageModal
        isOpen={fullscreenOpen}
        onClose={() => setFullscreenOpen(false)}
        initialIndex={fullscreenIndex}
        items={
          stageView === 'result' && generatedHistory.length > 0
            ? generatedHistory.map(item => ({
                url: item.url,
                title: item.sceneTitle,
                subtitle: `${item.aspectRatio} · Wedding Studio HD`,
                downloadName: `wedding-${item.id}.png`,
                onDownload: () => handleDownload(item)
              }))
            : [
                {
                  url: stageImageSrc,
                  title: activeTemplate.titleMm || activeTemplate.titleEn,
                  subtitle: activeTemplate.categoryLabelEn
                }
              ]
        }
      />
    </div>
  );
};
