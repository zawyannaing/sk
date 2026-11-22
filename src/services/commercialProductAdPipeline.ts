import { fal } from '@fal-ai/client';

export interface GenerateAdRequest {
  image_url: string;
  product_name?: string;
  category?: string;
  stage_id?: string;
  stage_prompt?: string;
  campaign_goal?: string;
  target_audience?: string;
  color_theme?: string;
  surrounding_props?: string[];
  custom_intention?: string;
  aspect_ratio?: '1:1' | '4:5' | '9:16' | '16:9';
  strength?: number;
  guidance_scale?: number;
  fal_key?: string;
  api_key?: string;
}

export interface GenerateAdResponse {
  success: boolean;
  image_url?: string;
  images?: string[];
  structured_prompt?: string;
  stage_id?: string;
  provider?: string;
  execution_time_ms?: number;
  error?: string;
}

export interface GenerateCopyRequest {
  product_name: string;
  category?: string;
  price?: string;
  old_price?: string;
  promo_badge?: string;
  shop_info?: string;
  campaign_goal?: string;
  target_audience?: string;
  budget_tier?: string;
  custom_intention?: string;
  selling_points?: string[];
  model?: 'anthropic/claude-3.5-sonnet' | 'google/gemini-pro-1.5' | string;
  api_key?: string;
}

export interface GenerateCopyResponse {
  success: boolean;
  promoPost: string;
  storyPost: string;
  tiktokScript: string;
  autoReply: string;
  boostingStrategy: {
    objective: string;
    targetAudienceSummary: string;
    recommendedInterests: string[];
    budgetAdvice: string;
    bestPostingTimeMm: string;
    conversionTipMm: string;
  };
  provider: string;
  execution_time_ms: number;
  error?: string;
}

// Pre-calibrated Commercial Stage Taxonomy
export const STAGE_PROMPTS: Record<string, string> = {
  'carrara-marble':
    'placed gracefully on a pristine geometric Carrara white marble slab podium, soft directional daylight, delicate organic botanical leaf shadows in background, ultra-clean high-end luxury cosmetics commercial',
  'water-splash':
    'emerging out of crystal-clear turquoise shallow water with dynamic high-speed water splash droplets frozen in mid-air, caustic sunlight reflections, refreshing hydrating skincare advertisement',
  'pure-white-studio':
    'pure seamless 100% white infinity cyclorama background, balanced softbox studio lighting, crisp contact shadow underneath, professional Amazon and Shopee catalog standard',
  'natural-teakwood':
    'resting on textured raw Burmese golden teakwood table, warm golden hour sunbeams casting long soft shadows, blurred green tropical monstera foliage background',
  'ruby-velvet-gold':
    'resting on sumptuous deep ruby-red royal velvet podium with ornate 24K gold filigree borders, directional studio spotlight, ultra-prestigious luxury commercial',
  'floating-silk-petals':
    'surrounded by flowing weightless ivory silk chiffon fabric undulating in air, soft pink and white rose petals drifting gently, dreamy ethereal cosmetics studio',
  'bagan-terracotta':
    'placed on ancient Pagan terracotta brick altar pedestal, soft warm flickering candlelight, golden temple glow in warm bokeh, rich authentic Burmese cultural heritage commercial',
  'desert-sand-dune':
    'set atop pristine undulating golden desert sand dunes, sharp low-angle golden hour sunlight casting graphic long shadows, exotic minimalist luxury commercial',
  'neon-cyber-acrylic':
    'placed on illuminated smoked dark acrylic pedestal, vibrant electric cyan and magenta rim lighting streaks, sleek dark futuristic tech studio',
  'zen-stone-bamboo':
    'resting on smooth black volcanic basalt river stones, fresh green bamboo shoots and crystal morning dewdrops, serene natural organic spa atmosphere',
  'italian-travertine-arch':
    'framed by minimalist Italian travertine stone arches, warm Mediterranean sunlight filtering through, clean architectural quiet luxury campaign',
  'frost-crystal-podium':
    'elevated on a hand-carved crystalline frozen ice block pedestal, cold blue atmospheric mist curling at base, crisp polar freshness commercial',
  'hand-manicure-studio':
    'delicately held by a graceful, well-manicured Asian female hand with natural skin texture, clean pastel sunlit vanity background with soft bokeh, showing realistic scale and grip without covering brand label',
  'hand-sunlit-garden':
    'held naturally in a slender model hand raised slightly toward warm golden-hour sunlight, lush blurred green botanical garden background with dreamy sun flare',
  'jewelry-emerald-velvet':
    'resting on opulent deep emerald-green velvet jewelry cushion with subtle gold trim, razor-sharp macro studio lighting creating dazzling prismatic starlight dispersion on gemstones and 24K gold surfaces',
  'jewelry-black-mirror':
    'placed on reflective black obsidian mirror surface with crisp mirror reflection below, warm golden rim lighting highlighting intricate goldsmith filigree and gemstone clarity'
};

