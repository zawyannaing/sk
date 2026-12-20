export interface TemplateLightingProfile {
  lightDirection: string;
  colorTemperature: string;
  shadowCharacter: string;
  ambientBounce: string;
  bridePosition: 'left' | 'right' | 'center';
  groomPosition: 'left' | 'right' | 'center';
}

export interface CanvasLutGrade {
  brightness: number; // e.g., 1.02
  contrast: number;   // e.g., 1.04
  saturate: number;   // e.g., 1.05
  sepia: number;      // e.g., 0.08
  hueRotate: number;  // degrees
  grayscale?: number; // 0 to 1
  tintColor: string;  // rgba overlay
  tintAlpha: number;  // 0 to 0.25
  grainAmount: number; // 0 to 24 (subtle optical film grain)
  vignetteStrength: number; // 0 to 0.35
}

export interface WeddingCoupleTemplate {
  id: string;
  titleEn: string;
  titleMm: string;
  category: 'outdoor_garden' | 'royal_burmese' | 'grand_ballroom' | 'korean_minimalist' | 'sunset_beach' | 'heritage_pagoda';
  categoryLabelEn: string;
  categoryLabelMm: string;
  badge?: string;
  imageUrl: string;
  brideAttire: string;
  groomAttire: string;
  poseAndMood: string;
  lightingAndOptics: string;
  lightingProfile?: TemplateLightingProfile;
  masterPrompt: string;
  negativePrompt?: string;
  aspectRatio: string;
  isCustom?: boolean;
}

export interface WeddingPackageScene {
  id: string;
  sceneNameEn: string;
  sceneNameMm: string;
  imageUrl: string;
  captionEn: string;
  captionMm: string;
  brideAttire: string;
  groomAttire: string;
  poseAndMood: string;
  lightingAndOptics: string;
  lightingProfile?: TemplateLightingProfile;
  masterPrompt: string;
  aspectRatio: string;
}

export interface WeddingPackageBundle {
  id: string;
  titleEn: string;
  titleMm: string;
  badge: string;
  descriptionEn: string;
  descriptionMm: string;
  coverImage: string;
  scenesCount: number;
  themeColor: string;
  defaultLut: string;
  defaultRetouch: string;
  scenes: WeddingPackageScene[];
}

export interface WeddingColorLut {
  id: string;
  nameEn: string;
  nameMm: string;
  badge: string;
  paletteColors: string[];
  descriptionEn: string;
  descriptionMm: string;
  promptDirective: string;
  canvasGrade: CanvasLutGrade;
}

export interface BridalRetouchOption {
  id: string;
  nameEn: string;
  nameMm: string;
  badge: string;
  descriptionEn: string;
  descriptionMm: string;
  promptDirective: string;
}

export const WEDDING_COLOR_LUTS: WeddingColorLut[] = [
  {
    id: 'kodak_portra_400',
    nameEn: 'Kodak Portra 400 Golden',
    nameMm: 'သဘာဝရွှေရောင်ဆည်းဆာ Portra 400',
    badge: 'POPULAR ⭐',
    paletteColors: ['#E6C280', '#D48C46', '#7C5232', '#FDF8F0'],
    descriptionEn: 'Warm golden skin undertones, creamy highlight roll-off, authentic analog 35mm film grain, flattering for all Asian skin tones.',
    descriptionMm: 'အနွေးရောင် သဘာဝအသားအရေ၊ ချောမွေ့သော အလင်းအရိပ်နှင့် 35mm Analog Film အသွင်။',
    promptDirective: '[MASTER COLOR GRADE - KODAK PORTRA 400]: Authentic Kodak Portra 400 color science, warm golden skin tones with subtle peachy undertones, creamy highlight roll-off, organic 35mm film grain, balanced shadow density, zero digital sharpness clipping.',
    canvasGrade: {
      brightness: 1.02,
      contrast: 1.04,
      saturate: 1.04,
      sepia: 0.08,
      hueRotate: -2,
      tintColor: 'rgba(236, 192, 132, 1)',
      tintAlpha: 0.07,
      grainAmount: 9,
      vignetteStrength: 0.14
    }
  },
  {
    id: 'champagne_rose',
    nameEn: 'Champagne Rose & Ivory',
    nameMm: 'ရှန်ပိန်နှင်းဆီနုနှင့် အဖြူစင်ရောင်',
    badge: 'EDITORIAL 🥂',
    paletteColors: ['#F3E3D3', '#E8B4B8', '#A26769', '#EAE0D5'],
    descriptionEn: 'Soft pastel warmth, editorial blush skin tones, luminous ivory whites with gentle romantic contrast, high-fashion magazine aesthetic.',
    descriptionMm: 'ပါစတဲလ် နှင်းဆီနုရောင်၊ သတို့သမီး အသားအရေ ကြည်လင်ဖြူဝင်းမှုနှင့် စတူဒီယိုမဂ္ဂဇင်းစတိုင်လ်။',
    promptDirective: '[MASTER COLOR GRADE - CHAMPAGNE ROSE & IVORY]: High-end editorial color grading, soft champagne gold and delicate blush rose palette, luminous neutral whites without cyan cast, smooth highlight transitions, flattering beauty portrait luminance.',
    canvasGrade: {
      brightness: 1.04,
      contrast: 1.02,
      saturate: 0.96,
      sepia: 0.05,
      hueRotate: -4,
      tintColor: 'rgba(244, 212, 216, 1)',
      tintAlpha: 0.08,
      grainAmount: 7,
      vignetteStrength: 0.10
    }
  },
  {
    id: 'royal_velvet_gold',
    nameEn: 'Royal Burmese Gold & Crimson',
    nameMm: 'နန်းတွင်း ရွှေချည်ထိုးနှင့် ပတ္တမြားနီ',
    badge: 'HERITAGE 👑',
    paletteColors: ['#990000', '#D4AF37', '#4A0E17', '#F5E6BE'],
    descriptionEn: 'Opulent Mogok ruby crimson, deep antique gold foil luster, warm amber chiaroscuro lighting, regal heritage depth.',
    descriptionMm: 'မိုးကုတ်ပတ္တမြား သွေးနီရောင်၊ နန်းတွင်းရွှေချည်ထိုး အဝါရောင် တောက်ပမှုနှင့် ခမ်းနားသော ရှေးဟောင်းအလင်းအရိပ်။',
    promptDirective: '[MASTER COLOR GRADE - ROYAL BURMESE GOLD & CRIMSON]: Opulent regal color grading, deep Mogok ruby red velvet shadows, authentic 24k gold bullion metallic specular reflections, warm 3200k amber interior lighting, cinematic dynamic range.',
    canvasGrade: {
      brightness: 1.0,
      contrast: 1.08,
      saturate: 1.1,
      sepia: 0.12,
      hueRotate: -3,
      tintColor: 'rgba(218, 170, 68, 1)',
      tintAlpha: 0.09,
      grainAmount: 8,
      vignetteStrength: 0.22
    }
  },
  {
    id: 'fuji_pro_400h',
    nameEn: 'Fuji Pro 400H Clean Airy',
    nameMm: 'ကြည်လင်အေးမြ စိမ်းပြာနု Fuji 400H',
    badge: 'AIRY 🌿',
    paletteColors: ['#B8E1DD', '#A7D49B', '#F7F6CF', '#4A7C59'],
    descriptionEn: 'Crisp luminous garden greens, pastel cyan sky, clean neutral porcelain skin tones, radiant daylight outdoor feeling.',
    descriptionMm: 'ကြည်လင်သော သဘာဝမြက်ခင်းစိမ်းစိုမှု၊ အေးမြသော ကောင်းကင်ပြာနုရောင်နှင့် သဘာဝနေ့ခင်းအလင်း။',
    promptDirective: '[MASTER COLOR GRADE - FUJI PRO 400H]: Crisp airy color grading, luminous pastel greens with subtle cool cyan undertones, clean porcelain highlights, natural outdoor daylight transparency, soft airy bridal atmosphere.',
    canvasGrade: {
      brightness: 1.04,
      contrast: 1.01,
      saturate: 0.98,
      sepia: 0.02,
      hueRotate: 3,
      tintColor: 'rgba(202, 232, 224, 1)',
      tintAlpha: 0.07,
      grainAmount: 8,
      vignetteStrength: 0.08
    }
  },
  {
    id: 'timeless_monochrome',
    nameEn: 'Leica Timeless Monochrom',
    nameMm: 'ဂန္တဝင် အဖြူအမည်း Leica Monochrom',
    badge: 'CLASSIC 🖤',
    paletteColors: ['#1A1A1A', '#5A5A5A', '#A0A0A0', '#F2F2F2'],
    descriptionEn: 'Legendary black & white silver halide tones, rich midtones, deep velvety blacks, pure fine-art romantic intimacy.',
    descriptionMm: 'အနုပညာမြောက် Leica အဖြူအမည်း၊ ပြည့်ဝသော အလင်းအမှောင် ကွာခြားမှုနှင့် ထာဝရအမှတ်တရ အနုပညာ။',
    promptDirective: '[MASTER COLOR GRADE - LEICA TIMELESS MONOCHROM]: Fine-art black and white photography, captured on Leica M11 Monochrom, silver halide organic grain, velvety deep blacks, luminous midtone skin values, pristine high-contrast tonal range.',
    canvasGrade: {
      brightness: 1.02,
      contrast: 1.12,
      saturate: 0,
      sepia: 0.04,
      hueRotate: 0,
      grayscale: 1,
      tintColor: 'rgba(240, 238, 232, 1)',
      tintAlpha: 0.04,
      grainAmount: 13,
      vignetteStrength: 0.24
    }
  }
];

export const BRIDAL_RETOUCH_PRESETS: BridalRetouchOption[] = [
  {
    id: 'dewy_natural',
    nameEn: 'Dewy Glass Skin & Micro-Pores',
    nameMm: 'သဘာဝ အသားအရေ စိုပြေကြည်လင်မှု',
    badge: 'RECOMMENDED ✨',
    descriptionEn: 'Natural skin epidermal micro-pores, soft cheek specular radiance, zero airbrushed plastic texture, realistic human skin elasticity.',
    descriptionMm: 'အသားအရေ ချွေးပေါက်နုနုလေးများနှင့် သဘာဝအစိုဓာတ်၊ Plastic ချောမွေ့မှု ကင်းစင်ပြီး လူ့အသားအရေ အစစ်အတိုင်း။',
    promptDirective: '[BRIDAL RETOUCH - DEWY GLASS SKIN]: Natural epidermal skin micro-pores, authentic skin texture with subtle fine elasticity, delicate cheekbone hydration radiance, natural lip texture, zero plastic skin, zero cartoon airbrushing.'
  },
  {
    id: 'soft_glam',
    nameEn: 'Soft Glam Bridal Makeup',
    nameMm: 'နူးညံ့သော သတို့သမီး မိတ်ကပ်ပုံစံ',
    badge: 'POPULAR 💄',
    descriptionEn: 'Feathered natural mink eyelashes, soft rose-nude satin lipstick, subtle champagne shimmer eyelids, radiant bridal blush.',
    descriptionMm: 'ကော့ညွတ်သော မျက်တောင်နုနု၊ နှင်းဆီရောင် satin နှုတ်ခမ်းနီ၊ သိမ်မွေ့သော မျက်ခွံရွှေရောင်နှင့် နုပျိုသော ပါးနီ။',
    promptDirective: '[BRIDAL RETOUCH - SOFT GLAM BRIDAL]: Professional bridal makeup artistry, perfectly separated fine eyelashes, subtle champagne shimmer eyelids, soft rose satin lips with natural vermilion border, gentle rosy contouring, pristine high-definition makeup finish.'
  },
  {
    id: 'royal_thanaka_shimmer',
    nameEn: 'Royal Gold Shimmer & Thanaka',
    nameMm: 'နန်းတွင်း ရွှေရောင် Highlight နှင့် သနပ်ခါးနု',
    badge: 'HERITAGE 👑',
    descriptionEn: 'Subtle translucent Burmese Thanaka brush on cheeks, radiant gold leaf fleck highlight, royal dignified bridal beauty.',
    descriptionMm: 'ပါးပြင်ပေါ်တွင် သဘာဝသနပ်ခါးနုနု ပါးပါးလိမ်းကျံမှု၊ ရွှေရောင်ဖျော့ဖျော့ အလင်းပြန်မှုနှင့် တည်ကြည်သော မြန်မာ့အလှ။',
    promptDirective: '[BRIDAL RETOUCH - ROYAL BURMESE SHIMMER]: Subtle organic translucent Burmese Thanaka cheek accents, delicate warm gold leaf highlight along temples and cheekbones, glossy natural lips, graceful royal demeanor, realistic skin micro-pores.'
  },
  {
    id: 'matte_editorial',
    nameEn: 'High-Fashion Studio Matte',
    nameMm: 'စတူဒီယို မဂ္ဂဇင်းဆန်ဆန် Matte မိတ်ကပ်',
    badge: 'HIGH-FASHION 📸',
    descriptionEn: 'Velvety matte pore-refined finish, sculpted cheekbones, deep defined eye contours, glare-free high-end studio lighting look.',
    descriptionMm: 'ဆီမပြန်သော စတူဒီယို မဂ္ဂဇင်းမိတ်ကပ်၊ ထင်ရှားသော ပါးရိုးအလင်းအမှောင်နှင့် မျက်ဝန်းစူးရှမှု။',
    promptDirective: '[BRIDAL RETOUCH - HIGH-FASHION STUDIO MATTE]: Velvety soft-matte skin finish, controlled specular reflections, sculpted cheekbone architecture, precisely defined neutral eye contours, glare-free studio strobe lighting compatibility.'
  }
];

