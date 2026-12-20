import React, { useState, useMemo, useEffect } from 'react';
import {
  Sparkles,
  Search,
  SlidersHorizontal,
  Sun,
  Copy,
  Check,
  ArrowRight,
  Maximize2,
  X,
  Palette,
  Camera,
  Layers,
  HeartHandshake,
  Compass,
  Download,
  FileText,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import {
  SceneItem,
  SCENES_550_COLLECTION,
  SCENE_CATEGORIES
} from '../../data/scenes550Data';
import { SupabaseService } from '../../utils/supabaseClient';
import { Language } from '../../types';
import { ImageStreamHero } from '../ui/image-stream-hero';

interface Scenes550ExplorerProps {
  language: Language;
  onUseSceneAsBackground?: (scene: SceneItem) => void;
  onSendPromptToStudio?: (prompt: string) => void;
}

export const Scenes550Explorer: React.FC<Scenes550ExplorerProps> = ({
  language,
  onUseSceneAsBackground,
  onSendPromptToStudio
}) => {
  const isMm = language === 'my';

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSun, setSelectedSun] = useState<string>('all');
  const [selectedAtmo, setSelectedAtmo] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [inspectedScene, setInspectedScene] = useState<SceneItem | null>(null);
  const [displayCount, setDisplayCount] = useState<number>(36);
  const [cloudOverrides, setCloudOverrides] = useState<Record<string, string>>({});
  const [batchStatusMap, setBatchStatusMap] = useState<Record<string, any>>({});

  // Sync real-time scene image updates directly from Supabase website_assets and batch status
  useEffect(() => {
    let isMounted = true;

    // 1. Fetch Supabase website_assets
    SupabaseService
      .fetchWebsiteAssets('preset_template')
      .then((assets) => {
        if (!isMounted || !Array.isArray(assets) || assets.length === 0) return;
        const map: Record<string, string> = {};
        for (const a of assets) {
          if (a.asset_key && a.image_url) {
            map[a.asset_key] = a.image_url;
          }
        }
        setCloudOverrides(map);
      })
      .catch(() => {});

    // 2. Fetch local batch status cache
    fetch('/api/scenes/batch-status')
      .then((r) => r.json())
      .then((data) => {
        if (!isMounted || !data?.success || !data?.status) return;
        setBatchStatusMap(data.status);
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  // Filter & Sort logic: completed batch scenes at the VERY TOP, uncompleted at the bottom!
  const filteredScenes = useMemo(() => {
    let list = SCENES_550_COLLECTION.map((s) => {
      const generatedImg =
        cloudOverrides[s.id] ||
        (batchStatusMap[s.id]?.status === 'completed' && batchStatusMap[s.id]?.imageUrl);

      if (generatedImg) {
        return { ...s, previewImage: generatedImg, isBatchCompleted: true };
      }
      return { ...s, isBatchCompleted: false };
    });

    if (activeCategory !== 'all') {
      list = list.filter((s) => s.category === activeCategory);
    }

    if (selectedSun !== 'all') {
      list = list.filter((s) => s.sunDirection === selectedSun);
    }

    if (selectedAtmo !== 'all') {
      list = list.filter((s) => s.atmosphere === selectedAtmo);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (s) =>
          s.titleEn.toLowerCase().includes(q) ||
          s.titleMm.toLowerCase().includes(q) ||
          s.prompt.toLowerCase().includes(q) ||
          s.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    // Sort: Completed Batch Scenes at the VERY TOP, uncompleted ones below!
    list.sort((a: any, b: any) => {
      if (a.isBatchCompleted && !b.isBatchCompleted) return -1;
      if (!a.isBatchCompleted && b.isBatchCompleted) return 1;
      return 0;
    });

    return list;
  }, [activeCategory, selectedSun, selectedAtmo, searchQuery, cloudOverrides, batchStatusMap]);

  const visibleScenes = useMemo(() => {
    return filteredScenes.slice(0, displayCount);
  }, [filteredScenes, displayCount]);

  // Featured top scenes for 3D Floating Showcase in Header
  const topShowcaseScenes = useMemo(() => {
    const completed = filteredScenes.filter((s: any) => s.isBatchCompleted);
    if (completed.length >= 3) {
      return completed.slice(0, 3);
    }
    return filteredScenes.slice(0, 3);
  }, [filteredScenes]);

  // Dynamic 3D Infinite Stream Corridor images from scenes collection
  const streamScenes = useMemo(() => {
    const pool = filteredScenes.length > 0 ? filteredScenes : SCENES_550_COLLECTION;
    const step = Math.max(1, Math.floor(pool.length / 16));
    const picked: { src: string; title: string; badge: string; scene: SceneItem }[] = [];
    for (let i = 0; i < pool.length && picked.length < 16; i += step) {
      const s = pool[i];
      picked.push({
        src: s.previewImage,
        title: s.titleEn,
        badge: s.badge,
        scene: s
      });
    }
    return picked;
  }, [filteredScenes]);

  const inspectedIndex = useMemo(() => {
    if (!inspectedScene) return -1;
    return filteredScenes.findIndex((s) => s.id === inspectedScene.id);
  }, [inspectedScene, filteredScenes]);

  const handlePrevScene = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (inspectedIndex > 0) {
      setInspectedScene(filteredScenes[inspectedIndex - 1]);
    } else if (inspectedIndex === 0) {
      setInspectedScene(filteredScenes[filteredScenes.length - 1]);
    }
  };

  const handleNextScene = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (inspectedIndex >= 0 && inspectedIndex < filteredScenes.length - 1) {
      setInspectedScene(filteredScenes[inspectedIndex + 1]);
    } else if (inspectedIndex === filteredScenes.length - 1) {
      setInspectedScene(filteredScenes[0]);
    }
  };

  // Keyboard navigation for modal lightbox
  useEffect(() => {
    if (!inspectedScene) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        if (inspectedIndex > 0) setInspectedScene(filteredScenes[inspectedIndex - 1]);
        else if (inspectedIndex === 0) setInspectedScene(filteredScenes[filteredScenes.length - 1]);
      } else if (e.key === 'ArrowRight') {
        if (inspectedIndex >= 0 && inspectedIndex < filteredScenes.length - 1) {
          setInspectedScene(filteredScenes[inspectedIndex + 1]);
        } else if (inspectedIndex === filteredScenes.length - 1) {
          setInspectedScene(filteredScenes[0]);
        }
      } else if (e.key === 'Escape') {
        setInspectedScene(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inspectedScene, inspectedIndex, filteredScenes]);

  const handleCopyPrompt = (scene: SceneItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    navigator.clipboard.writeText(scene.prompt);
    setCopiedId(scene.id);
    setTimeout(() => {
      setCopiedId((prev) => (prev === scene.id ? null : prev));
    }, 2000);
  };

  const handleDownloadPhoto = async (scene: SceneItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      setDownloadingId(scene.id);
      const url = scene.previewImage;
      if (!url) return;

      if (url.startsWith('data:')) {
        const a = document.createElement('a');
        a.href = url;
        a.download = `show-ai-${scene.id}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        return;
      }

      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `show-ai-${scene.id}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
    } catch {
      const a = document.createElement('a');
      a.href = scene.previewImage;
      a.download = `show-ai-${scene.id}.png`;
      a.target = '_blank';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setTimeout(() => setDownloadingId(null), 800);
    }
  };

  const handleDownloadPrompt = (scene: SceneItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const content = `SHOW AI Studio - Burmese Creative Suite 2.0
==================================================
Scene: ${scene.titleEn} (${scene.titleMm || ''})
Category: ${scene.categoryLabelEn || scene.category}
Badge: ${scene.badge}
Sun Direction: ${scene.sunDirectionLabel}
Atmosphere: ${scene.atmosphereLabel}
Lighting TD Notes: ${scene.lightingNotes}

MASTER GENERATION PROMPT:
${scene.prompt}

Tags: ${(scene.tags || []).join(', ')}
==================================================
`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = `show-ai-${scene.id}-prompt.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
  };

  const handleUseScene = (scene: SceneItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (onUseSceneAsBackground) {
      onUseSceneAsBackground(scene);
    } else if (onSendPromptToStudio) {
      onSendPromptToStudio(scene.prompt);
    }
  };

  return (
    <div className="min-h-screen bg-[#ffffff] text-[#101214] py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
      {/* Clean Bitbucket Editorial Hero */}
      <div className="max-w-[1200px] mx-auto mb-6">
        <div className="rounded-[12px] p-5 sm:p-8 bg-[#f8f9fb] border border-[#dddee1]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left Column: High-Contrast Typography & Clean Counters */}
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[4px] bg-[#e9f2fe] border border-[#cfe1fd] text-[#1868db] text-[12px] font-semibold tracking-[0.02em]">
                <Compass className="w-3.5 h-3.5" />
                <span>
                  {isMm
                    ? '၇၆၈+ သမိုင်းဝင် ဗိသုကာနှင့် စတူဒီယို နောက်ခံရှုခင်းများ'
                    : '768+ Archival Heritage & Studio Backdrops'}
                </span>
              </div>

              <h1 className="text-[28px] sm:text-[36px] lg:text-[42px] font-semibold tracking-[-0.02em] text-[#101214] leading-[1.15]">
                {isMm
                  ? '768+ Master Digital Scenes & သမိုင်းဝင် နောက်ခံစုံ'
                  : '768+ Master Heritage & Cinema Backdrops'}
              </h1>

              <p className="text-[14px] sm:text-[15px] text-[#505258] leading-[1.6] max-w-2xl">
                {isMm
                  ? 'ပုဂံ၊ မန္တလေးရတနာပုံ၊ မြောက်ဦး ရှေးဟောင်းစေတီများမှ ခေတ်မီ မင်္ဂလာခန်းမနှင့် ဖက်ရှင် စတူဒီယိုများအထိ ၇၆၀ ကျော်သော ရှုခင်းများကို တစ်ချက်နှိပ်ရုံဖြင့် Photo Studio တွင် အသုံးပြုနိုင်ပါသည်။'
                  : 'Pre-calibrated architectural plates spanning Bagan stupas, Konbaung Royal Palace, Mrauk-U stone corridors, luxury wedding ballrooms, and minimalist commercial studios. Click any scene to inspect or remix.'}
              </p>

              {/* Clean Flat Counter Chips */}
              <div className="flex flex-wrap gap-2 text-[12px] pt-1">
                <span className="px-2.5 py-1 rounded-[4px] bg-[#e9f2fe] border border-[#cfe1fd] text-[#1868db] font-semibold inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#1868db]" />
                  <strong>{filteredScenes.filter((s: any) => s.isBatchCompleted).length}</strong>
                  <span>{isMm ? '8K အဆင်သင့်' : 'Ready Plates'}</span>
                </span>
                <span className="px-2.5 py-1 rounded-[4px] bg-white border border-[#dddee1] text-[#292a2e] font-medium">
                  <strong className="text-[#101214]">338+</strong> {isMm ? 'သမိုင်းဝင် နန်းတွင်း' : 'Heritage'}
                </span>
                <span className="px-2.5 py-1 rounded-[4px] bg-white border border-[#dddee1] text-[#292a2e] font-medium">
                  <strong className="text-[#101214]">130+</strong> {isMm ? 'မင်္ဂလာဆောင်' : 'Wedding'}
                </span>
                <span className="px-2.5 py-1 rounded-[4px] bg-white border border-[#dddee1] text-[#292a2e] font-medium">
                  <strong className="text-[#101214]">100+</strong> {isMm ? 'ဖက်ရှင် စတူဒီယို' : 'Fashion'}
                </span>
                <span className="px-2.5 py-1 rounded-[4px] bg-white border border-[#dddee1] text-[#292a2e] font-medium">
                  <strong className="text-[#101214]">120+</strong> {isMm ? 'ရာသီဥတု လေထု' : 'Atmosphere'}
                </span>
              </div>
            </div>

            {/* Right Column: Clean Framed 3D Scene Preview */}
            <div className="lg:col-span-5 relative flex flex-col items-center justify-center min-h-[250px] sm:min-h-[280px] rounded-[10px] overflow-hidden border border-[#dddee1] bg-white p-2">
              <div className="absolute top-2.5 left-3 z-20 flex items-center gap-1.5 pointer-events-none">
                <span className="px-2.5 py-1 rounded-[4px] bg-[#f8f9fb] text-[11px] font-semibold text-[#292a2e] border border-[#dddee1] flex items-center gap-1.5">
                  <Compass className="w-3 h-3 text-[#1868db]" />
                  <span>{isMm ? '8K Scenes ကြည့်ရှုရန်' : 'Scene Stream'}</span>
                </span>
              </div>

              <div className="relative w-full h-[230px] sm:h-[260px]">
                <ImageStreamHero
                  images={streamScenes.map((s) => ({
                    src: s.src,
                    title: s.title,
                    badge: s.badge
                  }))}
                  cards={9}
                  speed={20}
                  axis={50}
                  path={{
                    perspective: 26,
                    cardWidth: 20,
                    cardHeight: 28,
                    cardRadius: 0.8,
                    birthHeight: 3,
                    exitHeight: 46,
                    railBirth: -10,
                    railExit: 42,
                    fan: 3.2,
                    turnBirth: 6,
                    turnExit: 28
                  }}
                  className="w-full h-full cursor-pointer"
                  onCardClick={(_, idx) => {
                    const item = streamScenes[idx % streamScenes.length];
                    if (item) setInspectedScene(item.scene);
                  }}
                />
              </div>

              <div className="w-full px-2 pt-1.5 flex items-center justify-between text-[11px] border-t border-[#f0f1f2]">
                <span className="text-[#505258]">
                  {isMm ? 'ကတ်ကိုနှိပ်၍ အသေးစိတ်ကြည့်ပါ' : 'Click any card to inspect'}
                </span>
                <span className="text-[#1868db] font-semibold">768+ Archival Plates</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Tabs — High Contrast Bitbucket Pills */}
      <div className="max-w-[1200px] mx-auto mb-5">
        <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-none">
          {SCENE_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setActiveCategory(cat.id);
                  setDisplayCount(36);
                }}
                className={`px-3.5 py-2 rounded-[6px] text-[13px] font-semibold whitespace-nowrap transition-colors flex items-center gap-2 border shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#1868db] text-white border-[#1868db]'
                    : 'bg-white text-[#292a2e] border-[#dddee1] hover:border-[#b7b9be] hover:bg-[#f8f9fb]'
                }`}
              >
                <span>{isMm ? cat.labelMm : cat.labelEn}</span>
                <span
                  className={`text-[11px] px-1.5 py-0.5 rounded-[4px] font-semibold leading-none ${
                    isActive
                      ? 'bg-[#0052cc] text-white'
                      : 'bg-[#f0f1f2] text-[#505258]'
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search & Direction Filters */}
      <div className="max-w-[1200px] mx-auto mb-5 bg-white rounded-[8px] p-3 border border-[#dddee1] flex flex-col md:flex-row gap-2.5 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#505258] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setDisplayCount(36);
            }}
            placeholder={
              isMm
                ? 'ရှုခင်းအမည်၊ ပုဂံ၊ နန်းတော်၊ မင်္ဂလာဆောင်၊ နေဝင်ချိန် ရှာဖွေပါ...'
                : 'Search 768+ scenes by name, Bagan, palace, wedding, sunset, studio...'
            }
            className="w-full h-10 pl-9 pr-8 rounded-[6px] bg-[#fafbfc] border border-[#dddee1] text-[#101214] placeholder-[#505258] text-[13px] focus:outline-none focus:border-[#1868db]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#505258] hover:text-[#101214] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
          <div className="flex items-center gap-1.5 h-10 bg-[#fafbfc] border border-[#dddee1] rounded-[6px] px-3 flex-1 sm:flex-initial">
            <Sun className="w-3.5 h-3.5 text-[#1868db] shrink-0" />
            <select
              value={selectedSun}
              onChange={(e) => {
                setSelectedSun(e.target.value);
                setDisplayCount(36);
              }}
              className="bg-transparent text-[#292a2e] text-[13px] font-medium focus:outline-none cursor-pointer w-full"
            >
              <option value="all">{isMm ? 'အလင်းလမ်းကြောင်း အားလုံး' : 'All Sun Directions'}</option>
              <option value="golden_hour">{isMm ? 'နေဝင်ဆည်းဆာ (Golden Hour)' : 'Golden Hour Sunset'}</option>
              <option value="backlight">{isMm ? 'အနောက်အလင်း (Backlight)' : 'Backlight Rim'}</option>
              <option value="left_rim">{isMm ? 'ဘယ်ဘက် အလင်း (Left 45°)' : 'Left 45° Rim'}</option>
              <option value="right_rim">{isMm ? 'ညာဘက် အလင်း (Right 45°)' : 'Right 45° Rim'}</option>
              <option value="overhead">{isMm ? 'အပေါ်တည့်တည့် (Overhead)' : 'Overhead Studio'}</option>
              <option value="ambient">{isMm ? 'ပတ်ဝန်းကျင် အလင်း (Ambient)' : '360° Ambient Glow'}</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 h-10 bg-[#fafbfc] border border-[#dddee1] rounded-[6px] px-3 flex-1 sm:flex-initial">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#1868db] shrink-0" />
            <select
              value={selectedAtmo}
              onChange={(e) => {
                setSelectedAtmo(e.target.value);
                setDisplayCount(36);
              }}
              className="bg-transparent text-[#292a2e] text-[13px] font-medium focus:outline-none cursor-pointer w-full"
            >
              <option value="all">{isMm ? 'ခံစားမှု အားလုံး' : 'All Atmospheres'}</option>
              <option value="luxury_gilded">{isMm ? 'ရွှေရောင်နန်းတွင်း (Royal Gold)' : 'Gilded Royal'}</option>
              <option value="warm_golden">{isMm ? 'နွေးထွေးသော အလင်း (Warm)' : 'Warm Golden'}</option>
              <option value="dreamy_mist">{isMm ? 'မြူခိုးဆိုင်း အိပ်မက် (Mist)' : 'Dreamy Mist'}</option>
              <option value="dramatic_chiaroscuro">{isMm ? 'အလင်းအမှောင် ပြင်း (Shadow)' : 'Dramatic Shadow'}</option>
              <option value="cool_azure">{isMm ? 'အပြာရောင် ကြည်လင် (Azure)' : 'Cool Azure'}</option>
              <option value="cinematic">{isMm ? 'ရုပ်ရှင်ဆန်သော (Cinematic)' : 'Cinematic Editorial'}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Result Count Bar */}
      <div className="max-w-[1200px] mx-auto mb-5 flex flex-wrap items-center justify-between gap-3 text-[13px] text-[#505258]">
        <div>
          {isMm ? (
            <>
              တွေ့ရှိသော ရှုခင်းပေါင်း <strong className="text-[#101214]">{filteredScenes.length}</strong> ခု (ဖော်ပြထားသည်: {visibleScenes.length})
            </>
          ) : (
            <>
              Showing <strong className="text-[#101214]">{visibleScenes.length}</strong> of{' '}
              <strong className="text-[#101214]">{filteredScenes.length}</strong> scenes
            </>
          )}
        </div>

        <span className="px-2.5 py-1 rounded-[4px] bg-[#e9f2fe] border border-[#cfe1fd] text-[#1868db] text-[12px] font-semibold inline-flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#1868db]" />
          <span>
            {isMm
              ? `အဆင်သင့် ရှုခင်း: ${filteredScenes.filter((s: any) => s.isBatchCompleted).length} ခု`
              : `Ready Plates: ${filteredScenes.filter((s: any) => s.isBatchCompleted).length} scenes (Sorted First)`}
          </span>
        </span>
      </div>

      {/* Clean Bitbucket Scene Cards Grid */}
      <div className="max-w-[1200px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {visibleScenes.map((scene) => {
          const isDownloading = downloadingId === scene.id;
          const isCompleted = (scene as any).isBatchCompleted;

          return (
            <article
              key={scene.id}
              onClick={() => setInspectedScene(scene)}
              className="group rounded-[10px] overflow-hidden border border-[#dddee1] hover:border-[#1868db] bg-white transition-colors cursor-pointer flex flex-col"
            >
              {/* Photo Container */}
              <div className="relative aspect-[4/3] bg-[#f0f1f2] overflow-hidden">
                <img
                  src={scene.previewImage}
                  alt={scene.titleEn}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 select-none"
                  loading="lazy"
                />

                {isCompleted && (
                  <div className="absolute top-2.5 left-2.5 pointer-events-none">
                    <span className="px-2 py-0.5 rounded-[4px] bg-white/95 text-[11px] font-semibold text-[#1868db] border border-[#dddee1]">
                      8K Ready
                    </span>
                  </div>
                )}

                <div className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={(e) => handleDownloadPhoto(scene, e)}
                    className="p-1.5 rounded-[6px] bg-white/95 hover:bg-[#1868db] hover:text-white text-[#101214] border border-[#dddee1] transition-colors cursor-pointer"
                    title={isMm ? 'ဓာတ်ပုံ ဒေါင်းလုဒ်ဆွဲရန်' : 'Download Photo'}
                  >
                    <Download className={`w-3.5 h-3.5 ${isDownloading ? 'animate-bounce' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Clean White Footer — 100% Readable Text */}
              <div className="p-3 flex items-center justify-between gap-2 bg-white border-t border-[#f0f1f2]">
                <h3 className="text-[13px] font-semibold text-[#101214] group-hover:text-[#1868db] truncate transition-colors">
                  {isMm ? scene.titleMm : scene.titleEn}
                </h3>
                <span className="text-[11px] px-1.5 py-0.5 rounded-[4px] bg-[#f0f1f2] text-[#505258] shrink-0 font-medium">
                  {scene.badge}
                </span>
              </div>
            </article>
          );
        })}
      </div>

      {/* Load More Button */}
      {visibleScenes.length < filteredScenes.length && (
        <div className="max-w-[1200px] mx-auto mt-8 text-center">
          <button
            type="button"
            onClick={() => setDisplayCount((prev) => prev + 36)}
            className="h-10 px-6 rounded-full bg-white hover:bg-[#f8f9fb] border border-[#dddee1] hover:border-[#1868db] text-[#101214] text-[14px] font-semibold transition-colors cursor-pointer"
          >
            {isMm
              ? `နောက်ထပ် ရှုခင်း ၃၆ ခု ဖော်ပြရန် (ကျန်ရှိ: ${filteredScenes.length - visibleScenes.length} ခု)`
              : `Load 36 More Scenes (${filteredScenes.length - visibleScenes.length} remaining)`}
          </button>
        </div>
      )}

      {/* Clean Light Inspect Modal */}
      {inspectedScene && (
        <div
          className="fixed inset-0 z-50 bg-[#101214]/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
          onClick={() => setInspectedScene(null)}
        >
          <div
            className="relative w-full max-w-5xl bg-white rounded-[12px] border border-[#dddee1] shadow-xl overflow-hidden flex flex-col max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-[#dddee1] flex items-center justify-between bg-[#fafbfc]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-[8px] bg-[#e9f2fe] text-[#1868db] flex items-center justify-center shrink-0">
                  <Camera className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-[16px] font-bold text-[#101214] truncate">
                      {isMm ? inspectedScene.titleMm : inspectedScene.titleEn}
                    </h2>
                    <span className="text-[11px] px-2 py-0.5 rounded-[4px] bg-[#e9f2fe] text-[#1868db] font-semibold shrink-0">
                      {inspectedScene.badge}
                    </span>
                  </div>
                  <span className="text-[12px] text-[#505258]">
                    {inspectedScene.categoryLabelEn} · {inspectedIndex + 1} of {filteredScenes.length}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handlePrevScene}
                  className="p-2 rounded-[6px] bg-white hover:bg-[#f0f1f2] border border-[#dddee1] text-[#292a2e] cursor-pointer"
                  title={isMm ? 'ရှေ့ရှုခင်း' : 'Previous Scene'}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNextScene}
                  className="p-2 rounded-[6px] bg-white hover:bg-[#f0f1f2] border border-[#dddee1] text-[#292a2e] cursor-pointer"
                  title={isMm ? 'နောက်ရှုခင်း' : 'Next Scene'}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setInspectedScene(null)}
                  className="p-2 rounded-[6px] bg-white hover:bg-red-50 text-[#505258] hover:text-red-600 border border-[#dddee1] ml-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-5 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white">
              <div className="lg:col-span-7 flex flex-col gap-4">
                <div className="relative aspect-[4/3] rounded-[8px] overflow-hidden bg-[#f0f1f2] border border-[#dddee1]">
                  <img
                    src={inspectedScene.previewImage}
                    alt={inspectedScene.titleEn}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 pointer-events-none">
                    <span className="px-2.5 py-1 rounded-[4px] bg-white/95 text-[11px] font-semibold text-[#101214] border border-[#dddee1]">
                      8K Photoreal
                    </span>
                    <span className="px-2.5 py-1 rounded-[4px] bg-white/95 text-[11px] font-medium text-[#505258] border border-[#dddee1]">
                      4:3 Lens
                    </span>
                  </div>
                </div>

                <div className="bg-[#fafbfc] rounded-[8px] p-4 border border-[#dddee1]">
                  <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#1868db] uppercase tracking-[0.04em] mb-1.5">
                    <Sun className="w-3.5 h-3.5" />
                    <span>{isMm ? 'အလင်းလမ်းကြောင်းနှင့် အရောင်အပူချိန်' : 'Lighting & Relighting Specs'}</span>
                  </div>
                  <p className="text-[13px] text-[#292a2e] leading-relaxed">
                    {inspectedScene.lightingNotes}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between gap-4">
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2 text-[12px]">
                    <span className="px-2.5 py-1 rounded-[4px] bg-[#f8f9fb] border border-[#dddee1] text-[#292a2e] font-medium">
                      Sun: <strong className="text-[#101214]">{inspectedScene.sunDirectionLabel}</strong>
                    </span>
                    <span className="px-2.5 py-1 rounded-[4px] bg-[#f8f9fb] border border-[#dddee1] text-[#292a2e] font-medium">
                      Mood: <strong className="text-[#101214]">{inspectedScene.atmosphereLabel}</strong>
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="font-bold text-[#101214]">
                        {isMm ? 'AI Prompt ဖော်ပြချက်' : 'Master Generation Prompt'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => handleCopyPrompt(inspectedScene, e)}
                          className="px-2.5 py-1 rounded-[4px] bg-white hover:bg-[#f0f1f2] border border-[#dddee1] text-[#1868db] text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copiedId === inspectedScene.id ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>{isMm ? 'ကူးယူပြီး' : 'Copied'}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleDownloadPrompt(inspectedScene, e)}
                          className="px-2.5 py-1 rounded-[4px] bg-white hover:bg-[#f0f1f2] border border-[#dddee1] text-[#292a2e] text-[12px] font-medium inline-flex items-center gap-1 cursor-pointer"
                        >
                          <FileText className="w-3 h-3" />
                          <span>.txt</span>
                        </button>
                      </div>
                    </div>
                    <div className="p-3.5 rounded-[6px] bg-[#fafbfc] border border-[#dddee1] text-[12px] text-[#172b4d] font-mono leading-relaxed select-all max-h-48 overflow-y-auto">
                      {inspectedScene.prompt}
                    </div>
                  </div>

                  {inspectedScene.tags && inspectedScene.tags.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-semibold text-[#505258] uppercase tracking-[0.04em]">
                        {isMm ? 'တည်နေရာ အမှတ်အသားများ' : 'Tags'}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {inspectedScene.tags.map((t, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-[4px] bg-[#f0f1f2] text-[11px] text-[#505258] font-medium"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-[#dddee1] flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={(e) => handleDownloadPhoto(inspectedScene, e)}
                    className="flex-1 h-10 px-4 rounded-full bg-white hover:bg-[#f0f1f2] text-[#101214] font-semibold text-[13px] inline-flex items-center justify-center gap-1.5 border border-[#dddee1] cursor-pointer"
                  >
                    <Download className={`w-4 h-4 text-[#1868db] ${downloadingId === inspectedScene.id ? 'animate-bounce' : ''}`} />
                    <span>{isMm ? 'ဓာတ်ပုံ ဒေါင်းလုဒ်' : 'Download Photo'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      handleUseScene(inspectedScene, e);
                      setInspectedScene(null);
                    }}
                    className="flex-1 h-10 px-4 bb-pill-primary text-[13px] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>{isMm ? 'Photo Studio တွင် သုံးမည်' : 'Use in Photo Studio'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