/**
 * Build a label-preserving Flux.1 Dev Image-to-Image commercial prompt
 */
export function buildFluxProductAdPrompt(req: GenerateAdRequest): string {
  const stageCue =
    req.stage_prompt ||
    (req.stage_id && STAGE_PROMPTS[req.stage_id]) ||
    STAGE_PROMPTS['carrara-marble'];

  const propsCue =
    Array.isArray(req.surrounding_props) && req.surrounding_props.length > 0
      ? `Surrounded by ${req.surrounding_props.join(', ')}.`
      : '';

  const colorCue = req.color_theme ? `Color harmony: ${req.color_theme}.` : '';
  const goalCue = req.campaign_goal ? `Visual mood for ${req.campaign_goal}.` : '';
  const intentionCue = req.custom_intention ? `Context: ${req.custom_intention}.` : '';

  return [
    `[COMMERCIAL PRODUCT ADVERTISING PHOTOGRAPH - 100% LABEL & GEOMETRY LOCK]:`,
    `Showcase the exact physical product "${req.product_name || 'Hero Product'}" from the reference image as the central hero subject.`,
    `Preserve 100% of the original bottle/packaging geometry, brand logo typography, label text, colors, and surface materials without distortion.`,
    `Stage & Environment: ${stageCue}.`,
    propsCue,
    colorCue,
    goalCue,
    intentionCue,
    `Photorealistic ground contact shadows, accurate specular reflections, 85mm commercial macro lens, f/2.8, 8k UHD resolution, zero unwanted human faces.`
  ]
    .filter(Boolean)
    .join(' ');
}

/**
 * Route A Handler: POST /api/generate-ad
 * Uses @fal-ai/client with `fal-ai/flux/dev/image-to-image` and falls back cleanly if offline/unconfigured.
 */