export const WEDDING_PACKAGE_BUNDLES: WeddingPackageBundle[] = [
  {
    id: 'package-ivory-floral-arch-studio',
    titleEn: 'Ivory Floral Arch & White Tuxedo Album',
    titleMm: 'အဖြူရောင်ပန်းမုခ်ဦးနှင့် တော်ဝင်မင်္ဂလာ Album (၄ ပုံတွဲ)',
    badge: 'NEW FLAGSHIP 🤍',
    descriptionEn: 'A cohesive 4-scene Myanmar studio album featuring the exact same white double-breasted tuxedo and strapless beaded lace ballgown across lush white rose archways and luminous Korean white studio lighting.',
    descriptionMm: 'အဖြူရောင် နှင်းဆီပန်းမုခ်ဦးကြီးနှင့် သန့်ရှင်းကြည်လင်သော စတူဒီယိုနောက်ခံတို့တွင် တူညီသော ဝတ်စုံအစုံအလင်ဖြင့် ၄ ပုံတွဲ မင်္ဂလာ Album။',
    coverImage: '/templates/wedding-ivory-arch-1-front.jpg',
    scenesCount: 4,
    themeColor: '#1868db',
    defaultLut: 'fuji_pro_400h',
    defaultRetouch: 'dewy_natural',
    scenes: [
      {
        id: 'ivory-arch-scene-1-front',
        sceneNameEn: 'Scene 1: Classic White Floral Arch Portrait',
        sceneNameMm: 'အခန်း ၁ - ပန်းမုခ်ဦးရှေ့ ခမ်းနားသော စုံတွဲပုံ',
        imageUrl: '/templates/wedding-ivory-arch-1-front.jpg',
        captionEn: 'Classic arm-in-arm standing portrait framed by towering white roses and soft green foliage.',
        captionMm: 'အဖြူရောင်နှင်းဆီပန်းမုခ်ဦးရှေ့တွင် လက်ချင်းချိတ်ကာ ကြည်လင်ပြုံးရွှင်စွာ ရပ်နေသော စုံတွဲ။',
        brideAttire: 'Strapless beaded crystal-embroidered white bridal ballgown with layered tulle skirt, silver crystal tiara, sheer veil, delicate necklace, and fresh white lily bouquet',
        groomAttire: 'Crisp white double-breasted formal tuxedo with black satin peak lapels, white dress shirt, white bow tie with black center knot, and matching white tailored trousers',
        poseAndMood: 'Standing upright arm-in-arm facing camera directly with serene warm wedding smiles; Bride on right holding white bridal bouquet, Groom on left with arm linked',
        lightingAndOptics: 'Clean bright even diffused studio daylight (5600K), luminous neutral whites, soft flattering shadowless facial illumination, 85mm f/2.0 studio portrait lens',
        lightingProfile: {
          lightDirection: 'Large soft overhead frontal key light (45deg high) with clean fill from white gown bounce',
          colorTemperature: '5600K crisp clean bright daylight',
          shadowCharacter: 'Ultra-soft minimal shadows, flattering bright beauty lighting',
          ambientBounce: 'Luminous pure white reflection from floral arch and bridal gown',
          bridePosition: 'right',
          groomPosition: 'left'
        },
        masterPrompt: `[Subject]: Classic Myanmar studio pre-wedding couple standing arm-in-arm in front of a grand white rose and hydrangea floral archway with fresh greenery.
- Groom (LEFT): wearing crisp white double-breasted tuxedo with black satin peak lapels, white bow tie, standing tall and smiling warmly at camera.
- Bride (RIGHT): wearing strapless crystal-beaded white bridal ballgown with layered tulle skirt, delicate silver tiara, pearl earrings, sheer veil, holding fresh white bridal bouquet, smiling gently at camera.
[Identity & Face Lock]: 100% exact facial likeness for Bride and Groom from reference photos, identical eyes, nose, lips, and bone structure.
[Lighting & Optics]: Clean bright diffused studio daylight (5600K), tack-sharp editorial detail, natural skin texture, frameless clean photo with ZERO watermarks, ZERO corner logos, ZERO text --ar 4:5`,
        aspectRatio: '4:5'
      },
      {
        id: 'ivory-arch-scene-2-embrace',
        sceneNameEn: 'Scene 2: Romantic Floral Arch Embrace',
        sceneNameMm: 'အခန်း ၂ - ပန်းမုခ်ဦးအောက် နွေးထွေးစွာ ဖက်တွယ်မှု',
        imageUrl: '/templates/wedding-ivory-arch-2-embrace.jpg',
        captionEn: 'Bride resting hand lovingly on groom chest while groom holds her waist against white rose arch.',
        captionMm: 'သတို့သားရင်ဘတ်ပေါ် လက်တင်ထားသော သတို့သမီးနှင့် ခါးကို နွေးထွေးစွာ ဖက်ထားသော သတို့သား။',
        brideAttire: 'Same strapless crystal-beaded white bridal ballgown with layered tulle skirt, silver crystal tiara, sheer bridal veil, pearl earrings, and necklace',
        groomAttire: 'Same crisp white double-breasted tuxedo with black satin peak lapels and white bow tie',
        poseAndMood: 'Bride on left turned gently toward Groom resting her right hand lightly on his lapel while looking softly at camera; Groom on right holding Bride waist warmly smiling at camera',
        lightingAndOptics: 'Bright clean diffused floral studio lighting (5600K), smooth creamy bokeh on white blooms, 85mm f/1.8 lens',
        lightingProfile: {
          lightDirection: 'Soft frontal key light slightly from upper-right, soft ambient greenery fill',
          colorTemperature: '5600K crisp clean bright daylight',
          shadowCharacter: 'Gentle sculpted softbox shadows under jawline, airy bright tone',
          ambientBounce: 'Bright ivory reflection from tulle gown and floral archway',
          bridePosition: 'left',
          groomPosition: 'right'
        },
        masterPrompt: `[Subject]: Romantic studio pre-wedding embrace in front of a lush white rose and hydrangea floral archway.
- Bride (LEFT): wearing the same strapless crystal-beaded white bridal ballgown, silver tiara, sheer veil, turned toward Groom with one hand resting gently on his tuxedo chest while smiling softly toward camera.
- Groom (RIGHT): wearing the same crisp white double-breasted tuxedo with black peak lapels and white bow tie, gently holding Bride's waist, smiling warmly toward camera.
[Identity & Face Lock]: 100% exact facial likeness for Bride and Groom from reference photos, zero face drift.
[Lighting & Optics]: Clean bright diffused studio daylight, crisp ivory fabrics, natural skin texture, ZERO watermarks, ZERO corner studio logos, ZERO text --ar 4:5`,
        aspectRatio: '4:5'
      },
      {
        id: 'ivory-arch-scene-3-kiss',
        sceneNameEn: 'Scene 3: Tender Forehead Kiss & Full Ballgown',
        sceneNameMm: 'အခန်း ၃ - နဖူးထက် အနမ်းနှင့် မင်္ဂလာဂါဝန်အပြည့်',
        imageUrl: '/templates/wedding-ivory-arch-3-kiss.jpg',
        captionEn: 'Full-length ballgown silhouette on emerald lawn as groom leans in for a gentle forehead kiss.',
        captionMm: 'မြက်ခင်းစိမ်းပေါ် ဂါဝန်အပြည့်ဖြန့်ကာ သတို့သားက နဖူးကို နူးညံ့စွာ နမ်းရှိုက်နေသည့် အခိုက်အတန့်။',
        brideAttire: 'Same strapless crystal-beaded white bridal ballgown with dramatic full sweeping tulle skirt, silver tiara, sheer veil, holding white floral bouquet',
        groomAttire: 'Same crisp white double-breasted tuxedo with black satin peak lapels and white bow tie',
        poseAndMood: 'Full-length romantic shot; Bride on left smiling shyly downward holding white bouquet while resting one hand on Groom lapel; Groom on right leaning gently to kiss her temple/forehead',
        lightingAndOptics: 'Even airy garden-studio softbox daylight (5600K), full gown texture clearly resolved, 50mm f/1.8 full-length portrait optics',
        lightingProfile: {
          lightDirection: 'Broad diffused overhead softbox illumination with crisp front fill',
          colorTemperature: '5600K neutral luminous daylight',
          shadowCharacter: 'Soft airy shadows preserving delicate white lace detail',
          ambientBounce: 'Soft emerald lawn and white tulle bounce',
          bridePosition: 'left',
          groomPosition: 'right'
        },
        masterPrompt: `[Subject]: Full-length romantic pre-wedding portrait on lush green lawn in front of a tall white floral arch.
- Bride (LEFT): wearing the same strapless crystal-beaded white bridal ballgown with wide flowing tulle skirt, silver tiara, sheer veil, holding white bridal bouquet with tender shy smile.
- Groom (RIGHT): wearing the same crisp white double-breasted tuxedo with black lapels and white bow tie, leaning tenderly to place a gentle kiss near Bride's temple/forehead.
[Identity & Face Lock]: 100% exact facial likeness for Bride and Groom from reference photos.
[Lighting & Optics]: Airy clean bright daylight, crisp white dress detail, vibrant natural greenery, ZERO watermarks, ZERO corner logos, ZERO text --ar 4:5`,
        aspectRatio: '4:5'
      },
      {
        id: 'ivory-arch-scene-4-studio',
        sceneNameEn: 'Scene 4: Pure White Minimalist Studio Close-Up',
        sceneNameMm: 'အခန်း ၄ - အဖြူရောင် စတူဒီယို Close-Up စုံတွဲပုံ',
        imageUrl: '/templates/wedding-ivory-arch-4-studio.jpg',
        captionEn: 'Luminous Korean-style pure white cyclorama close-up with radiant joyful smiles and bridal bouquet.',
        captionMm: 'အဖြူရောင်သန့်သန့် စတူဒီယိုနောက်ခံတွင် မျက်နှာအနီးကပ် ကြည်လင်ပြုံးရွှင်နေသော စုံတွဲ။',
        brideAttire: 'Same strapless crystal-beaded white bridal gown, silver crystal tiara, pearl drop earrings, delicate necklace',
        groomAttire: 'Same crisp white double-breasted tuxedo with black satin peak lapels and white bow tie',
        poseAndMood: 'Intimate joyful studio close-up; Groom on left leaning affectionately over seated Bride on right who rests her graceful fingers softly near her cheek smiling radiantly, white lily bouquet in foreground',
        lightingAndOptics: 'High-key Korean studio beauty lighting (5800K) against seamless pure white backdrop, crisp catchlights in eyes, 85mm f/2.0 lens',
        lightingProfile: {
          lightDirection: 'Large frontal beauty octabox with symmetrical white bounce reflectors',
          colorTemperature: '5800K pure luminous studio white',
          shadowCharacter: 'Ultra-clean high-key low-contrast beauty shadows',
          ambientBounce: 'Seamless white cyclorama 360-degree soft fill',
          bridePosition: 'right',
          groomPosition: 'left'
        },
        masterPrompt: `[Subject]: Intimate high-key Korean-style pre-wedding studio close-up portrait against a seamless pure white studio backdrop.
- Groom (LEFT): wearing the same crisp white double-breasted tuxedo with black lapels and white bow tie, leaning warmly beside Bride smiling directly at camera, holding white floral bouquet in foreground.
- Bride (RIGHT): wearing the same strapless crystal-beaded white bridal gown, silver tiara, pearl earrings, resting her delicate hands gently beside her cheek with a bright radiant smile at camera.
[Identity & Face Lock]: 100% exact facial likeness for Bride and Groom from reference photos, crisp eye catchlights, natural skin pores.
[Lighting & Optics]: Luminous high-key Korean bridal studio lighting, clean seamless white backdrop, ZERO watermarks, ZERO corner logos, ZERO text --ar 4:5`,
        aspectRatio: '4:5'
      }
    ]
  },
  {
    id: 'package-vintage-colonial-editorial',
    titleEn: 'Vintage Colonial Heritage & Cinema Album',
    titleMm: 'ရှေးဟောင်း ကိုလိုနီ Vintage ရုပ်ရှင်စတိုင်လ် Album (၄ ပုံတွဲ)',
    badge: 'VINTAGE CINEMA 🎞️',
    descriptionEn: 'A timeless 1950s Yangon colonial cinema album with tailored camel 3-piece suit, sage-champagne floral jacquard dress, birdcage veil hat, vintage suitcase, and Portra 400 editorial grading.',
    descriptionMm: 'ရှေးဟောင်းကိုလိုနီ နံရံ၊ သဘာဝဥယျာဉ်နှင့် Vintage ခရီးဆောင်အိတ်၊ ဇာထီးဦးထုပ်တို့ဖြင့် ရုပ်ရှင်ဆန်ဆန် ၄ ပုံတွဲ မင်္ဂလာ Album။',
    coverImage: '/templates/wedding-vintage-1-veranda.jpg',
    scenesCount: 4,
    themeColor: '#8c6d4f',
    defaultLut: 'kodak_portra_400',
    defaultRetouch: 'bridal_glow',
    scenes: [
      {
        id: 'vintage-scene-1-veranda',
        sceneNameEn: 'Scene 1: Colonial Veranda & Vintage Cane',
        sceneNameMm: 'အခန်း ၁ - ကိုလိုနီအိမ်ရှေ့ ဝရန်တာ စုံတွဲပုံ',
        imageUrl: '/templates/wedding-vintage-1-veranda.jpg',
        captionEn: 'Full-length vintage editorial beside cream colonial wall, tropical branches, wooden cane & birdcage veil.',
        captionMm: 'ကိုလိုနီနံရံနှင့် သစ်ပင်ရိပ်အောက် Vintage Suit နှင့် ဇာဦးထုပ် စတိုင်လ်အပြည့် စုံတွဲပုံ။',
        brideAttire: 'Tailored sage-and-champagne gold botanical jacquard peplum midi dress with thin beige waist belt, classic pearl necklace, white wide-brim hat with delicate birdcage mesh veil, cream kitten heels',
        groomAttire: 'Tailored warm camel-beige 3-piece vintage wool suit (jacket, vest, trousers) with slate-blue dress shirt, chestnut silk tie, matching brown pocket square, black dress shoes, holding beige fedora hat and carved wooden cane',
        poseAndMood: 'Editorial poised stance on dark wooden veranda; Groom on left leaning casually on walking cane looking coolly at camera; Bride on right resting hand softly on cream paneled wall gazing sideways',
        lightingAndOptics: 'Soft open-shade natural colonial daylight (5200K), rich muted olive & warm cream film tones, 50mm f/2.0 Leica editorial rendering',
        lightingProfile: {
          lightDirection: 'Soft directional open-shade daylight from upper-left',
          colorTemperature: '5200K warm vintage analog daylight',
          shadowCharacter: 'Balanced cinematic film contrast with rich soft shadows',
          ambientBounce: 'Warm cream colonial wall fill',
          bridePosition: 'right',
          groomPosition: 'left'
        },
        masterPrompt: `[Subject]: Timeless 1950s vintage colonial pre-wedding full-length editorial portrait on a dark wood veranda in front of a cream horizontal-paneled colonial wall framed by overhanging tropical green branches.
- Groom (LEFT): wearing tailored warm camel-beige 3-piece vintage suit, slate-blue shirt, brown necktie and pocket square, holding a carved wooden cane in one hand and beige fedora hat in the other, calm editorial expression toward camera.
- Bride (RIGHT): wearing elegant sage-champagne floral jacquard peplum midi dress with pearl necklace, cream heels, and white wide-brim hat with birdcage veil, resting one hand gracefully against the cream wall looking serenely to the side.
[Identity & Face Lock]: 100% exact facial likeness for Bride and Groom from reference photos.
[Lighting & Optics]: Natural open-shade daylight, Kodak Portra 400 film color science, rich authentic fabric texture, ZERO watermarks, ZERO corner logos, ZERO text --ar 4:5`,
        aspectRatio: '4:5'
      },
      {
        id: 'vintage-scene-2-stroll',
        sceneNameEn: 'Scene 2: Tropical Garden Stroll & Vintage Suitcase',
        sceneNameMm: 'အခန်း ၂ - ဥယျာဉ်အတွင်း Vintage ခရီးဆောင်အိတ်နှင့် လမ်းလျှောက်ခြင်း',
        imageUrl: '/templates/wedding-vintage-2-stroll.jpg',
        captionEn: 'Holding hands walking through lush tropical foliage carrying antique map suitcase and walking cane.',
        captionMm: 'သဘာဝဥယျာဉ်စိမ်းစိမ်းထဲတွင် လက်ချင်းတွဲကာ ရှေးဟောင်းခရီးဆောင်အိတ်လေးကိုင် လျှောက်လှမ်းနေပုံ။',
        brideAttire: 'Same sage-champagne floral jacquard peplum dress, pearl necklace, tilted white wide-brim hat with birdcage mesh veil, carrying vintage brown leather-trimmed travel suitcase',
        groomAttire: 'Same tailored camel-beige 3-piece vintage suit, slate-blue shirt, brown tie, wearing beige fedora hat with black band, holding carved wooden cane',
        poseAndMood: 'Classic cinematic couple walking forward hand-in-hand against deep tropical jungle palms; Groom on left, Bride on right looking gracefully off-camera',
        lightingAndOptics: 'Rich overcast garden light creating deep emerald background separation, 85mm f/1.8 shallow depth of field, authentic 35mm film grain',
        lightingProfile: {
          lightDirection: 'Soft diffused overhead overcast daylight',
          colorTemperature: '5100K natural moody tropical film daylight',
          shadowCharacter: 'Soft organic facial shadows under hat brims with clear eye illumination',
          ambientBounce: 'Neutral diffused sky fill against deep foliage',
          bridePosition: 'right',
          groomPosition: 'left'
        },
        masterPrompt: `[Subject]: Vintage romantic pre-wedding walk hand-in-hand in front of lush deep-green tropical foliage.
- Groom (LEFT): wearing the same tailored camel-beige 3-piece vintage suit, blue shirt, brown tie, beige fedora hat worn slightly tilted (eyes and face clearly visible), holding wooden cane and holding Bride's hand.
- Bride (RIGHT): wearing the same sage-champagne floral jacquard peplum dress, pearl necklace, white birdcage-veil hat, holding a vintage brown map-pattern suitcase in her other hand, serene graceful expression.
[Identity & Face Lock]: 100% exact facial likeness for Bride and Groom from reference photos (ensure Groom's full face and eyes are clearly visible).
[Lighting & Optics]: Deep emerald garden bokeh, Kodak Portra 400 editorial color grading, 85mm prime lens, ZERO watermarks, ZERO corner logos, ZERO text --ar 4:5`,
        aspectRatio: '4:5'
      },
      {
        id: 'vintage-scene-3-profile',
        sceneNameEn: 'Scene 3: Intimate Garden Side-Profile Gaze',
        sceneNameMm: 'အခန်း ၃ - ဥယျာဉ်နောက်ခံ မျက်နှာချင်းဆိုင် Close-Up',
        imageUrl: '/templates/wedding-vintage-3-profile.jpg',
        captionEn: 'Close-up facing each other under the white birdcage veil against deep blurred tropical greenery.',
        captionMm: 'ဇာဦးထုပ်လေးအောက်မှ တစ်ဦးကိုတစ်ဦး ချစ်ခင်စွာ ကြည့်ရှုနေကြသည့် အနီးကပ်ပုံ။',
        brideAttire: 'Same sage-champagne floral jacquard dress, pearl necklace, pearl stud earrings, white wide-brim hat with crisp white birdcage mesh veil',
        groomAttire: 'Same camel-beige tailored suit jacket, slate-blue shirt collar, chestnut pocket square',
        poseAndMood: 'Intimate close-up facing each other; Bride on left in graceful profile gazing warmly into Groom eyes; Groom on right smiling tenderly back at Bride',
        lightingAndOptics: 'Creamy telephoto 85mm f/1.4 bokeh isolating couple against dark tropical garden, soft luminous skin highlights',
        lightingProfile: {
          lightDirection: 'Soft side-front key light illuminating both faces evenly',
          colorTemperature: '5200K warm romantic film neutral',
          shadowCharacter: 'Gentle cinematic modeling across cheekbones',
          ambientBounce: 'Clean white veil light bounce',
          bridePosition: 'left',
          groomPosition: 'right'
        },
        masterPrompt: `[Subject]: Intimate romantic vintage pre-wedding close-up portrait facing each other against rich blurred dark tropical foliage.
- Bride (LEFT): wearing the same sage-champagne floral jacquard dress, pearl necklace, white hat with delicate birdcage veil, gazing affectionately toward Groom.
- Groom (RIGHT): wearing the same camel-beige vintage suit jacket and slate-blue shirt, smiling warmly back into Bride's eyes.
[Identity & Face Lock]: 100% exact facial likeness for Bride and Groom from reference photos, natural skin micro-pores, crisp eyelashes.
[Lighting & Optics]: 85mm f/1.4 creamy garden bokeh, warm Portra 400 cinema grade, ZERO watermarks, ZERO corner logos, ZERO text --ar 4:5`,
        aspectRatio: '4:5'
      },
      {
        id: 'vintage-scene-4-editorial',
        sceneNameEn: 'Scene 4: Moody Cinema Close-Up Editorial',
        sceneNameMm: 'အခန်း ၄ - ရုပ်ရှင်မဂ္ဂဇင်း Vintage Close-Up',
        imageUrl: '/templates/wedding-vintage-4-editorial.jpg',
        captionEn: 'High-fashion Wong Kar-Wai inspired close-up inside warm vintage salon with birdcage veil.',
        captionMm: 'နွေးထွေးသော Vintage ဟိုတယ်ခန်းမထဲတွင် ရုပ်ရှင်မဂ္ဂဇင်းဆန်ဆန် အနီးကပ် စုံတွဲပုံ။',
        brideAttire: 'Same sage-champagne floral jacquard dress, pearl necklace, delicate bracelets, white vintage hat with birdcage veil draped softly across eyes',
        groomAttire: 'Same camel-beige 3-piece vintage suit, blue shirt, brown tie',
        poseAndMood: 'High-fashion cinema editorial close-up; Bride on left resting fingertips gracefully beneath chin gazing directly into camera; Groom on right seated closely behind her gazing thoughtfully off-camera',
        lightingAndOptics: 'Warm moody tungsten interior bokeh (3600K) with soft window key light on Bride face, 85mm f/1.4 shallow depth of field',
        lightingProfile: {
          lightDirection: 'Soft directional window key light from front-left with warm amber interior lamp bokeh behind',
          colorTemperature: '3800K warm cinematic vintage indoor tungsten',
          shadowCharacter: 'Rich cinema chiaroscuro shadows, velvety skin highlights',
          ambientBounce: 'Warm amber hotel wood interior glow',
          bridePosition: 'left',
          groomPosition: 'right'
        },
        masterPrompt: `[Subject]: High-fashion vintage cinema close-up pre-wedding editorial inside a warm classic hotel salon.
- Bride (LEFT, foreground): wearing the same sage-champagne jacquard dress, pearl necklace, white hat with sheer birdcage veil, resting fingertips gracefully at her chin while gazing captivatingly into the camera.
- Groom (RIGHT, slightly behind): wearing the same camel-beige 3-piece vintage suit, blue shirt, brown tie, looking poised and cinematic off-frame.
[Identity & Face Lock]: 100% exact facial likeness for Bride and Groom from reference photos, crisp eye focus through sheer veil.
[Lighting & Optics]: Warm vintage cinema lighting, 85mm f/1.4 shallow focus, authentic film grain, ZERO watermarks, ZERO corner logos, ZERO text --ar 4:5`,
        aspectRatio: '4:5'
      }
    ]
  },
  {
    id: 'package-romantic-garden-lawn',
    titleEn: 'Romantic European Garden & Lawn Album',
    titleMm: 'သဘာဝမြက်ခင်းပြင်နှင့် ပန်းဥယျာဉ် အမှတ်တရ Album (၄ ပုံတွဲ)',
    badge: 'FLAGSHIP 🌿',
    descriptionEn: 'A breathtaking 4-scene outdoor wedding album with unified Portra 400 warm daylight color science, lush green lawn, glass conservatory, and evening fairy lights.',
    descriptionMm: 'မြက်ခင်းစိမ်းစိုမှု၊ ဖန်တဲဥယျာဉ်၊ ရွှေရောင်ဆည်းဆာနှင့် ညနေခင်း Fairy Light မီးဆိုင်းများအောက် ၄ ပုံတွဲ မင်္ဂလာ Package စနစ်။',
    coverImage: '/templates/wedding-outdoor-lawn.jpg',
    scenesCount: 4,
    themeColor: '#4A7C59',
    defaultLut: 'kodak_portra_400',
    defaultRetouch: 'dewy_natural',
    scenes: [
      {
        id: 'garden-scene-1-lawn-bouquet',
        sceneNameEn: 'Scene 1: Lush Lawn Rose Bouquet Aisle',
        sceneNameMm: 'အခန်း ၁ - မြက်ခင်းပြင်နှင့် နှင်းဆီဖြူပန်းစည်း',
        imageUrl: '/templates/wedding-outdoor-lawn.jpg',
        captionEn: 'Bride seated on emerald lawn holding white rose bouquet, groom gazing with loving smile.',
        captionMm: 'မြက်ခင်းပေါ်တွင် ထိုင်၍ နှင်းဆီဖြူပန်းစည်း ကိုင်ထားသော သတို့သမီးနှင့် ချစ်ခင်စွာ ကြည့်နေသော သတို့သား။',
        brideAttire: 'Exquisite white floral lace wedding ballgown with sheer sleeves and floating bridal veil',
        groomAttire: 'Classic tailored black formal suit, crisp white dress shirt, black silk necktie, white rose lapel boutonnière',
        poseAndMood: 'Bride sitting gracefully on grass holding up bridal rose bouquet, joyful radiant smile; Groom sitting beside her gazing affectionately',
        lightingAndOptics: 'Soft diffused natural outdoor daylight, gentle rim light filtering through garden trees, creamy foreground grass bokeh, 85mm f/1.4 lens',
        lightingProfile: {
          lightDirection: 'Soft diffused key light from upper-left 45deg, warm sunlit rim light on hair from upper-right',
          colorTemperature: '5400K natural garden daylight with slight warm golden undertone',
          shadowCharacter: 'Soft feathered open-shade shadows under cheekbones and jawline, low contrast',
          ambientBounce: 'Soft white bridal gown reflector bounce upward under chin, subtle greenery fill',
          bridePosition: 'left',
          groomPosition: 'right'
        },
        masterPrompt: `[Subject]: Wedding couple sitting together on a lush green lawn in romantic affectionate harmony.
- Bride: sitting gracefully on grass, holding up a white bridal rose bouquet, wearing an exquisite white floral lace long-sleeve wedding gown with sheer sleeves and bridal veil.
- Groom: sitting closely beside bride, wearing a tailored black suit with boutonnière and glasses, gazing affectionately at the bride.
[Identity & Face Lock]: 100% exact facial likeness for Bride and Groom from reference photos, zero facial distortion, identical bone structure.
[Lighting & Optics]: Soft diffused natural outdoor daylight, gentle rim light, Hasselblad X2D 100C, Kodak Portra 400 color science --ar 16:9`,
        aspectRatio: '16:9'
      },
      {
        id: 'garden-scene-2-glass-conservatory',
        sceneNameEn: 'Scene 2: Botanical Glass Conservatory Vows',
        sceneNameMm: 'အခန်း ၂ - သစ်ခွဖန်တဲဥယျာဉ်တွင်း ကတိသစ္စာပြုချက်',
        imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85',
        captionEn: 'Standing inside sun-drenched botanical greenhouse surrounded by white orchids and trailing ivy.',
        captionMm: 'နေရောင်စူးရှသော သစ်ခွဖန်တဲအတွင်း လက်ချင်းယှက်ကာ ကတိသစ္စာပြုနေကြသည့် အခိုက်အတန့်။',
        brideAttire: 'Fitted mermaid lace wedding gown with sweeping court train and delicate pearl earrings',
        groomAttire: 'Tailored black tuxedo with satin peak lapel and crisp white pocket square',
        poseAndMood: 'Standing facing each other holding hands, forehead-to-forehead intimate gentle embrace',
        lightingAndOptics: 'Geometric sunlight beams streaming through glass conservatory panes, natural volumetric dust motes, 50mm f/1.2 lens',
        masterPrompt: `[Subject]: Wedding couple standing inside an enchanting Victorian glass botanical conservatory.
- Bride: wearing fitted mermaid lace wedding gown with sweeping train, hands held gently by groom.
- Groom: wearing tailored tuxedo, forehead gently touching bride's forehead in intimate romantic vow.
[Identity & Face Lock]: 100% exact facial likeness from reference photos, identical bone geometry.
[Lighting & Optics]: Luminous sunbeams pouring through glass panels, lush green botanical bokeh, Hasselblad X2D 100C, natural skin pores --ar 4:5`,
        aspectRatio: '4:5'
      },
      {
        id: 'garden-scene-3-sunset-archway',
        sceneNameEn: 'Scene 3: Golden Hour Floral Archway Walk',
        sceneNameMm: 'အခန်း ၃ - နေဝင်ချိန် ပန်းခုံးအောက် လက်ချင်းယှက် လျှောက်လှမ်းခြင်း',
        imageUrl: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=85',
        captionEn: 'Walking hand-in-hand beneath a towering blooming white rose and eucalyptus archway at golden sunset.',
        captionMm: 'နေဝင်ရွှေရောင်ဆည်းဆာချိန် ပန်းခုံးကြီးအောက် လက်ချင်းချိတ်ကာ လျှောက်လှမ်းနေသော စုံတွဲ။',
        brideAttire: 'Romantic flowing A-line tulle wedding dress with embroidered sweetheart bodice and fluttering veil',
        groomAttire: 'Modern black wedding suit with white boutonnière and relaxed joyful smile',
        poseAndMood: 'Walking forward towards camera while looking sideways at each other, spontaneous candid laughter',
        lightingAndOptics: 'Low golden hour sun backlighting creating an ethereal halo around bride\'s veil and hair, warm 3400k amber flare',
        masterPrompt: `[Subject]: Wedding couple walking hand-in-hand under a monumental white rose and eucalyptus floral archway.
- Bride: wearing flowing tulle bridal dress, veil catching golden sunset breeze, smiling radiantly at groom.
- Groom: wearing classic black suit, holding bride's hand tenderly as they walk forward.
[Identity & Face Lock]: 100% exact facial likeness for bride and groom from reference photos.
[Lighting & Optics]: Dazzling golden hour backlight halo on hair and veil, rich warm lens flare, Hasselblad X2D 100C, Kodak Portra 400 --ar 16:9`,
        aspectRatio: '16:9'
      },
      {
        id: 'garden-scene-4-twilight-fairy-lights',
        sceneNameEn: 'Scene 4: Twilight Lawn & Fairy Light Canopy',
        sceneNameMm: 'အခန်း ၄ - ညနေဆည်းဆာ Fairy Light မီးဆိုင်းများအောက် ရိုမန်တစ်ညချမ်း',
        imageUrl: 'https://images.unsplash.com/photo-1544078751-58fee2d8a03b?auto=format&fit=crop&w=1200&q=85',
        captionEn: 'Slow dancing on twilight lawn under a canopy of warm glowing fairy lights and hanging crystal globes.',
        captionMm: 'ညနေခင်းကောင်းကင်ပြာအောက်တွင် လင်းလက်နေသော မီးဆိုင်းကြိုးများအောက် ကခုန်နေကြသော မင်္ဂလာစုံတွဲ။',
        brideAttire: 'Sparkling celestial glitter tulle wedding gown with bare shoulders and delicate crystal hairpins',
        groomAttire: 'Bespoke black tuxedo with loosened bow tie, smiling affectionately as he twirls the bride',
        poseAndMood: 'Groom gently embracing bride\'s waist during slow dance, bride leaning head lightly on groom\'s shoulder',
        lightingAndOptics: 'Deep cobalt blue twilight sky contrasted with thousands of warm golden fairy light bokeh orbs, 85mm f/1.2 portrait bokeh',
        masterPrompt: `[Subject]: Wedding couple slow-dancing on a private evening lawn under a magical canopy of glowing fairy lights.
- Bride: wearing shimmering celestial tulle wedding dress, head resting gently on groom's shoulder.
- Groom: wearing black tuxedo, arms gently wrapped around bride in deep loving embrace.
[Identity & Face Lock]: 100% exact facial likeness from reference photos, identical bone structure and features.
[Lighting & Optics]: Deep blue twilight atmosphere, warm golden fairy light bokeh discs, Hasselblad X2D 100C, natural skin micro-pores --ar 4:5`,
        aspectRatio: '4:5'
      }
    ]
  },
  {
    id: 'package-royal-burmese-dynasty',
    titleEn: 'Royal Burmese Dynasty Heritage Album',
    titleMm: 'မြန်မာ့ရိုးရာ မဟာမင်္ဂလာ နန်းတွင်း Album (၄ ပုံတွဲ)',
    badge: 'ROYAL HERITAGE 👑',
    descriptionEn: 'Regal Burmese heritage wedding album set in authentic Mandalay Yadanabon palace and ancient Bagan temples with synchronized Mogok ruby and gold bullion color science.',
    descriptionMm: 'မန္တလေးနန်းတွင်း ရွှေပလ္လင်၊ ပုဂံရှေးဟောင်းစေတီများနှင့် ဦးပိန်တံတားတို့တွင် ရွှေချည်ထိုးဝတ်စုံတော်ကြီးများဖြင့် ၄ ပုံတွဲ မဟာမင်္ဂလာ Package။',
    coverImage: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85',
    scenesCount: 4,
    themeColor: '#D4AF37',
    defaultLut: 'royal_velvet_gold',
    defaultRetouch: 'royal_thanaka_shimmer',
    scenes: [
      {
        id: 'royal-scene-1-throne-hall',
        sceneNameEn: 'Scene 1: Mandalay Palace Gilded Throne Hall',
        sceneNameMm: 'အခန်း ၁ - မန္တလေးရတနာပုံ နန်းတွင်းရွှေပလ္လင်တော်ရှေ့',
        imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85',
        captionEn: 'Seated side-by-side on golden velvet plinth before intricately carved teakwood throne.',
        captionMm: 'ရွှေပလ္လင်တော်ရှေ့တွင် ရွှေချည်ထိုး နန်းဝတ်နန်းစားကြီးများဖြင့် ခန့်ညားစွာ စံပယ်နေကြသည့် စုံတွဲ။',
        brideAttire: 'Royal ivory and gold embroidered Luntaya Acheik silk htamein with sheer silk Yinzi blouse and cascading jasmine garland',
        groomAttire: 'Ceremonial gold and cream silk Taikpon jacket with mandarin collar, traditional silk Paso, and starched silk Gaung Baung headwrap',
        poseAndMood: 'Regal seated posture side-by-side on gilded velvet plinth in front of carved teakwood throne, peaceful dignified smiles',
        lightingAndOptics: 'Warm directional chiaroscuro key light, soft golden ambient bounce from gilded carvings, captured on Sony A7R V with 85mm f/1.2 lens, 8k uhd photorealism',
        masterPrompt: `[Subject]: Regal Burmese royal wedding couple in ceremonial court regalia.
- Bride: wearing handwoven ivory and gold Luntaya Acheik silk htamein, royal sheer silk Yinzi blouse, and delicate royal Sadon coiffure decorated with fresh white star jasmine blossoms.
- Groom: wearing tailored gold silk Taikpon jacket, handwoven silk Paso, and ceremonial silk Gaung Baung headwrap.
[Identity & Face Lock]: 100% exact facial likeness, identical eyes, nose, lips, facial bone geometry of bride and groom from reference photos.
[Lighting & Optics]: Authentic warm golden palace chandeliers, teakwood pillar reflections, soft directional keylight, Hasselblad X2D 100C, natural epidermal skin micro-pores --ar 4:5`,
        aspectRatio: '4:5'
      },
      {
        id: 'royal-scene-2-bagan-sunset-stupas',
        sceneNameEn: 'Scene 2: Ancient Bagan Terracotta Horizon',
        sceneNameMm: 'အခန်း ၂ - ပုဂံရှေးဟောင်းစေတီများနှင့် ဆည်းဆာမိုးကုတ်စက်ဝိုင်း',
        imageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=85',
        captionEn: 'Overlooking panoramic ancient red brick temples as distant hot air balloons drift in sunset haze.',
        captionMm: 'ပုဂံအနီရောင်အုတ်ကျောင်းများနှင့် စေတီပုထိုးများနောက်ခံတွင် ရိုးရာဝတ်စုံဖြင့် ဆည်းဆာအလှကြည့်ရှုနေကြပုံ။',
        brideAttire: 'Traditional ruby red and pure gold thread Acheik silk htamein with antique Mandalay hair ornaments',
        groomAttire: 'Cream raw silk Taikpon jacket with matching burgundy silk Paso and traditional Burmese Gaungbaung',
        poseAndMood: 'Standing on temple view terrace overlooking ancient terracotta stupas as hot air balloons drift in distant sky, reverent regal poise',
        lightingAndOptics: 'Rich sunset terracotta glow, warm ambient haze, cinematic 35mm optical framing, anti-hallucination authentic Pagan brickwork',
        masterPrompt: `[Subject]: Traditional Burmese wedding couple against the majestic ancient Bagan temple landscape.
- Bride: wearing authentic ruby-red and gold Luntaya Acheik silk htamein, antique gold jewelry, and royal Sadon hair.
- Groom: wearing cream silk Taikpon jacket, deep burgundy Paso, and silk Gaung Baung headwrap.
[Identity & Face Lock]: 100% exact facial likeness from reference photos, zero identity distortion.
[Lighting & Optics]: Authentic Bagan terracotta brickwork, golden sunset atmospheric haze, Hasselblad X2D 100C, natural skin micro-pores, strictly no Thai prangs --ar 16:9`,
        aspectRatio: '16:9'
      },
      {
        id: 'royal-scene-3-ubein-lake-twilight',
        sceneNameEn: 'Scene 3: Amarapura U-Bein Teakwood Bridge Sunset',
        sceneNameMm: 'အခန်း ၃ - အမရပူရ ဦးပိန်တံတား နေဝင်ဆည်းဆာ ရေပြင်ရောင်ပြန်',
        imageUrl: 'https://images.unsplash.com/photo-1544078751-58fee2d8a03b?auto=format&fit=crop&w=1200&q=85',
        captionEn: 'Walking gently along the historic teakwood bridge with tranquil lake water reflecting the orange sunset.',
        captionMm: 'သမိုင်းဝင် ဦးပိန်သစ်သားတံတားပေါ်တွင် လက်ချင်းတွဲ၍ နေဝင်ရွှေရောင်ဆည်းဆာ ရေပြင်ရောင်ပြန်ရှေ့ လျှောက်လှမ်းခြင်း။',
        brideAttire: 'Amarapura pure pastel mulberry silk htamein with delicate sheer organza lace pawa shawl',
        groomAttire: 'Formal navy silk Taikpon jacket and Amarapura wave-pattern silk Paso with ivory Gaung Baung',
        poseAndMood: 'Gently holding traditional oiled paper umbrella (Pathein Hti) together, serene romantic smiles',
        lightingAndOptics: 'Silhouetted teakwood pillars, warm orange sun reflection on Taungthaman Lake, 85mm prime lens',
        masterPrompt: `[Subject]: Burmese couple in Amarapura silk attire on historic U Bein teakwood bridge.
- Bride: holding authentic Pathein traditional oiled silk parasol, wearing pastel Amarapura silk htamein and lace pawa.
- Groom: standing beside her warmly, wearing navy Taikpon and Amarapura silk Paso.
[Identity & Face Lock]: 100% exact facial likeness for bride and groom from reference photos.
[Lighting & Optics]: Legendary Taungthaman Lake sunset reflections, golden water ripples, Hasselblad X2D 100C --ar 16:9`,
        aspectRatio: '16:9'
      },
      {
        id: 'royal-scene-4-royal-palanquin',
        sceneNameEn: 'Scene 4: Sacred Lotus Lake & Gilded Royal Barge',
        sceneNameMm: 'အခန်း ၄ - ကရဝိတ်ရွှေဖောင်တော်နှင့် ကြာကန်နောက်ခံ မင်္ဂလာဆင်ယင်မှု',
        imageUrl: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=85',
        captionEn: 'Posing beside sacred blooming lotus blossoms with golden Pyatthat barge reflections in still water.',
        captionMm: 'ပွင့်လန်းနေသော ကြာပန်းများနှင့် ရွှေရောင်ပြာသာဒ်ဆောင် ရေပြင်ရောင်ပြန်ရှေ့ မင်္ဂလာစုံတွဲ။',
        brideAttire: 'Champagne-gold Zardosi embroidered silk Ein-Gyi with full-length royal Acheik train and golden tiara',
        groomAttire: 'Imperial gold silk Taikpon with emerald-embroidered Paso and royal crest Gaung Baung',
        poseAndMood: 'Groom offering a pure white lotus flower to the bride with dignified gentle affection',
        lightingAndOptics: 'Lustrous soft morning sun, mist on water, golden temple spire reflections, Hasselblad 100MP optical sharpness',
        masterPrompt: `[Subject]: Imperial Burmese royal wedding couple beside sacred lotus lake.
- Bride: receiving a fresh sacred white lotus bloom from groom, adorned in champagne gold Zardosi Acheik gown.
- Groom: dressed in imperial gold silk Taikpon offering the lotus with dignified loving smile.
[Identity & Face Lock]: 100% exact facial likeness from reference photos, zero distortion.
[Lighting & Optics]: Morning lotus lake mist, soft golden light, Hasselblad X2D 100C, natural epidermal skin micro-pores --ar 4:5`,
        aspectRatio: '4:5'
      }
    ]
  },
  {
    id: 'package-korean-minimalist-studio',
    titleEn: 'Korean Architectural Minimalist Studio Album',
    titleMm: 'ကိုရီးယား စတူဒီယို မင်နီမယ်လ် အလှဆင် Album (၄ ပုံတွဲ)',
    badge: 'MINIMALIST 📸',
    descriptionEn: 'Ultra-clean architectural cyclorama studio set with oversized softbox daylight, modern ivory crepe gowns, and high-fashion editorial intimacy.',
    descriptionMm: 'စတူဒီယို အဖြူရောင်သန့်သန့်၊ ကြီးမားသော Softbox သဘာဝအလင်း၊ ခေတ်မီအနောက်တိုင်းဝတ်စုံနှင့် မဂ္ဂဇင်းဆန်ဆန် ၄ ပုံတွဲ Package။',
    coverImage: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=85',
    scenesCount: 4,
    themeColor: '#7C8082',
    defaultLut: 'champagne_rose',
    defaultRetouch: 'soft_glam',
    scenes: [
      {
        id: 'studio-scene-1-clean-cyclorama',
        sceneNameEn: 'Scene 1: Cyclorama & Architectural Softbox',
        sceneNameMm: 'အခန်း ၁ - စတူဒီယို သန့်သန့်နှင့် ပခုံးချင်းယှဉ် ကိုယ်ဟန်',
        imageUrl: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=85',
        captionEn: 'Minimalist side-by-side standing portrait, subtle candid smiles, serene editorial aesthetic.',
        captionMm: 'ရိုးရှင်းသန့်ရှင်းသော အဖြူရောင်စတူဒီယိုတွင် ပခုံးချင်းယှဉ်၍ သဘာဝကျကျ ပြုံးနေကြသော ပုံစံ။',
        brideAttire: 'Clean architectural crepe mermaid wedding dress with square neckline and natural effortless low bun',
        groomAttire: 'Contemporary slim-fit charcoal wool suit with open white silk shirt, minimalist lapel flower',
        poseAndMood: 'Minimalist side-by-side standing portrait, subtle candid smiles, hands gently interlocked, serene editorial aesthetic',
        lightingAndOptics: 'Ultra-soft oversized north-facing window light, seamless bone-white cyclorama studio backdrop, Hasselblad 90mm portrait lens',
        masterPrompt: `[Subject]: High-end editorial Korean style minimalist wedding couple.
- Bride: wearing modern architectural ivory crepe wedding dress with minimalist lines, clean effortless low chignon hair.
- Groom: wearing slim-fit charcoal bespoke tailored suit with subtle lapel boutonnière.
[Identity & Face Lock]: 100% exact facial likeness from reference photos, identical bone structure, eyes, and gentle smiles.
[Lighting & Optics]: Giant softbox diffused daylight, clean neutral studio aesthetic, natural skin micro-pores, Leica SL2 75mm f/1.4 --ar 4:5`,
        aspectRatio: '4:5'
      },
      {
        id: 'studio-scene-2-silk-veil-closeup',
        sceneNameEn: 'Scene 2: High-Key Silk Veil Monochromatic Close-up',
        sceneNameMm: 'အခန်း ၂ - မင်္ဂလာဇာပုဝါအောက် မျက်နှာနီးကပ် ချစ်ကြည်နူးမှု',
        imageUrl: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=85',
        captionEn: 'Intimate close-up portrait of the couple both resting inside a single sheer cascading bridal veil.',
        captionMm: 'ဇာပုဝါပါးလေးအောက်တွင် မျက်နှာချင်း နီးကပ်စွာ ထိစပ်နေသည့် အနုပညာမြောက် ရိုက်ချက်။',
        brideAttire: 'Translucent French silk tulle veil draped gently over both faces, delicate pearl necklace',
        groomAttire: 'Crisp white dress shirt with onyx cufflinks, gentle loving expression',
        poseAndMood: 'Both tucked together beneath the sheer veil, eyes closed in serene tender affection',
        lightingAndOptics: 'Feathered rim lighting catching translucent veil weave, tack-sharp eyelashes and skin micro-pores',
        masterPrompt: `[Subject]: Intimate fine-art wedding couple portrait under translucent bridal veil.
- Bride and Groom: sharing a single delicate French silk veil draped over both, foreheads resting together with peaceful affectionate smiles.
[Identity & Face Lock]: 100% exact facial likeness for bride and groom from reference photos.
[Lighting & Optics]: Soft studio high-key illumination, ethereal veil transparency, Hasselblad X2D 100C, razor-sharp eyelashes --ar 1:1`,
        aspectRatio: '1:1'
      },
      {
        id: 'studio-scene-3-champagne-blacktie',
        sceneNameEn: 'Scene 3: Black-Tie Toast & Architectural Chair',
        sceneNameMm: 'အခန်း ၃ - Black-Tie ဝတ်စုံနှင့် ရှန်ပိန်ခွက်မြှောက် ဂုဏ်ပြုချက်',
        imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85',
        captionEn: 'Groom seated on mid-century leather chair while bride leans elegantly over the back with champagne flutes.',
        captionMm: 'သားရေကုလားထိုင်တွင် ထိုင်နေသော သတို့သားနှင့် အနောက်မှ လှပစွာ မှီတွယ်ထားသော သတို့သမီး။',
        brideAttire: 'Sleek satin slip wedding dress with cowl neckline and diamond tennis bracelet',
        groomAttire: 'Tailored midnight tuxedo with peak satin lapels, black silk bowtie, holding vintage champagne glass',
        poseAndMood: 'Modern chic editorial pose, direct eye contact with camera, confident celebratory smiles',
        lightingAndOptics: 'Moody directional spotlight creating sharp rim reflections on glassware, deep velvet shadows, 85mm prime lens',
        masterPrompt: `[Subject]: Modern chic black-tie wedding editorial.
- Bride: wearing sleek satin slip wedding gown, leaning over groom's chair holding crystal champagne flute.
- Groom: seated in mid-century designer armchair in tailored tuxedo, smiling confidently.
[Identity & Face Lock]: 100% exact facial likeness from reference photos, zero facial alteration.
[Lighting & Optics]: Controlled editorial spotlight, sparkling crystal glass caustics, Hasselblad X2D 100C --ar 4:5`,
        aspectRatio: '4:5'
      },
      {
        id: 'studio-scene-4-sunlight-slats-silhouette',
        sceneNameEn: 'Scene 4: Architectural Venetian Sunbeam Silhouette',
        sceneNameMm: 'အခန်း ၄ - ပြတင်းပေါက် နေရောင်ခြည် အလင်းအရိပ် အနုပညာ',
        imageUrl: 'https://images.unsplash.com/photo-1544078751-58fee2d8a03b?auto=format&fit=crop&w=1200&q=85',
        captionEn: 'Warm afternoon sun slicing through oversized studio Venetian blinds casting graphic shadow stripes.',
        captionMm: 'ပြတင်းပေါက်မှ နေရောင်ခြည် အလင်းတန်းများ အခန်းတွင်း ဖြာကျနေသည့် အလင်းအရိပ် ရိုက်ချက်။',
        brideAttire: 'Minimalist backless silk crepe bridal gown with delicate criss-cross straps',
        groomAttire: 'Charcoal tailored trousers and crisp white buttoned dress shirt with rolled cuffs',
        poseAndMood: 'Standing in embrace in the beam of warm golden window light, casting cinematic long shadows',
        lightingAndOptics: 'High-contrast graphic sunlight slats, warm 3000k amber rays, dark neutral studio shadows, 50mm f/1.4 lens',
        masterPrompt: `[Subject]: Graphic fine-art wedding couple portrait in window sunlight.
- Bride and Groom: standing embraced inside a radiant stream of warm sunlight slicing through tall Venetian blinds.
[Identity & Face Lock]: 100% exact facial likeness from reference photos, authentic bone geometry.
[Lighting & Optics]: Dramatic warm sunlight slats, graphic shadow lines, Hasselblad X2D 100C, natural skin textures --ar 16:9`,
        aspectRatio: '16:9'
      }
    ]
  }
];


