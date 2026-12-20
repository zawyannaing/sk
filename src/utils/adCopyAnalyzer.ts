/**
 * Zero-cost live Facebook Ad & Myanmar Copywriting Quality Analyzer.
 * Checks above-the-fold hook length, natural spoken Burmese vs robotic literary endings,
 * emoji spam, and conversion essentials (Price, Trust Proof, CTA).
 */

export interface CopyAnalysisResult {
  score: number; // 0 - 100
  hookLength: number;
  hookFitsAboveFold: boolean;
  stiffWordsFound: string[];
  emojiCount: number;
  hasEmojiSpam: boolean;
  hasPrice: boolean;
  hasTrust: boolean;
  hasCta: boolean;
  wordCount: number;
  checks: Array<{
    id: string;
    label: string;
    ok: boolean;
    hint: string;
  }>;
}

const STIFF_LITERARY_WORDS = [
  'ဖြစ်ပါသည်',
  'ပါသည်',
  '၎င်း',
  'ဤသို့ဖြင့်',
  'အထူးပင်',
  'ဖြစ်ကြောင်း',
  'ပြုလုပ်နိုင်ပါသည်',
  'ဝယ်ယူနိုင်ပါသည်',
  '၍',
  '၌'
];

export function analyzeBurmeseAdCopy(text: string, expectedPrice?: string): CopyAnalysisResult {
  const clean = (text || '').trim();
  if (!clean) {
    return {
      score: 0,
      hookLength: 0,
      hookFitsAboveFold: false,
      stiffWordsFound: [],
      emojiCount: 0,
      hasEmojiSpam: false,
      hasPrice: false,
      hasTrust: false,
      hasCta: false,
      wordCount: 0,
      checks: []
    };
  }

  const lines = clean.split('\n').map(l => l.trim()).filter(Boolean);
  const firstTwoLines = lines.slice(0, 2).join(' ');
  const hookLength = Array.from(firstTwoLines).length;
  const hookFitsAboveFold = hookLength >= 12 && hookLength <= 125;

  const stiffWordsFound = STIFF_LITERARY_WORDS.filter(w => clean.includes(w));

  const emojiMatches = clean.match(/\p{Extended_Pictographic}/gu) || [];
  const emojiCount = emojiMatches.length;
  const hasEmojiSpam = emojiCount > 7;

  const hasPrice =
    Boolean(expectedPrice && expectedPrice.trim() && clean.includes(expectedPrice.trim().replace(/\s*MMK/i, ''))) ||
    /(\d[\d,]{2,}|[၀-၉][၀-၉,]{2,})\s*(mmk|ks|ကျပ်|သောင်း|ထောင်)/i.test(clean) ||
    /ဈေးနှုန်း|လျှော့ဈေး|promo|discount|%\s*off/i.test(clean);

  const hasTrust =
    /cod|ဖွင့်စစ်|မူရင်း|အာမခံ|အစစ်|ပြန်လဲ|အခမဲ့|free\s*deli|delivery|ပို့ဆောင်/i.test(clean);

  const hasCta =
    /inbox|messenger|\bcb\b|comment|ဖုန်း|viber|မှာယူ|ဆက်သွယ်|09[-\s]?\d/i.test(clean);

  let score = 100;
  if (!hookFitsAboveFold) score -= 18;
  if (stiffWordsFound.length > 0) score -= Math.min(25, stiffWordsFound.length * 10);
  if (hasEmojiSpam) score -= 12;
  if (!hasPrice) score -= 15;
  if (!hasTrust) score -= 15;
  if (!hasCta) score -= 15;
  score = Math.max(15, Math.min(100, score));

  const checks = [
    {
      id: 'hook',
      label: hookFitsAboveFold ? `FB Hook (${hookLength} chars)` : `Hook too long (${hookLength} chars)`,
      ok: hookFitsAboveFold,
      hint: hookFitsAboveFold
        ? 'Fits cleanly above Facebook "...See more" cutoff'
        : 'Keep first 2 lines under 125 chars so mobile scrollers read the hook'
    },
    {
      id: 'spoken',
      label: stiffWordsFound.length === 0 ? 'Natural Spoken Burmese' : `Stiff words (${stiffWordsFound.slice(0, 2).join(', ')})`,
      ok: stiffWordsFound.length === 0,
      hint: stiffWordsFound.length === 0
        ? 'Sounds natural and conversational'
        : 'Click "Spoken Burmese" polish button to fix robotic book-style endings'
    },
    {
      id: 'price',
      label: hasPrice ? 'Price / Offer' : 'Missing Price',
      ok: hasPrice,
      hint: 'Clear price or promo offer reduces tire-kicker messages'
    },
    {
      id: 'trust',
      label: hasTrust ? 'Trust Proof' : 'Missing Trust Proof',
      ok: hasTrust,
      hint: 'Add COD / 100% Authentic / Free Delivery to remove scam fear'
    },
    {
      id: 'cta',
      label: hasCta ? 'Clear CTA' : 'Missing Order CTA',
      ok: hasCta,
      hint: 'Tell buyers clearly to message CB / Inbox / Phone'
    }
  ];

  return {
    score,
    hookLength,
    hookFitsAboveFold,
    stiffWordsFound,
    emojiCount,
    hasEmojiSpam,
    hasPrice,
    hasTrust,
    hasCta,
    wordCount: clean.split(/\s+/).filter(Boolean).length,
    checks
  };
}