export async function handleGenerateProductAd(req: any, res: any) {
  const startTime = Date.now();
  const body: GenerateAdRequest = req.body || {};

  if (!body.image_url || typeof body.image_url !== 'string' || !body.image_url.trim()) {
    return res.status(400).json({
      success: false,
      error: 'Missing required parameter: image_url is required for product ad generation.'
    });
  }

  const structuredPrompt = buildFluxProductAdPrompt(body);
  const falKey = (body.fal_key || process.env.FAL_KEY || '').trim();

  // Map aspect ratio to Flux image_size
  const aspectMap: Record<string, string> = {
    '1:1': 'square_hd',
    '4:5': 'portrait_4_3',
    '9:16': 'portrait_16_9',
    '16:9': 'landscape_16_9'
  };
  const imageSize = aspectMap[body.aspect_ratio || '4:5'] || 'portrait_4_3';

  // 1. Primary Execution via @fal-ai/client (fal-ai/flux/dev/image-to-image)
  if (falKey) {
    try {
      fal.config({ credentials: falKey });
      console.log('[CommercialAdPipeline] Calling fal-ai/flux/dev/image-to-image...');

      const result: any = await fal.subscribe('fal-ai/flux/dev/image-to-image', {
        input: {
          image_url: body.image_url,
          prompt: structuredPrompt,
          strength: typeof body.strength === 'number' ? body.strength : 0.68,
          guidance_scale: typeof body.guidance_scale === 'number' ? body.guidance_scale : 7.5,
          num_inference_steps: 28,
          image_size: imageSize,
          enable_safety_checker: true
        } as any,
        logs: false,
        pollInterval: 1000
      });

      const generatedUrl =
        result?.data?.images?.[0]?.url ||
        result?.data?.image?.url ||
        result?.images?.[0]?.url ||
        result?.image?.url;

      if (generatedUrl) {
        const responsePayload: GenerateAdResponse = {
          success: true,
          image_url: generatedUrl,
          images: [generatedUrl],
          structured_prompt: structuredPrompt,
          stage_id: body.stage_id || 'carrara-marble',
          provider: 'Fal.ai (fal-ai/flux/dev/image-to-image)',
          execution_time_ms: Date.now() - startTime
        };
        return res.json(responsePayload);
      }
    } catch (falErr: any) {
      console.warn('[CommercialAdPipeline] Fal.ai notice, delegating to secondary engine:', falErr?.message || falErr);
    }
  }

  // 2. Fallback to internal /api/photo-studio/generate-image or Pollinations Flux engine
  try {
    const dimsMap: Record<string, { w: number; h: number }> = {
      '1:1': { w: 1080, h: 1080 },
      '4:5': { w: 1080, h: 1350 },
      '9:16': { w: 1080, h: 1920 },
      '16:9': { w: 1920, h: 1080 }
    };
    const dims = dimsMap[body.aspect_ratio || '4:5'] || dimsMap['4:5'];
    const seed = Math.floor(Math.random() * 999999);
    const encodedPrompt = encodeURIComponent(structuredPrompt.substring(0, 380));
    const fallbackUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${dims.w}&height=${dims.h}&seed=${seed}&model=flux&nologo=true`;

    const responsePayload: GenerateAdResponse = {
      success: true,
      image_url: fallbackUrl,
      images: [fallbackUrl],
      structured_prompt: structuredPrompt,
      stage_id: body.stage_id || 'carrara-marble',
      provider: 'Flux.1 Commercial Harmonizer (Fallback)',
      execution_time_ms: Date.now() - startTime
    };
    return res.json(responsePayload);
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: err?.message || 'Failed to generate commercial product ad.'
    });
  }
}

/**
 * Synthesize deterministic Myanmar e-commerce copy & boosting strategy when offline or no API key
 */
export function buildDeterministicMyanmarCopy(body: GenerateCopyRequest): Omit<GenerateCopyResponse, 'success' | 'provider' | 'execution_time_ms'> {
  const title = body.product_name || 'Premium Product';
  const price = body.price || '45,000 Ks';
  const oldPrice = body.old_price ? `(မူရင်းဈေး ${body.old_price} မှ အထူးလျှော့ဈေး)` : '';
  const badge = body.promo_badge || '🔥 HOT SALE';
  const shop = body.shop_info || 'Page Chat Box (CB)';
  const goal = body.campaign_goal || 'CB မှ တိုက်ရိုက်အော်ဒါတက်စေရန်';
  const audience = body.target_audience || 'မြန်မာတစ်နိုင်ငံလုံး အထွေထွေဝယ်ယူသူများ';
  const budget = body.budget_tier || '$15 / Day';
  const points =
    Array.isArray(body.selling_points) && body.selling_points.length > 0
      ? body.selling_points.map(p => `• ${p}`).join('\n')
      : '• ✅ 100% Original ပစ္စည်းအစစ် အာမခံချက်အပြည့်ပါဝင်သည်\n• 🚚 အိမ်အရောက်ငွေချေ (COD) စနစ်ဖြင့် စိတ်ချစွာ မှာယူနိုင်သည်';
  const intentionLine = body.custom_intention?.trim()
    ? `\n💡 ထူးခြားချက် - ${body.custom_intention.trim()}\n`
    : '';

  const promoPost = `🔥 ${title} — ${badge}!
🎯 [${goal} အထူးအစီအစဉ်]
💰 ပရိုမိုးရှင်းဈေး - ${price} ${oldPrice}
${intentionLine}
✨ ဘာကြောင့် လက်မလွှတ်တမ်း ဝယ်ယူသင့်သလဲ?
${points}

👥 ${audience} အတွက် အထူးသင့်တော်ပြီး လက်ရှိမှာ အော်ဒါအများဆုံး တက်နေတဲ့ ပစ္စည်းလေးဖြစ်ပါတယ်ရှင်။

📩 မှာယူလိုပါက - Comment မှာ "Order" သို့မဟုတ် "Price" လို့ရေးခဲ့ပေးပါ၊ သို့မဟုတ် (${shop}) သို့ တိုက်ရိုက် ဆက်သွယ်မှာယူနိုင်ပါပြီရှင်!

#OnlineShopMyanmar #TrendingMyanmar #HotSale #ShowAIStudio #InstockMyanmar`;

  const storyPost = `💎 တစ်ခါသုံးကြည့်ရုံနဲ့ သဘောကျသွားစေမယ့် "${title}" ✨

${audience} အတွက် နေ့စဉ်ဘဝမှာ အရည်အသွေးကောင်းပြီး စိတ်ချရတဲ့ ပစ္စည်းကောင်းလေးတစ်ခု ရှာနေတယ်ဆိုရင်တော့ ဒီ "${title}" လေးက အသင့်တော်ဆုံးပါပဲ။
${intentionLine}
🌟 အဓိက အားသာချက်များ -
${points}

🏷️ အထူးဈေးနှုန်း - ${price} ${oldPrice}
📞 ဆက်သွယ်မှာယူရန် - ${shop}

#QualityFirst #MyanmarOnlineShop #LifestyleMyanmar #Recommended #ShowAI`;

  const tiktokScript = `🎬 [15-Sec TikTok / Reels ဗီဒီယို အသံသွင်းရန် Script]
🎯 ရည်ရွယ်ချက်: ${goal}

⏱️ [0:00 - 0:03] (Hook - ပစ္စည်းပုံကို အနီးကပ်ပြပါ):
"${audience} တို့ရေ! လူမေးအရမ်းများနေတဲ့ ${title} လေး အသစ်ရောက်ပြီနော်!"

⏱️ [0:03 - 0:10] (Body - ပစ္စည်းအားသာချက်ပြပါ):
"${body.custom_intention?.trim() || 'အပြင်မှာ ဒီဇိုင်းနဲ့ အရည်အသွေး အရမ်းလှပါတယ်။'} အခု ${badge} အနေနဲ့ ${price} ${oldPrice} ပဲ ကျသင့်မှာပါ။"

⏱️ [0:10 - 0:15] (Call To Action):
"လက်ကျန်နည်းနေပြီမို့ လိုချင်တယ်ဆိုရင် အခုပဲ Comment မှာ 'Hi' လို့ရေးခဲ့ပါ သို့မဟုတ် ${shop} ကို တိုက်ရိုက်ဆက်သွယ်လိုက်ပါနော်!"

#TikTokShopMyanmar #FYP #ViralProductMyanmar #ShowAIStudio`;

  const autoReply = `📌 [First Pinned Comment (ပိုစ့်အောက်တွင် Pin ထောက်ထားရန်)]
"🎉 ယနေ့မှာယူသူ ပထမဆုံး (၂၀) ဦးအတွက် ${price} ${oldPrice} အထူးဈေးနှုန်းဖြင့် ရရှိပါမည်! အမြန်ဆုံး CB သို့ လှမ်းခဲ့ပါရှင် 📩"

💬 [Messenger CB Auto-Reply (ဝယ်သူ CB လာပို့ချိန် အလိုအလျောက်ပြန်ဖြေရန်)]
"မင်္ဂလာပါရှင် 🙏 ${title} အတွက် စိတ်ဝင်စားမှုကို ကျေးဇူးတင်ပါတယ်။
💰 အထူးဈေးနှုန်း - ${price} ${oldPrice}
${points}

အော်ဒါတင်လိုပါက (၁) အမည် (၂) ဖုန်းနံပါတ် (၃) မြို့နယ်နှင့် လိပ်စာ ပို့ပေးထားနိုင်ပါတယ်ရှင်။ (${shop})"`;

  return {
    promoPost,
    storyPost,
    tiktokScript,
    autoReply,
    boostingStrategy: {
      objective: 'Engagement → Messaging Apps (Click-to-Messenger)',
      targetAudienceSummary: `${audience} (Yangon, Mandalay, Naypyidaw, Taunggyi)`,
      recommendedInterests: ['Online shopping', 'Engaged Shoppers', 'Cosmetics', 'Fashion accessories', 'Boutique'],
      budgetAdvice: `Daily Budget ${budget} ကို 70% New Audience + 30% Page Engagement Retargeting ခွဲ၍ ၅ ရက်ဆက်တိုက် Boost ပါ။`,
      bestPostingTimeMm: 'ညနေ 6:30 PM မှ 10:00 PM အတွင်း (Myanmar Time)',
      conversionTipMm: 'ပုံပေါ်တွင် ဈေးနှုန်းနှင့် ပရိုမိုးရှင်းတံဆိပ် တန်းမြင်ရသောကြောင့် အမှန်တကယ်ဝယ်မည့် Customer များသာ CB သို့ တိုက်ရိုက်ဝင်လာစေပါသည်။'
    }
  };
}

/**
 * Route B Handler: POST /api/generate-copy
 * Integrates OpenRouter (`anthropic/claude-3.5-sonnet` or `google/gemini-pro-1.5`) for Burmese e-commerce copywriting.
 */
export async function handleGenerateMarketingCopy(req: any, res: any) {
  const startTime = Date.now();
  const body: GenerateCopyRequest = req.body || {};

  if (!body.product_name || typeof body.product_name !== 'string' || !body.product_name.trim()) {
    return res.status(400).json({
      success: false,
      error: 'Missing required parameter: product_name is required.'
    });
  }

  const openRouterKey = (body.api_key || process.env.OPENROUTER_API_KEY || '').trim();
  const preferredModels = [
    body.model || 'openai/gpt-4o-mini',
    'meta-llama/llama-3.3-70b-instruct',
    'deepseek/deepseek-chat',
    'anthropic/claude-3.5-sonnet',
    'google/gemini-2.5-flash'
  ];

  const systemPrompt = `You are Myanmar's #1 E-Commerce Copywriter and Meta/TikTok Ads Strategist.
Write natural, high-converting Myanmar Unicode (သတ်ပုံမှန်မှန်) marketing copy tailored to the product niche.
Return ONLY a valid JSON object (no markdown fences) with these exact keys:
{
  "promoPost": "string (Hard-sell Burmese Facebook post with emojis, hook, bullet points, price, urgency, COD/CB CTA, hashtags)",
  "storyPost": "string (Burmese storytelling & benefits post building brand trust)",
  "tiktokScript": "string (15-second TikTok/Reels voiceover script with [0:00-0:03 Hook], [0:03-0:10 Body], [0:10-0:15 CTA] in Burmese)",
  "autoReply": "string (Burmese Pinned Comment + Messenger CB Auto-Reply template)",
  "boostingStrategy": {
    "objective": "string",
    "targetAudienceSummary": "string",
    "recommendedInterests": ["string"],
    "budgetAdvice": "string (in Burmese)",
    "bestPostingTimeMm": "string (in Burmese)",
    "conversionTipMm": "string (in Burmese)"
  }
}`;

  const userPayload = `Product Name: ${body.product_name}
Category/Niche: ${body.category || 'product'}
Sale Price: ${body.price || '45,000 Ks'} (Old Price: ${body.old_price || ''})
Promo Badge: ${body.promo_badge || 'HOT SALE'}
Shop Info: ${body.shop_info || ''}
Campaign Goal: ${body.campaign_goal || 'CB Direct Orders'}
Target Audience: ${body.target_audience || 'Myanmar Nationwide'}
Daily Boost Budget: ${body.budget_tier || '$15/Day'}
Seller Custom Intention: ${body.custom_intention || ''}
Selling Points: ${Array.isArray(body.selling_points) ? body.selling_points.join(', ') : ''}`;

  if (openRouterKey) {
    for (const modelId of preferredModels) {
      try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${openRouterKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://showcaremyanmar.com',
            'X-Title': 'SHOW AI Commercial Product Ad Pipeline'
          },
          body: JSON.stringify({
            model: modelId,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPayload }
            ],
            temperature: 0.6,
            response_format: { type: 'json_object' }
          }),
          signal: AbortSignal.timeout(18000)
        });

        if (response.ok) {
          const data = await response.json();
          const rawContent = data?.choices?.[0]?.message?.content?.trim() || '';
          const cleanedJson = rawContent.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
          const parsed = JSON.parse(cleanedJson);
          if (parsed && parsed.promoPost && parsed.tiktokScript) {
            const defaults = buildDeterministicMyanmarCopy(body);
            return res.json({
              success: true,
              promoPost: parsed.promoPost,
              storyPost: parsed.storyPost || defaults.storyPost,
              tiktokScript: parsed.tiktokScript,
              autoReply: parsed.autoReply || defaults.autoReply,
              boostingStrategy: parsed.boostingStrategy || defaults.boostingStrategy,
              provider: `OpenRouter (${modelId})`,
              execution_time_ms: Date.now() - startTime
            } as GenerateCopyResponse);
          }
        }
      } catch (err: any) {
        console.warn(`[CommercialAdPipeline] OpenRouter (${modelId}) notice:`, err?.message || err);
      }
    }
  }

  // Fallback to Direct Google Gemini if OpenRouter is unreachable or not configured
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey && geminiKey.trim()) {
    try {
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey.trim()}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${systemPrompt}\n\nTask User Specifications:\n${userPayload}` }] }],
            generationConfig: { responseMimeType: 'application/json' }
          }),
          signal: AbortSignal.timeout(15000)
        }
      );
      if (geminiRes.ok) {
        const geminiData = await geminiRes.json();
        const rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
        const cleanedJson = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
        const parsed = JSON.parse(cleanedJson);
        if (parsed && parsed.promoPost && parsed.tiktokScript) {
          const defaults = buildDeterministicMyanmarCopy(body);
          return res.json({
            success: true,
            promoPost: parsed.promoPost,
            storyPost: parsed.storyPost || defaults.storyPost,
            tiktokScript: parsed.tiktokScript,
            autoReply: parsed.autoReply || defaults.autoReply,
            boostingStrategy: parsed.boostingStrategy || defaults.boostingStrategy,
            provider: 'Google Gemini 2.5 Flash',
            execution_time_ms: Date.now() - startTime
          } as GenerateCopyResponse);
        }
      }
    } catch (geminiErr: any) {
      console.warn('[CommercialAdPipeline] Gemini copy generation notice:', geminiErr?.message || geminiErr);
    }
  }

  // Deterministic High-Conversion Burmese Fallback
  const fallbackCopy = buildDeterministicMyanmarCopy(body);
  return res.json({
    success: true,
    ...fallbackCopy,
    provider: 'SHOW AI Myanmar Copywriting Engine',
    execution_time_ms: Date.now() - startTime
  } as GenerateCopyResponse);
}