export const WEDDING_CATEGORIES: { id: string; labelEn: string; labelMm: string; icon: string }[] = [
  { id: 'all', labelEn: 'All Styles', labelMm: 'အားလုံး', icon: '✨' },
  { id: 'outdoor_garden', labelEn: 'Outdoor Garden', labelMm: 'သဘာဝမြက်ခင်း / ဥယျာဉ်', icon: '🌿' },
  { id: 'royal_burmese', labelEn: 'Royal Burmese', labelMm: 'မြန်မာ့ရိုးရာ နန်းတွင်း', icon: '👑' },
  { id: 'grand_ballroom', labelEn: 'Grand Ballroom', labelMm: 'ဟိုတယ်ခန်းမကြီး စတိုင်လ်', icon: '🏰' },
  { id: 'korean_minimalist', labelEn: 'Korean Studio', labelMm: 'ကိုရီးယား မင်နီမယ်လ်', icon: '📸' },
  { id: 'sunset_beach', labelEn: 'Sunset Beach', labelMm: 'ကမ်းခြေ နေဝင်ချိန်', icon: '🌅' },
  { id: 'heritage_pagoda', labelEn: 'Ancient Heritage', labelMm: 'ရှေးဟောင်းအမွေအနှစ်', icon: '🏛️' }
];

