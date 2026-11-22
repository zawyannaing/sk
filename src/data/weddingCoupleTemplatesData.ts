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
  masterPrompt: string;
  negativePrompt?: string;
  aspectRatio: string;
  isCustom?: boolean;
}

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
    id: 'wedding-outdoor-lawn-roses',
    titleEn: 'Romantic Garden Lawn & White Rose Bouquet',
    titleMm: 'စိမ်းလန်းသော မြက်ခင်းပြင်နှင့် နှင်းဆီဖြူပန်းစည်း မင်္ဂလာစုံတွဲ',
    category: 'outdoor_garden',
    categoryLabelEn: 'Outdoor Garden',
    categoryLabelMm: 'သဘာဝမြက်ခင်း',
    badge: 'POPULAR ⭐',
    imageUrl: '/templates/wedding-outdoor-lawn.jpg',
    brideAttire: 'Exquisite white floral lace wedding ballgown with sheer sleeves, delicate tiara, and floating bridal veil',
    groomAttire: 'Classic tailored black formal suit, crisp white dress shirt, black silk necktie, glasses, and white rose lapel boutonnière',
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