export const INITIAL_WEDDING_TEMPLATES: WeddingCoupleTemplate[] = [
  {
    id: 'tpl-ivory-arch-1-front',
    titleEn: 'Ivory Floral Arch & White Tuxedo (Classic)',
    titleMm: 'အဖြူရောင်ပန်းမုခ်ဦးနှင့် တော်ဝင်မင်္ဂလာ စုံတွဲ',
    category: 'grand_ballroom',
    categoryLabelEn: 'Floral Studio',
    categoryLabelMm: 'ပန်းမုခ်ဦး စတူဒီယို',
    badge: 'NEW 🤍',
    imageUrl: '/templates/wedding-ivory-arch-1-front.jpg',
    brideAttire: 'Strapless crystal-beaded white bridal ballgown, silver tiara, sheer veil, white lily bouquet',
    groomAttire: 'Crisp white double-breasted tuxedo with black peak lapels and white bow tie',
    poseAndMood: 'Arm-in-arm classic standing portrait facing camera in front of lush white rose arch',
    lightingAndOptics: 'Clean bright diffused 5600K studio daylight, 85mm f/2.0 lens',
    lightingProfile: {
      lightDirection: 'Large soft overhead frontal key light with white bounce fill',
      colorTemperature: '5600K crisp clean bright daylight',
      shadowCharacter: 'Ultra-soft minimal beauty shadows',
      ambientBounce: 'Pure white floral arch bounce',
      bridePosition: 'right',
      groomPosition: 'left'
    },
    masterPrompt: `[Subject]: Classic Myanmar studio pre-wedding couple standing arm-in-arm in front of a grand white rose floral archway. Groom (LEFT) in crisp white double-breasted tuxedo with black peak lapels and white bow tie; Bride (RIGHT) in strapless crystal-beaded white bridal ballgown, tiara, veil, holding white bouquet.
[Identity & Face Lock]: 100% exact facial likeness for Bride and Groom from reference photos.
[Lighting & Optics]: Bright diffused studio daylight (5600K), ZERO watermarks, ZERO corner logos, ZERO text --ar 4:5`,
    aspectRatio: '4:5'
  },
  {
    id: 'tpl-ivory-arch-2-embrace',
    titleEn: 'Ivory Floral Arch Romantic Embrace',
    titleMm: 'အဖြူရောင်ပန်းမုခ်ဦး နွေးထွေးဖက်တွယ်မှု',
    category: 'grand_ballroom',
    categoryLabelEn: 'Floral Studio',
    categoryLabelMm: 'ပန်းမုခ်ဦး စတူဒီယို',
    badge: 'NEW 🤍',
    imageUrl: '/templates/wedding-ivory-arch-2-embrace.jpg',
    brideAttire: 'Strapless crystal-beaded white bridal ballgown, silver tiara, sheer veil',
    groomAttire: 'Crisp white double-breasted tuxedo with black peak lapels and white bow tie',
    poseAndMood: 'Bride (left) resting hand on groom lapel, Groom (right) holding bride waist warmly',
    lightingAndOptics: 'Bright clean diffused 5600K studio daylight, 85mm f/1.8 lens',
    lightingProfile: {
      lightDirection: 'Soft frontal key light from upper-right',
      colorTemperature: '5600K crisp bright daylight',
      shadowCharacter: 'Gentle airy beauty shadows',
      ambientBounce: 'Bright ivory floral reflection',
      bridePosition: 'left',
      groomPosition: 'right'
    },
    masterPrompt: `[Subject]: Romantic embrace in front of white rose floral archway. Bride (LEFT) in strapless beaded white ballgown and tiara resting hand on groom chest; Groom (RIGHT) in white double-breasted tuxedo holding her waist warmly.
[Identity & Face Lock]: 100% exact facial likeness from reference photos.
[Lighting & Optics]: Clean bright diffused daylight, ZERO watermarks, ZERO corner logos --ar 4:5`,
    aspectRatio: '4:5'
  },
  {
    id: 'tpl-ivory-arch-3-kiss',
    titleEn: 'Ivory Floral Arch Tender Forehead Kiss',
    titleMm: 'ပန်းမုခ်ဦးရှေ့ နဖူးထက်အနမ်း ဂါဝန်အပြည့်',
    category: 'outdoor_garden',
    categoryLabelEn: 'Floral Garden',
    categoryLabelMm: 'ပန်းဥယျာဉ်',
    badge: 'ROMANTIC ✨',
    imageUrl: '/templates/wedding-ivory-arch-3-kiss.jpg',
    brideAttire: 'Full sweeping strapless beaded white ballgown, silver tiara, sheer veil, white bouquet',
    groomAttire: 'Crisp white double-breasted tuxedo with black peak lapels and white bow tie',
    poseAndMood: 'Full-length romantic shot; Groom (right) kissing Bride (left) tenderly on temple/forehead',
    lightingAndOptics: 'Airy garden-studio 5600K daylight, 50mm f/1.8 lens',
    lightingProfile: {
      lightDirection: 'Broad overhead softbox fill',
      colorTemperature: '5600K luminous daylight',
      shadowCharacter: 'Soft airy highlights on white tulle',
      ambientBounce: 'Soft green lawn and white dress bounce',
      bridePosition: 'left',
      groomPosition: 'right'
    },
    masterPrompt: `[Subject]: Full-length romantic pre-wedding portrait on green lawn in front of white floral arch. Bride (LEFT) in wide flowing white beaded ballgown holding bouquet; Groom (RIGHT) in white tuxedo leaning in for a gentle forehead kiss.
[Identity & Face Lock]: 100% exact facial likeness from reference photos.
[Lighting & Optics]: Airy clean bright daylight, ZERO watermarks, ZERO corner logos --ar 4:5`,
    aspectRatio: '4:5'
  },
  {
    id: 'tpl-ivory-arch-4-studio',
    titleEn: 'Korean Pure White Studio Close-Up',
    titleMm: 'ကိုရီးယား အဖြူရောင် စတူဒီယို Close-Up',
    category: 'korean_minimalist',
    categoryLabelEn: 'Korean Studio',
    categoryLabelMm: 'ကိုရီးယား စတူဒီယို',
    badge: 'POPULAR ⭐',
    imageUrl: '/templates/wedding-ivory-arch-4-studio.jpg',
    brideAttire: 'Strapless crystal-beaded white bridal gown, silver tiara, pearl drop earrings',
    groomAttire: 'Crisp white double-breasted tuxedo with black peak lapels and white bow tie',
    poseAndMood: 'Intimate radiant close-up against pure white backdrop with white lily bouquet',
    lightingAndOptics: 'High-key Korean 5800K beauty studio lighting, 85mm f/2.0 lens',
    lightingProfile: {
      lightDirection: 'Large frontal beauty octabox with symmetrical white reflectors',
      colorTemperature: '5800K pure studio white',
      shadowCharacter: 'Clean low-contrast high-key beauty light',
      ambientBounce: 'Seamless white studio bounce',
      bridePosition: 'right',
      groomPosition: 'left'
    },
    masterPrompt: `[Subject]: Intimate high-key Korean pre-wedding close-up portrait against seamless pure white backdrop. Groom (LEFT) in white tuxedo leaning affectionately over Bride (RIGHT) in beaded white gown and tiara resting fingers near cheek, white floral bouquet in foreground.
[Identity & Face Lock]: 100% exact facial likeness from reference photos.
[Lighting & Optics]: Pure high-key Korean studio lighting, ZERO watermarks, ZERO corner logos --ar 4:5`,
    aspectRatio: '4:5'
  },
  {
    id: 'tpl-vintage-1-veranda',
    titleEn: 'Vintage Colonial Veranda & Walking Cane',
    titleMm: 'ကိုလိုနီအိမ်ရှေ့ ဝရန်တာ Vintage စုံတွဲ',
    category: 'heritage_pagoda',
    categoryLabelEn: 'Vintage Colonial',
    categoryLabelMm: 'ကိုလိုနီ Vintage',
    badge: 'CINEMA 🎞️',
    imageUrl: '/templates/wedding-vintage-1-veranda.jpg',
    brideAttire: 'Sage-champagne floral jacquard peplum midi dress, pearl necklace, white birdcage-veil wide-brim hat',
    groomAttire: 'Warm camel-beige 3-piece vintage suit, slate-blue shirt, brown tie, fedora hat, wooden cane',
    poseAndMood: 'Poised vintage colonial editorial against cream paneled wall and green branches',
    lightingAndOptics: 'Open-shade 5200K daylight, Kodak Portra 400 film tones',
    lightingProfile: {
      lightDirection: 'Soft directional open-shade daylight from upper-left',
      colorTemperature: '5200K warm vintage daylight',
      shadowCharacter: 'Balanced cinematic film shadows',
      ambientBounce: 'Cream colonial wall fill',
      bridePosition: 'right',
      groomPosition: 'left'
    },
    masterPrompt: `[Subject]: 1950s vintage colonial pre-wedding portrait on dark wood veranda beside cream paneled wall and overhanging tropical foliage. Groom (LEFT) in camel-beige 3-piece vintage suit holding wooden cane and fedora; Bride (RIGHT) in sage-champagne floral jacquard peplum dress and white birdcage-veil hat resting hand on wall.
[Identity & Face Lock]: 100% exact facial likeness from reference photos.
[Lighting & Optics]: Kodak Portra 400 analog daylight, ZERO watermarks, ZERO corner logos --ar 4:5`,
    aspectRatio: '4:5'
  },
  {
    id: 'tpl-vintage-2-stroll',
    titleEn: 'Vintage Garden Stroll & Map Suitcase',
    titleMm: 'ဥယျာဉ် Vintage ခရီးဆောင်အိတ် စုံတွဲ',
    category: 'heritage_pagoda',
    categoryLabelEn: 'Vintage Colonial',
    categoryLabelMm: 'ကိုလိုနီ Vintage',
    badge: 'CINEMA 🎞️',
    imageUrl: '/templates/wedding-vintage-2-stroll.jpg',
    brideAttire: 'Sage-champagne floral jacquard peplum dress, pearl necklace, white birdcage-veil hat, antique suitcase',
    groomAttire: 'Camel-beige 3-piece vintage suit, beige fedora, wooden cane',
    poseAndMood: 'Holding hands walking through lush tropical foliage with vintage suitcase',
    lightingAndOptics: 'Moody overcast 5100K garden film light, 85mm f/1.8 lens',
    lightingProfile: {
      lightDirection: 'Diffused overcast overhead light',
      colorTemperature: '5100K tropical film neutral',
      shadowCharacter: 'Soft cinematic garden shadows',
      ambientBounce: 'Natural sky fill',
      bridePosition: 'right',
      groomPosition: 'left'
    },
    masterPrompt: `[Subject]: Vintage romantic couple holding hands in deep-green tropical garden. Groom (LEFT) in camel 3-piece suit and fedora (face and eyes clearly visible) holding wooden cane; Bride (RIGHT) in sage-champagne jacquard dress and white birdcage-veil hat carrying antique brown travel suitcase.
[Identity & Face Lock]: 100% exact facial likeness from reference photos.
[Lighting & Optics]: Deep tropical bokeh, Kodak Portra 400 film grain, ZERO watermarks, ZERO corner logos --ar 4:5`,
    aspectRatio: '4:5'
  },
  {
    id: 'tpl-vintage-3-profile',
    titleEn: 'Vintage Birdcage Veil Intimate Profile',
    titleMm: 'ဇာဦးထုပ်အောက် မျက်နှာချင်းဆိုင် Close-Up',
    category: 'heritage_pagoda',
    categoryLabelEn: 'Vintage Colonial',
    categoryLabelMm: 'ကိုလိုနီ Vintage',
    badge: 'EDITORIAL ✨',
    imageUrl: '/templates/wedding-vintage-3-profile.jpg',
    brideAttire: 'Sage-champagne jacquard dress, pearl necklace, white hat with birdcage veil',
    groomAttire: 'Camel-beige vintage suit jacket, slate-blue shirt',
    poseAndMood: 'Close-up profile gaze into each other eyes against dark garden bokeh',
    lightingAndOptics: '85mm f/1.4 telephoto bokeh, warm film skin tones',
    lightingProfile: {
      lightDirection: 'Soft side-front key light on both faces',
      colorTemperature: '5200K warm film neutral',
      shadowCharacter: 'Gentle sculpted cheekbone modeling',
      ambientBounce: 'Clean white veil light bounce',
      bridePosition: 'left',
      groomPosition: 'right'
    },
    masterPrompt: `[Subject]: Intimate vintage pre-wedding close-up facing each other against dark blurred tropical foliage. Bride (LEFT) in pearl necklace and white birdcage-veil hat gazing warmly at Groom (RIGHT) in camel vintage suit smiling tenderly back.
[Identity & Face Lock]: 100% exact facial likeness from reference photos.
[Lighting & Optics]: 85mm f/1.4 creamy bokeh, warm Portra 400 grade, ZERO watermarks, ZERO corner logos --ar 4:5`,
    aspectRatio: '4:5'
  },
  {
    id: 'tpl-vintage-4-editorial',
    titleEn: 'Vintage Hotel Salon Editorial Close-Up',
    titleMm: 'Vintage ဟိုတယ်ခန်းမ ရုပ်ရှင် Close-Up',
    category: 'heritage_pagoda',
    categoryLabelEn: 'Vintage Cinema',
    categoryLabelMm: 'Vintage ရုပ်ရှင်',
    badge: 'MAGAZINE 🎬',
    imageUrl: '/templates/wedding-vintage-4-editorial.jpg',
    brideAttire: 'Sage-champagne jacquard dress, pearl necklace, white birdcage-veil hat',
    groomAttire: 'Camel-beige 3-piece vintage suit, blue shirt, brown tie',
    poseAndMood: 'High-fashion close-up; Bride (left) fingertips at chin looking at camera, Groom (right) poised behind',
    lightingAndOptics: 'Warm 3800K tungsten interior bokeh, 85mm f/1.4 lens',
    lightingProfile: {
      lightDirection: 'Soft directional window light from front-left with amber lamp bokeh behind',
      colorTemperature: '3800K warm indoor tungsten',
      shadowCharacter: 'Rich cinema chiaroscuro shadows',
      ambientBounce: 'Warm amber interior glow',
      bridePosition: 'left',
      groomPosition: 'right'
    },
    masterPrompt: `[Subject]: High-fashion vintage cinema close-up editorial in warm classic hotel salon. Bride (LEFT, foreground) in sage jacquard dress, pearls, white birdcage-veil hat resting fingertips near chin looking into lens; Groom (RIGHT) in camel 3-piece vintage suit looking poised off-frame.
[Identity & Face Lock]: 100% exact facial likeness from reference photos.
[Lighting & Optics]: Warm vintage cinema lighting, 85mm f/1.4 lens, ZERO watermarks, ZERO corner logos --ar 4:5`,
    aspectRatio: '4:5'
  },
  {
    id: 'tpl-vintage-5-lounge',
    titleEn: 'Wong Kar-Wai Slow-Shutter Hotel Lounge',
    titleMm: 'ရုပ်ရှင် Slow-Shutter ဟိုတယ် Lounge စုံတွဲ',
    category: 'grand_ballroom',
    categoryLabelEn: 'Vintage Cinema',
    categoryLabelMm: 'Vintage ရုပ်ရှင်',
    badge: 'ART FILM 🎞️',
    imageUrl: '/templates/wedding-vintage-5-lounge.jpg',
    brideAttire: 'Sage-champagne floral jacquard vintage dress, pearl necklace, white birdcage-veil hat',
    groomAttire: 'Camel-beige 3-piece vintage suit, blue shirt, brown pocket square, polished black boots',
    poseAndMood: 'Seated coolly on dark tufted leather sofa beneath glowing amber lamps with subtle artistic slow-shutter motion blur in background while faces remain crisp',
    lightingAndOptics: 'Warm 3000K amber hotel lamps, artistic flash-drag slow-shutter cinema motion streak in background, sharp flash-frozen faces',
    lightingProfile: {
      lightDirection: 'Direct editorial flash freezing couple cleanly amidst warm ambient amber lamp trails',
      colorTemperature: '3100K deep amber cinema tungsten',
      shadowCharacter: 'Dramatic moody lounge shadows with glowing warm highlights',
      ambientBounce: 'Rich amber hotel lamp glow',
      bridePosition: 'left',
      groomPosition: 'right'
    },
    masterPrompt: `[Subject]: Iconic Wong Kar-Wai inspired vintage cinema pre-wedding editorial seated on a dark tufted Chesterfield sofa in a moody warm hotel lounge with glowing oversized table lamps.
- Bride (LEFT): wearing sage-champagne floral jacquard dress, pearl necklace, white birdcage-veil hat, seated gracefully holding a vintage booklet.
- Groom (RIGHT): wearing camel-beige 3-piece vintage suit with arm draped casually across sofa back, legs crossed in editorial poise.
[Identity & Face Lock]: 100% exact facial likeness for Bride and Groom from reference photos — keep both faces sharp and crisp via front-curtain flash while warm ambient lamps create subtle cinematic slow-shutter light trails.
[Lighting & Optics]: Deep warm amber tungsten lounge atmosphere, authentic 35mm cinema film look, ZERO watermarks, ZERO corner logos, ZERO text --ar 4:5`,
    aspectRatio: '4:5'
  },
  {
    id: 'wedding-outdoor-lawn-roses',
    titleEn: 'Romantic Garden Lawn & White Rose Bouquet',
    titleMm: 'စိမ်းလန်းသော မြက်ခင်းပြင်နှင့် နှင်းဆီဖြူပန်းစည်း မင်္ဂလာစုံတွဲ',
    category: 'outdoor_garden',
    categoryLabelEn: 'Outdoor Garden',
    categoryLabelMm: 'သဘာဝမြက်ခင်း',
    badge: 'POPULAR ⭐',
    imageUrl: '/templates/wedding-outdoor-lawn.jpg',
    brideAttire: 'Exquisite white floral lace wedding ballgown with sheer sleeves, delicate tiara, and floating bridal veil',
    groomAttire: 'Classic tailored black formal suit, crisp white dress shirt, black silk necktie, and white rose lapel boutonnière',
    poseAndMood: 'Bride sitting gracefully on lush green grass holding up fresh white bridal rose bouquet with joyful radiant smile; Groom sitting closely beside her gazing affectionately at the bride',
    lightingAndOptics: 'Soft diffused natural outdoor daylight, gentle rim light through garden greenery, creamy foreground grass bokeh, captured on Hasselblad X2D 100C with 85mm f/1.4 lens, natural skin micro-pores',
    masterPrompt: `[Subject]: Wedding couple sitting together on a lush green lawn in romantic affectionate harmony.
- Bride: sitting gracefully on grass, holding up a white bridal rose bouquet, wearing an exquisite white floral lace long-sleeve wedding gown with sheer sleeves and bridal veil.
- Groom: sitting closely beside bride, wearing a tailored black suit with boutonnière and glasses, gazing affectionately at the bride.
[Identity & Face Lock]: 100% exact facial likeness for Bride from Bride Reference Photo and Groom from Groom Reference Photo. Zero facial distortion, identical eyes, nose, lips, jaw geometry.
[Lighting & Optics]: Soft diffused natural outdoor daylight, gentle rim light filtering through garden trees, creamy foreground grass bokeh, captured on Hasselblad X2D 100C with 85mm f/1.4 lens, authentic skin micro-pores, Kodak Portra 400 natural film color science --ar 16:9`,
    negativePrompt: 'different faces, altered bone structure, cartoon skin, plastic texture, 3D CGI, blurred face, mismatched gender, extra limbs, ugly hands',
    aspectRatio: '16:9'
  },
  {
    id: 'wedding-royal-burmese-palace',
    titleEn: 'Royal Burmese Palace Throne Hall Wedding',
    titleMm: 'မန္တလေးနန်းတွင်း ရွှေပလ္လင်ရှေ့ မင်္ဂလာအခမ်းအနား',
    category: 'royal_burmese',
    categoryLabelEn: 'Royal Burmese',
    categoryLabelMm: 'နန်းတွင်းရိုးရာ',
    badge: 'HERITAGE 👑',
    imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85',
    brideAttire: 'Authentic royal ivory and gold embroidered Luntaya Acheik silk htamein wrap skirt with sheer silk Yinzi blouse and cascading jasmine garland',
    groomAttire: 'Ceremonial gold and cream silk Taikpon jacket with mandarin collar, traditional silk Paso, and starched silk Gaung Baung headwrap',
    poseAndMood: 'Regal seated posture side-by-side on gilded velvet plinth in front of carved teakwood throne, peaceful dignified smiles',
    lightingAndOptics: 'Warm directional chiaroscuro key light, soft golden ambient bounce from gilded carvings, captured on Sony A7R V with 85mm f/1.2 lens, 8k uhd photorealism',
    masterPrompt: `[Subject]: Regal Burmese royal wedding couple in ceremonial court regalia.
- Bride: wearing handwoven ivory and gold Luntaya Acheik silk htamein, royal sheer silk Yinzi blouse, and delicate royal Sadon coiffure decorated with fresh white star jasmine blossoms.
- Groom: wearing tailored gold silk Taikpon jacket, handwoven silk Paso, and ceremonial silk Gaung Baung headwrap.
[Identity & Face Lock]: 100% exact facial likeness, identical eyes, nose, lips, facial bone geometry of bride and groom from reference photos.
[Lighting & Optics]: Authentic warm golden palace chandeliers, teakwood pillar reflections, soft directional keylight, Hasselblad X2D 100C, natural epidermal skin micro-pores --ar 4:5`,
    negativePrompt: 'Western wedding dress, tuxedo, Thai prang, Angkor stone, plastic doll skin, face swap artifact, blurry',
    aspectRatio: '4:5'
  },
  {
    id: 'wedding-grand-ballroom-gala',
    titleEn: 'Grand Hotel Ballroom & Crystal Chandeliers',
    titleMm: 'ဟိုတယ်ခန်းမကြီးနှင့် ဖန်မီးဆိုင်းကြီးများ မင်္ဂလာညချမ်း',
    category: 'grand_ballroom',
    categoryLabelEn: 'Grand Ballroom',
    categoryLabelMm: 'ဟိုတယ်ခန်းမ',
    badge: 'LUXURY 🏰',
    imageUrl: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=85',
    brideAttire: 'Sweetheart neckline off-the-shoulder champagne satin couture bridal gown with cathedral-length sparkling veil',
    groomAttire: 'Midnight black velvet shawl-collar tuxedo with satin lapels, black bow tie, and platinum cufflinks',
    poseAndMood: 'Standing embracing at the head of the polished marble dance floor, warm romantic gaze, champagne glasses on side table',
    lightingAndOptics: 'Multi-tiered crystal chandelier ambient glow, soft 3200K tungsten backlight creating radiant halo on veil, sharp f/2.0 portrait depth of field',
    masterPrompt: `[Subject]: Ultra-luxurious grand ballroom wedding couple.
- Bride: wearing sweeping champagne satin couture bridal ballgown with sparkling cathedral veil, diamond drop earrings.
- Groom: wearing tailored midnight black velvet tuxedo with satin peak lapels and black silk bow tie.
[Identity & Face Lock]: 100% exact facial likeness for bride and groom from reference photos, zero facial distortion.
[Lighting & Optics]: Prism sparkles from crystal chandeliers, polished marble floor reflections, Hasselblad X2D 100C portrait, authentic skin texture --ar 4:5`,
    negativePrompt: 'deformed hands, ugly face, plastic airbrushed skin, CGI render, cartoon, casual clothes',
    aspectRatio: '4:5'
  },
  {
    id: 'wedding-korean-minimalist-studio',
    titleEn: 'Korean Minimalist Architectural Studio',
    titleMm: 'ကိုရီးယား မင်နီမယ်လ် စတူဒီယို သဘာဝအလင်းရိုက်ချက်',
    category: 'korean_minimalist',
    categoryLabelEn: 'Korean Studio',
    categoryLabelMm: 'ကိုရီးယားစတိုင်လ်',
    badge: 'MODERN 📸',
    imageUrl: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=85',
    brideAttire: 'Clean architectural crepe mermaid wedding dress with square neckline and natural effortless low bun hairstyle',
    groomAttire: 'Contemporary slim-fit charcoal wool suit with open white silk shirt, minimalist lapel flower',
    poseAndMood: 'Minimalist side-by-side standing portrait, subtle candid smiles, hands gently interlocked, serene editorial aesthetic',
    lightingAndOptics: 'Ultra-soft oversized north-facing window light, seamless bone-white cyclorama studio backdrop, Hasselblad 90mm portrait lens, natural unretouched skin texture',
    masterPrompt: `[Subject]: High-end editorial Korean style minimalist wedding couple.
- Bride: wearing modern architectural ivory crepe wedding dress with minimalist lines, clean effortless low chignon hair.
- Groom: wearing slim-fit charcoal bespoke tailored suit with subtle lapel boutonnière.
[Identity & Face Lock]: 100% exact facial likeness from reference photos, identical bone structure, eyes, and gentle smiles.
[Lighting & Optics]: Giant softbox diffused daylight, clean neutral studio aesthetic, natural skin micro-pores, Leica SL2 75mm f/1.4 --ar 4:5`,
    negativePrompt: 'heavy makeup, gaudy jewelry, messy background, plastic skin, distorted faces, bad hands',
    aspectRatio: '4:5'
  },
  {
    id: 'wedding-sunset-beach-golden',
    titleEn: 'Sunset Beach Coastline & Golden Hour Waves',
    titleMm: 'ကမ်းခြေ နေဝင်ချိန် ပင်လယ်လှိုင်းနှင့် ရွှေရောင်ဆည်းဆာ',
    category: 'sunset_beach',
    categoryLabelEn: 'Sunset Beach',
    categoryLabelMm: 'ကမ်းခြေဆည်းဆာ',
    badge: 'SUNSET 🌅',
    imageUrl: 'https://images.unsplash.com/photo-1544078751-58fee2d8a03b?auto=format&fit=crop&w=1200&q=85',
    brideAttire: 'Flowing bohemian embroidered tulle beach bridal dress with bare shoulders and sea-breeze windswept hair',
    groomAttire: 'Unstructured sand-beige Italian linen suit with rolled cuffs and relaxed open collar',
    poseAndMood: 'Walking barefoot on shoreline with wet sand reflections, laughing together, warm intimate embrace',
    lightingAndOptics: 'Low-angle golden hour sunset backlighting, golden rim light on bride\'s hair and veil, warm amber reflections on ocean waves, 85mm f/1.4 lens',
    masterPrompt: `[Subject]: Romantic sunset beach wedding couple on coastline.
- Bride: wearing flowing bohemian lace tulle beach wedding dress, sea-breeze windswept hair, barefoot on wet sand.
- Groom: wearing relaxed sand-beige linen suit with open collar, looking warmly at bride.
[Identity & Face Lock]: 100% exact facial likeness for bride and groom from reference photos.
[Lighting & Optics]: Dramatic warm golden hour sun flare, sparkling ocean foam, Hasselblad X2D 100C, authentic skin tones and micro-pores --ar 16:9`,
    negativePrompt: 'artificial studio light, cartoon, plastic skin, distorted anatomy, wrong faces',
    aspectRatio: '16:9'
  },
  {
    id: 'wedding-bagan-ancient-temples',
    titleEn: 'Ancient Bagan Terracotta Temples Silhouette',
    titleMm: 'ရှေးဟောင်း ပုဂံစေတီပုထိုးများနှင့် ရိုးရာမင်္ဂလာဆင်ယင်မှု',
    category: 'heritage_pagoda',
    categoryLabelEn: 'Ancient Heritage',
    categoryLabelMm: 'ပုဂံအမွေအနှစ်',
    badge: 'ICONIC 🏛️',
    imageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=85',
    brideAttire: 'Traditional ruby red and pure gold thread Acheik silk htamein with antique Mandalay hair ornaments',
    groomAttire: 'Cream raw silk Taikpon jacket with matching burgundy silk Paso and traditional Burmese Gaungbaung',
    poseAndMood: 'Standing on temple view terrace overlooking ancient terracotta stupas as hot air balloons drift in distant sky, reverent regal poise',
    lightingAndOptics: 'Rich sunset terracotta glow, warm ambient haze, cinematic 35mm optical framing, anti-hallucination authentic Pagan brickwork',
    masterPrompt: `[Subject]: Traditional Burmese wedding couple against the majestic ancient Bagan temple landscape.
- Bride: wearing authentic ruby-red and gold Luntaya Acheik silk htamein, antique gold jewelry, and royal Sadon hair.
- Groom: wearing cream silk Taikpon jacket, deep burgundy Paso, and silk Gaung Baung headwrap.
[Identity & Face Lock]: 100% exact facial likeness from reference photos, zero identity distortion.
[Lighting & Optics]: Authentic Bagan terracotta brickwork, golden sunset atmospheric haze, Hasselblad X2D 100C, natural skin micro-pores, strictly no Thai prangs --ar 16:9`,
    negativePrompt: 'Thai wat, Thai prang spire, Angkor stone towers, plastic skin, CGI, blurred face',
    aspectRatio: '16:9'
  }
];

const LOCAL_STORAGE_KEY = 'show_ai_custom_wedding_templates';

export function getWeddingCoupleTemplates(): WeddingCoupleTemplate[] {
  if (typeof window === 'undefined') return INITIAL_WEDDING_TEMPLATES;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return INITIAL_WEDDING_TEMPLATES;
    const custom: WeddingCoupleTemplate[] = JSON.parse(raw);
    return [...INITIAL_WEDDING_TEMPLATES, ...custom];
  } catch {
    return INITIAL_WEDDING_TEMPLATES;
  }
}

export function saveCustomWeddingCoupleTemplate(newTemplate: Omit<WeddingCoupleTemplate, 'id' | 'isCustom'>): WeddingCoupleTemplate {
  const full: WeddingCoupleTemplate = {
    ...newTemplate,
    id: `custom-wedding-${Date.now()}`,
    isCustom: true
  };
  try {
    const existing = localStorage.getItem(LOCAL_STORAGE_KEY);
    const parsed: WeddingCoupleTemplate[] = existing ? JSON.parse(existing) : [];
    parsed.unshift(full);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(parsed));
  } catch (e) {
    console.error('Failed to save custom wedding template:', e);
  }
  return full;
}

export function deleteCustomWeddingCoupleTemplate(id: string): void {
  try {
    const existing = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!existing) return;
    const parsed: WeddingCoupleTemplate[] = JSON.parse(existing);
    const filtered = parsed.filter(t => t.id !== id);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(filtered));
  } catch (e) {
    console.error('Failed to delete custom wedding template:', e);
  }
}
