/**
 * Editorial Graphic Design Poster Renderer (HTML5 Canvas 2x HD)
 * Dynamic bottom-up layout calculation guarantees:
 * - Zero text/chip overlap
 * - Zero empty dead voids when optional fields (price, contact, chips) are omitted
 * - Crisp Noto Sans Myanmar Unicode typography at 1080px HD
 */

export type PosterTemplateId =
  | 'behance_floating'
  | 'luxury_magazine'
  | 'glass_minimal'
  | 'flash_promo'
  | 'feature_callout'
  | 'story_safe';

export interface PosterTemplateMeta {
  id: PosterTemplateId;
  name: string;
  nameMm: string;
  badge: string;
  desc: string;
  negativeSpaceCue: string;
}

export interface BrandPaletteOption {
  id: string;
  label: string;
  primary: string;
  accent: string;
  inkOnPrimary: string;
}

export interface PosterRenderOptions {
  templateId: PosterTemplateId;
  imageSrc: string;
  aspectRatio: string; // '4:5' | '1:1' | '9:16'
  headline: string;
  subHeadline?: string;
  promoTag?: string;
  priceMmk?: string;
  oldPriceMmk?: string;
  shopName?: string;
  contactLine?: string;
  benefitChips?: string[];
  trustLine?: string;
  logoDataUrl?: string | null;
  primaryColor: string;
  accentColor: string;
  inkOnPrimary?: string;
  showOverlay: boolean;
}

export const POSTER_TEMPLATES: PosterTemplateMeta[] = [
  {
    id: 'behance_floating',
    name: 'Behance Floating',
    nameMm: '3D Floating ဒီဇိုင်း',
    badge: 'Agency',
    desc: 'Zero heavy boxes — full-bleed 3D poster with shadowed top headline, tilted % OFF sticker & floating price pill',
    negativeSpaceCue:
      'Behance 3D commercial poster layout: hero product dynamically floating or angled in the center 55% with dramatic 3D splashes/lighting; keep the top 20% and bottom 16% clean vibrant radial-glow negative space for floating designer typography and stickers.'
  },
  {
    id: 'luxury_magazine',
    name: 'Luxury Editorial',
    nameMm: 'မဂ္ဂဇင်း Luxury',
    badge: 'Editorial',
    desc: 'Full-bleed studio visual with feathered editorial vignette, subtle gold rule & floating typography',
    negativeSpaceCue:
      'Compose as an editorial luxury campaign poster with the hero product sculpted in dramatic natural studio light in the upper-center 62%, with rich uncluttered moody-soft negative space at the bottom 25%.'
  },
  {
    id: 'glass_minimal',
    name: 'Minimalist Card',
    nameMm: 'သန့်ရှင်း Minimal',
    badge: 'Clean',
    desc: 'Airy full-bleed photo with a compact floating white card that auto-sizes cleanly to your text',
    negativeSpaceCue:
      'High-key clean commercial studio composition with the hero product centered slightly above middle and generous bright open negative space along the lower 26%.'
  },
  {
    id: 'flash_promo',
    name: 'Promo Offer',
    nameMm: 'လျှော့ဈေး Promo',
    badge: 'Conversion',
    desc: 'Sharp corner promo tag + compact floating discount card (old vs sale price + % OFF)',
    negativeSpaceCue:
      'Dynamic commercial ad composition with subtle lighting accents, placing the hero product cleanly centered-right with clean upper-left and lower 24% space.'
  },
  {
    id: 'feature_callout',
    name: 'Feature Callout',
    nameMm: 'အားသာချက် Callout',
    badge: 'Detail',
    desc: 'Clean numbered feature pills floating beside the product + sleek bottom title strip',
    negativeSpaceCue:
      'Frame hero product cleanly on the left 58% of the composition with generous uncluttered studio space on the right side for 3 minimalist callout pills.'
  },
  {
    id: 'story_safe',
    name: 'Story / TikTok',
    nameMm: 'Story / TikTok Safe',
    badge: '9:16 Safe',
    desc: 'Respects top 14% & bottom 20% TikTok/FB Story UI safe zones with compact floating offer card',
    negativeSpaceCue:
      'Vertical 9:16 commercial composition keeping the hero product centered in the middle third with clean open margins above and below.'
  }
];

export const BRAND_PALETTES: BrandPaletteOption[] = [
  { id: 'obsidian_gold', label: 'Noir & Gold', primary: '#16181d', accent: '#d4a853', inkOnPrimary: '#ffffff' },
  { id: 'bitbucket_blue', label: 'Royal Blue', primary: '#1868db', accent: '#93c5fd', inkOnPrimary: '#ffffff' },
  { id: 'rose_atelier', label: 'Rose Velvet', primary: '#8c2442', accent: '#f3c6d3', inkOnPrimary: '#ffffff' },
  { id: 'emerald_botanical', label: 'Botanical', primary: '#145343', accent: '#d4b475', inkOnPrimary: '#ffffff' },
  { id: 'crimson_flash', label: 'Promo Red', primary: '#b91c1c', accent: '#fcd34d', inkOnPrimary: '#ffffff' },
  { id: 'espresso_warm', label: 'Warm Espresso', primary: '#3d2b22', accent: '#dfb17e', inkOnPrimary: '#ffffff' }
];

export function getTemplateMeta(id: PosterTemplateId): PosterTemplateMeta {
  return POSTER_TEMPLATES.find(t => t.id === id) || POSTER_TEMPLATES[0];
}

export function parsePriceNumber(raw?: string): number | null {
  if (!raw) return null;
  const myanmarDigits: Record<string, string> = {
    '၀': '0', '၁': '1', '၂': '2', '၃': '3', '၄': '4',
    '၅': '5', '၆': '6', '၇': '7', '၈': '8', '၉': '9'
  };
  const normalized = raw.replace(/[၀-၉]/g, ch => myanmarDigits[ch] || ch).replace(/[^\d.]/g, '');
  const n = Number(normalized);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function computeDiscountPercent(oldPrice?: string, promoPrice?: string): number | null {
  const oldN = parsePriceNumber(oldPrice);
  const newN = parsePriceNumber(promoPrice);
  if (!oldN || !newN || oldN <= newN) return null;
  const pct = Math.round(((oldN - newN) / oldN) * 100);
  return pct >= 3 && pct <= 95 ? pct : null;
}

export function getCanvasDimensions(aspectRatio: string): { width: number; height: number } {
  if (aspectRatio === '1:1') return { width: 1080, height: 1080 };
  if (aspectRatio === '9:16') return { width: 1080, height: 1920 };
  return { width: 1080, height: 1350 };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image load failed'));
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const iw = img.naturalWidth || img.width || dw;
  const ih = img.naturalHeight || img.height || dh;
  const scale = Math.max(dw / iw, dh / ih);
  const sw = dw / scale;
  const sh = dh / scale;
  const sx = (iw - sw) / 2;
  const sy = (ih - sh) / 2;
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const clean = text.trim();
  if (!clean) return [];
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else if (!current) {
      let chunk = '';
      for (const ch of Array.from(word)) {
        if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
          if (lines.length < maxLines) lines.push(chunk);
          chunk = ch;
          if (lines.length >= maxLines) break;
        } else {
          chunk += ch;
        }
      }
      current = chunk;
    } else {
      if (lines.length < maxLines) lines.push(current);
      current = word;
    }
    if (lines.length >= maxLines) break;
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

function drawTopBrandBadge(
  ctx: CanvasRenderingContext2D,
  logoImg: HTMLImageElement | null,
  shopName: string,
  x: number,
  y: number,
  lightSurface: boolean
) {
  if (logoImg) {
    const maxH = 56;
    const maxW = 190;
    const ratio = Math.min(maxW / (logoImg.naturalWidth || 100), maxH / (logoImg.naturalHeight || 100));
    const lw = Math.round((logoImg.naturalWidth || 100) * ratio);
    const lh = Math.round((logoImg.naturalHeight || 100) * ratio);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.12)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 4;
    roundRectPath(ctx, x, y, lw + 28, lh + 18, 12);
    ctx.fillStyle = lightSurface ? 'rgba(255,255,255,0.92)' : 'rgba(16,18,22,0.65)';
    ctx.fill();
    ctx.restore();
    ctx.drawImage(logoImg, x + 14, y + 9, lw, lh);
    return;
  }

  const label = shopName.trim();
  if (!label || label.toLowerCase() === 'my yangon shop') return;

  ctx.font = '700 20px "Plus Jakarta Sans", "Noto Sans Myanmar", sans-serif';
  const display = label.toUpperCase();
  const tw = Math.min(380, ctx.measureText(display).width);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.10)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 3;
  roundRectPath(ctx, x, y, tw + 34, 44, 999);
  ctx.fillStyle = lightSurface ? 'rgba(255,255,255,0.90)' : 'rgba(16,18,22,0.62)';
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = lightSurface ? 'rgba(16,18,22,0.08)' : 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = lightSurface ? '#101214' : '#ffffff';
  ctx.textBaseline = 'middle';
  ctx.fillText(display, x + 17, y + 22, 380);
  ctx.textBaseline = 'alphabetic';
}

function drawTopPromoPill(
  ctx: CanvasRenderingContext2D,
  text: string,
  rightX: number,
  y: number,
  bgColor: string,
  inkColor = '#ffffff'
) {
  if (!text) return;
  ctx.font = '800 20px "Plus Jakarta Sans", "Noto Sans Myanmar", sans-serif';
  const tw = Math.min(320, ctx.measureText(text).width);
  const w = tw + 34;
  const h = 44;
  const x = rightX - w;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.18)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  roundRectPath(ctx, x, y, w, h, 999);
  ctx.fillStyle = bgColor;
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = inkColor;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 17, y + h / 2 + 1, 320);
  ctx.textBaseline = 'alphabetic';
}

/** Draws clean spaced benefit chips using TOP coordinates (never overlaps text above or below!) */
function drawBenefitChipsTop(
  ctx: CanvasRenderingContext2D,
  chips: string[],
  startX: number,
  topY: number,
  maxWidth: number,
  bgColor: string,
  borderColor: string,
  textColor: string,
  fontSize = 20
): number {
  const clean = chips.map(c => c.trim()).filter(Boolean).slice(0, 3);
  if (clean.length === 0) return 0;

  ctx.font = `600 ${fontSize}px "Noto Sans Myanmar", "Inter", sans-serif`;
  let cx = startX;
  const chipH = fontSize + 20;
  let drawn = 0;

  for (const chip of clean) {
    const label = `✓ ${chip}`;
    const w = Math.min(ctx.measureText(label).width + 28, maxWidth);
    if (cx + w > startX + maxWidth) break;
    roundRectPath(ctx, cx, topY, w, chipH, 999);
    ctx.fillStyle = bgColor;
    ctx.fill();
    if (borderColor) {
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.fillStyle = textColor;
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx + 14, topY + chipH / 2 + 1, w - 20);
    ctx.textBaseline = 'alphabetic';
    cx += w + 10;
    drawn++;
  }
  return drawn > 0 ? chipH : 0;
}

/** Draws price + optional strikethrough oldPrice at exact TOP coordinate */
function drawPriceRowTop(
  ctx: CanvasRenderingContext2D,
  price: string,
  oldPrice: string,
  x: number,
  topY: number,
  priceColor: string,
  oldColor: string,
  strikeColor: string,
  fontSize = 42
): number {
  if (!price) return 0;
  ctx.textBaseline = 'top';
  ctx.fillStyle = priceColor;
  ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", "Noto Sans Myanmar", sans-serif`;
  ctx.fillText(price, x, topY);
  const pw = ctx.measureText(price).width;

  if (oldPrice) {
    const oldSize = Math.round(fontSize * 0.6);
    const ox = x + pw + 18;
    const oy = topY + Math.round((fontSize - oldSize) * 0.52);
    ctx.fillStyle = oldColor;
    ctx.font = `600 ${oldSize}px "Plus Jakarta Sans", "Noto Sans Myanmar", sans-serif`;
    ctx.fillText(oldPrice, ox, oy);
    const ow = ctx.measureText(oldPrice).width;
    ctx.strokeStyle = strikeColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(ox - 3, oy + oldSize * 0.56);
    ctx.lineTo(ox + ow + 3, oy + oldSize * 0.56);
    ctx.stroke();
  }
  ctx.textBaseline = 'alphabetic';
  return fontSize + 6;
}

/** Draws wrapped headline starting at exact TOP coordinate; returns total height consumed */
function drawHeadlineTop(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  x: number,
  topY: number,
  fontSize: number,
  lineHeight: number,
  color: string
): number {
  if (lines.length === 0) return 0;
  ctx.textBaseline = 'top';
  ctx.fillStyle = color;
  ctx.font = `800 ${fontSize}px "Noto Sans Myanmar", "Plus Jakarta Sans", sans-serif`;
  lines.forEach((line, i) => {
    ctx.fillText(line, x, topY + i * lineHeight);
  });
  ctx.textBaseline = 'alphabetic';
  return lines.length * lineHeight;
}

export async function renderAdPosterDataUrl(opts: PosterRenderOptions): Promise<string> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font wait errors
    }
  }

  const { width: W, height: H } = getCanvasDimensions(opts.aspectRatio);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');

  const [heroImg, logoImg] = await Promise.all([
    loadImage(opts.imageSrc),
    opts.logoDataUrl ? loadImage(opts.logoDataUrl).catch(() => null) : Promise.resolve(null)
  ]);

  if (!opts.showOverlay) {
    drawCoverImage(ctx, heroImg, 0, 0, W, H);
    return canvas.toDataURL('image/png');
  }

  const primary = opts.primaryColor || '#16181d';
  const accent = opts.accentColor || '#d4a853';
  const inkOnPrimary = opts.inkOnPrimary || '#ffffff';
  const headline = (opts.headline || '').trim();
  const price = (opts.priceMmk || '').trim();
  const oldPrice = (opts.oldPriceMmk || '').trim();
  const shop = (opts.shopName || '').trim();
  const contact = (opts.contactLine || '').trim();
  const trust = (opts.trustLine || '').trim();
  const chips = (opts.benefitChips || []).map(c => c.trim()).filter(Boolean).slice(0, 3);
  const discountPct = computeDiscountPercent(oldPrice, price);
  const promoBadgeText = (opts.promoTag || '').trim() || (discountPct ? `-${discountPct}% OFF` : '');
  const pad = 54;
  const hasAnyBottomContent = Boolean(headline || price || contact || chips.length > 0);

  // =========================================================================
  // TEMPLATE 0: BEHANCE FLOATING LAYER (Zero Clunky Boxes — Pure Agency Graphic Style!)
  // =========================================================================
  if (opts.templateId === 'behance_floating') {
    drawCoverImage(ctx, heroImg, 0, 0, W, H);

    // Subtle feathered top & bottom studio contrast gradients so floating white typography stays razor-sharp
    const topGrad = ctx.createLinearGradient(0, 0, 0, Math.round(H * 0.30));
    topGrad.addColorStop(0, 'rgba(10,12,18,0.62)');
    topGrad.addColorStop(0.55, 'rgba(10,12,18,0.22)');
    topGrad.addColorStop(1, 'rgba(10,12,18,0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, W, Math.round(H * 0.30));

    const botGrad = ctx.createLinearGradient(0, Math.round(H * 0.72), 0, H);
    botGrad.addColorStop(0, 'rgba(10,12,18,0)');
    botGrad.addColorStop(0.55, 'rgba(10,12,18,0.45)');
    botGrad.addColorStop(1, 'rgba(10,12,18,0.82)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, Math.round(H * 0.72), W, Math.round(H * 0.28));

    // Top-left brand / logo + bold shadowed Burmese display headline (NO heavy rectangle!)
    drawTopBrandBadge(ctx, logoImg, shop, pad, 42, false);

    if (headline) {
      const headFont = 52;
      const headLineH = 66;
      const headMaxW = promoBadgeText ? W - pad * 2 - 190 : W - pad * 2;
      ctx.font = `900 ${headFont}px "Noto Sans Myanmar", "Plus Jakarta Sans", sans-serif`;
      const lines = wrapText(ctx, headline, headMaxW, 2);
      const startY = logoImg || (shop && shop.toLowerCase() !== 'my yangon shop') ? 112 : 52;

      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.52)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 6;
      drawHeadlineTop(ctx, lines, pad, startY, headFont, headLineH, '#ffffff');
      ctx.restore();
    }

    // Floating tilted agency circular starburst/sticker badge (-X% OFF or Promo Tag)
    if (promoBadgeText) {
      const cx = W - pad - 74;
      const cy = 122;
      const radius = 72;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.14); // dynamic -8 deg agency tilt
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 8;

      // Subtle scalloped/circle promo sticker
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = accent;
      ctx.stroke();

      ctx.fillStyle = inkOnPrimary;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (discountPct) {
        ctx.font = '900 38px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(`-${discountPct}%`, 0, -10);
        ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = accent;
        ctx.fillText('OFF NOW', 0, 22);
      } else {
        ctx.font = '800 20px "Noto Sans Myanmar", "Plus Jakarta Sans", sans-serif';
        const stickerLines = wrapText(ctx, promoBadgeText, radius * 1.65, 2);
        const lh = 26;
        stickerLines.forEach((sl, idx) => {
          ctx.fillText(sl, 0, (idx - (stickerLines.length - 1) / 2) * lh);
        });
      }
      ctx.restore();
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    }

    // Floating bottom benefit pills + sleek floating price/CTA pill row (no solid full-width bar!)
    let botY = H - 46;
    const hasOfferRow = Boolean(price || contact || trust);
    if (hasOfferRow) {
      const pillH = 68;
      botY -= pillH;

      // Floating price pill on bottom-left
      if (price) {
        ctx.font = '900 36px "Plus Jakarta Sans", "Noto Sans Myanmar", sans-serif';
        const pw = ctx.measureText(price).width;
        let ow = 0;
        if (oldPrice) {
          ctx.font = '600 22px "Plus Jakarta Sans", "Noto Sans Myanmar", sans-serif';
          ow = ctx.measureText(oldPrice).width + 18;
        }
        const boxW = Math.min(W - pad * 2, pw + ow + 52);
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.32)';
        ctx.shadowBlur = 22;
        ctx.shadowOffsetY = 6;
        roundRectPath(ctx, pad, botY, boxW, pillH, 999);
        ctx.fillStyle = 'rgba(255,255,255,0.96)';
        ctx.fill();
        ctx.restore();
        drawPriceRowTop(ctx, price, oldPrice, pad + 26, botY + 14, primary, '#6b7280', '#dc2626', 36);
      }

      // Floating Order / Trust CTA pill on bottom-right
      const rightLabel = contact || trust;
      if (rightLabel) {
        ctx.font = '700 21px "Noto Sans Myanmar", "Plus Jakarta Sans", sans-serif';
        const cw = Math.min(410, ctx.measureText(rightLabel).width + 46);
        const cx = price ? W - pad - cw : pad;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.28)';
        ctx.shadowBlur = 20;
        ctx.shadowOffsetY = 6;
        roundRectPath(ctx, cx, botY + 6, cw, pillH - 12, 999);
        ctx.fillStyle = primary;
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = inkOnPrimary;
        ctx.textBaseline = 'middle';
        ctx.fillText(rightLabel, cx + 23, botY + pillH / 2 + 1, cw - 34);
        ctx.textBaseline = 'alphabetic';
      }
      botY -= 16;
    }

    if (chips.length > 0) {
      botY -= 40;
      drawBenefitChipsTop(
        ctx,
        chips,
        pad,
        botY,
        W - pad * 2,
        'rgba(16,18,24,0.68)',
        'rgba(255,255,255,0.28)',
        '#ffffff',
        19
      );
    }

    return canvas.toDataURL('image/png');
  }

  // =========================================================================
  // TEMPLATE 1: LUXURY EDITORIAL (Full-bleed + soft feathered vignette, zero harsh boxes)
  // =========================================================================
  if (opts.templateId === 'luxury_magazine') {
    drawCoverImage(ctx, heroImg, 0, 0, W, H);

    // Subtle thin editorial frame inset
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(24, 24, W - 48, H - 48);

    drawTopBrandBadge(ctx, logoImg, shop, pad, 46, false);
    if (promoBadgeText) drawTopPromoPill(ctx, promoBadgeText, W - pad, 46, accent, '#101214');

    if (!hasAnyBottomContent) return canvas.toDataURL('image/png');

    // Measure exact content height dynamically so gradient & layout hug the text cleanly
    const headFont = 46;
    const headLineH = 62;
    ctx.font = `800 ${headFont}px "Noto Sans Myanmar", "Plus Jakarta Sans", sans-serif`;
    const headLines = wrapText(ctx, headline, W - pad * 2, 2);

    const chipsH = chips.length > 0 ? 40 : 0;
    const headH = headLines.length > 0 ? headLines.length * headLineH : 0;
    const priceH = price ? 50 : 0;
    const footerLine = [trust, contact].filter(Boolean).join('  ·  ');
    const footerH = footerLine ? 30 : 0;

    let contentH = 0;
    if (headH) contentH += 16 + headH; // accent bar + headline
    if (chipsH) contentH += (contentH ? 22 : 0) + chipsH;
    if (priceH) contentH += (contentH ? 24 : 0) + priceH;
    if (footerH) contentH += (contentH ? 18 : 0) + footerH;

    const gradTop = Math.max(Math.round(H * 0.42), H - contentH - 220);
    const botGrad = ctx.createLinearGradient(0, gradTop, 0, H);
    botGrad.addColorStop(0, 'rgba(12,14,18,0)');
    botGrad.addColorStop(0.45, 'rgba(12,14,18,0.68)');
    botGrad.addColorStop(1, 'rgba(12,14,18,0.92)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, gradTop, W, H - gradTop);

    let y = H - 56 - contentH;
    if (headLines.length > 0) {
      ctx.fillStyle = accent;
      ctx.fillRect(pad, y, 72, 4);
      y += 16;
      y += drawHeadlineTop(ctx, headLines, pad, y, headFont, headLineH, '#ffffff');
    }
    if (chips.length > 0) {
      if (headLines.length > 0) y += 22;
      y += drawBenefitChipsTop(
        ctx,
        chips,
        pad,
        y,
        W - pad * 2,
        'rgba(255,255,255,0.14)',
        'rgba(255,255,255,0.26)',
        '#ffffff',
        20
      );
    }
    if (price) {
      y += 24;
      y += drawPriceRowTop(ctx, price, oldPrice, pad, y, '#ffffff', 'rgba(255,255,255,0.62)', accent, 44);
    }
    if (footerLine) {
      y += 18;
      ctx.textBaseline = 'top';
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      ctx.font = '500 22px "Noto Sans Myanmar", "Inter", sans-serif';
      ctx.fillText(footerLine, pad, y, W - pad * 2);
      ctx.textBaseline = 'alphabetic';
    }

    return canvas.toDataURL('image/png');
  }

  // =========================================================================
  // TEMPLATE 2: MINIMALIST FLOATING GLASS CARD (Auto-Sized, Zero Dead Void)
  // =========================================================================
  if (opts.templateId === 'glass_minimal') {
    drawCoverImage(ctx, heroImg, 0, 0, W, H);
    drawTopBrandBadge(ctx, logoImg, shop, pad, 44, true);
    if (promoBadgeText) drawTopPromoPill(ctx, promoBadgeText, W - pad, 44, primary, inkOnPrimary);

    if (!hasAnyBottomContent) return canvas.toDataURL('image/png');

    const cardPadX = 36;
    const cardPadY = 32;
    const iw = W - pad * 2 - cardPadX * 2;
    const headFont = 38;
    const headLineH = 52;
    ctx.font = `800 ${headFont}px "Noto Sans Myanmar", "Plus Jakarta Sans", sans-serif`;
    const headLines = wrapText(ctx, headline, iw, 2);

    const chipsH = chips.length > 0 ? 38 : 0;
    const headH = headLines.length * headLineH;
    const hasFooterRow = Boolean(price || contact);
    const footerH = hasFooterRow ? 54 : 0;

    let innerH = 0;
    if (chipsH) innerH += chipsH;
    if (headH) innerH += (innerH ? 18 : 0) + headH;
    if (footerH) innerH += (innerH ? 24 : 0) + 18 + footerH; // divider + row

    const cardH = innerH + cardPadY * 2;
    const cardY = H - 44 - cardH;

    ctx.save();
    ctx.shadowColor = 'rgba(16,18,24,0.18)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 10;
    roundRectPath(ctx, pad, cardY, W - pad * 2, cardH, 24);
    ctx.fillStyle = 'rgba(255,255,255,0.93)';
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.98)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const ix = pad + cardPadX;
    let y = cardY + cardPadY;

    if (chips.length > 0) {
      y += drawBenefitChipsTop(ctx, chips, ix, y, iw, '#f1f5f9', '#e2e8f0', '#1e293b', 19);
    }
    if (headLines.length > 0) {
      if (chips.length > 0) y += 18;
      y += drawHeadlineTop(ctx, headLines, ix, y, headFont, headLineH, '#101214');
    }
    if (hasFooterRow) {
      if (y > cardY + cardPadY) {
        y += 18;
        ctx.fillStyle = '#e5e7eb';
        ctx.fillRect(ix, y, iw, 1.5);
        y += 20;
      }
      if (price) {
        drawPriceRowTop(ctx, price, oldPrice, ix, y + 4, '#101214', '#6b7280', '#9ca3af', 36);
      }
      if (contact) {
        ctx.font = '700 20px "Noto Sans Myanmar", "Plus Jakarta Sans", sans-serif';
        const cw = Math.min(340, ctx.measureText(contact).width + 36);
        const cx = price ? W - pad - cardPadX - cw : ix;
        roundRectPath(ctx, cx, y, cw, 46, 999);
        ctx.fillStyle = primary;
        ctx.fill();
        ctx.fillStyle = inkOnPrimary;
        ctx.textBaseline = 'middle';
        ctx.fillText(contact, cx + 18, y + 24, cw - 28);
        ctx.textBaseline = 'alphabetic';
      }
    }

    return canvas.toDataURL('image/png');
  }

  // =========================================================================
  // TEMPLATE 3: PROMO OFFER (Compact Discount Card + Corner Ribbon)
  // =========================================================================
  if (opts.templateId === 'flash_promo') {
    drawCoverImage(ctx, heroImg, 0, 0, W, H);

    const ribbon = promoBadgeText || 'SPECIAL OFFER';
    ctx.font = '800 22px "Plus Jakarta Sans", "Noto Sans Myanmar", sans-serif';
    const rw = Math.min(380, ctx.measureText(ribbon).width + 58);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.22)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 5;
    roundRectPath(ctx, pad, 42, rw, 52, 12);
    ctx.fillStyle = primary;
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = accent;
    ctx.fillRect(pad, 42, 8, 52);
    ctx.fillStyle = inkOnPrimary;
    ctx.textBaseline = 'middle';
    ctx.fillText(ribbon, pad + 24, 69, rw - 32);
    ctx.textBaseline = 'alphabetic';

    if (logoImg) {
      drawTopBrandBadge(ctx, logoImg, shop, W - pad - 180, 38, true);
    }

    if (!hasAnyBottomContent) return canvas.toDataURL('image/png');

    const cardPadX = 34;
    const cardPadY = 28;
    const iw = W - pad * 2 - cardPadX * 2;
    const headFont = 38;
    const headLineH = 50;
    ctx.font = `800 ${headFont}px "Noto Sans Myanmar", "Plus Jakarta Sans", sans-serif`;
    const headLines = wrapText(ctx, headline, iw, 2);

    const headH = headLines.length * headLineH;
    const priceH = price ? 50 : 0;
    const stripText = [trust, contact].filter(Boolean).join('  ·  ');
    const stripH = stripText ? 48 : 0;

    let innerH = 0;
    if (headH) innerH += headH;
    if (priceH) innerH += (innerH ? 18 : 0) + priceH;
    if (stripH) innerH += (innerH ? 20 : 0) + stripH;

    const cardH = innerH + cardPadY * 2;
    const cardY = H - 42 - cardH;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 10;
    roundRectPath(ctx, pad, cardY, W - pad * 2, cardH, 22);
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = primary;
    ctx.lineWidth = 3;
    ctx.stroke();

    const ix = pad + cardPadX;
    let y = cardY + cardPadY;

    if (headLines.length > 0) {
      y += drawHeadlineTop(ctx, headLines, ix, y, headFont, headLineH, '#101214');
    }
    if (price) {
      if (headLines.length > 0) y += 18;
      const rowY = y;
      y += drawPriceRowTop(ctx, price, oldPrice, ix, rowY, primary, '#6b7280', '#dc2626', 44);
      if (discountPct) {
        drawTopPromoPill(ctx, `SAVE ${discountPct}%`, W - pad - cardPadX, rowY + 2, primary, inkOnPrimary);
      }
    }
    if (stripText) {
      y += 18;
      roundRectPath(ctx, ix, y, iw, 44, 10);
      ctx.fillStyle = '#f3f4f6';
      ctx.fill();
      ctx.fillStyle = '#292a2e';
      ctx.font = '600 20px "Noto Sans Myanmar", "Inter", sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillText(stripText, ix + 16, y + 23, iw - 32);
      ctx.textBaseline = 'alphabetic';
    }

    return canvas.toDataURL('image/png');
  }

  // =========================================================================
  // TEMPLATE 5: FEATURE CALLOUT (Right Floating Pills + Clean Bottom Strip)
  // =========================================================================
  if (opts.templateId === 'feature_callout') {
    drawCoverImage(ctx, heroImg, 0, 0, W, H);
    drawTopBrandBadge(ctx, logoImg, shop, pad, 44, true);

    if (chips.length > 0) {
      const pillW = 350;
      const pillH = 66;
      let py = Math.round(H * 0.18);
      chips.forEach((item, idx) => {
        const px = W - pad - pillW;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.14)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 4;
        roundRectPath(ctx, px, py, pillW, pillH, 16);
        ctx.fillStyle = 'rgba(255,255,255,0.93)';
        ctx.fill();
        ctx.restore();

        ctx.beginPath();
        ctx.arc(px + 32, py + pillH / 2, 16, 0, Math.PI * 2);
        ctx.fillStyle = primary;
        ctx.fill();
        ctx.fillStyle = inkOnPrimary;
        ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(idx + 1), px + 32, py + pillH / 2 + 1);
        ctx.textAlign = 'left';

        ctx.fillStyle = '#101214';
        ctx.font = '700 21px "Noto Sans Myanmar", "Inter", sans-serif';
        ctx.fillText(item, px + 60, py + pillH / 2 + 1, pillW - 76);
        ctx.textBaseline = 'alphabetic';
        py += pillH + 14;
      });
    }

    if (!headline && !price && !contact) return canvas.toDataURL('image/png');

    const gradH = 260;
    const grad = ctx.createLinearGradient(0, H - gradH, 0, H);
    grad.addColorStop(0, 'rgba(14,16,20,0)');
    grad.addColorStop(0.45, 'rgba(14,16,20,0.78)');
    grad.addColorStop(1, 'rgba(14,16,20,0.94)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, H - gradH, W, gradH);

    let y = H - 52;
    const metaRow = [price, oldPrice ? `(မူလ ${oldPrice})` : '', contact].filter(Boolean).join('  ·  ');
    if (metaRow) {
      y -= 32;
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#e9f2fe';
      ctx.font = '700 26px "Plus Jakarta Sans", "Noto Sans Myanmar", sans-serif';
      ctx.fillText(metaRow, pad, y, W - pad * 2);
      ctx.textBaseline = 'alphabetic';
      y -= 16;
    }
    if (headline) {
      ctx.font = '800 42px "Noto Sans Myanmar", "Plus Jakarta Sans", sans-serif';
      const lines = wrapText(ctx, headline, W - pad * 2, 2);
      const lh = 54;
      drawHeadlineTop(ctx, lines, pad, y - lines.length * lh, 42, lh, '#ffffff');
    }

    return canvas.toDataURL('image/png');
  }

  // =========================================================================
  // TEMPLATE 6: 9:16 STORY / TIKTOK SAFE-ZONE
  // =========================================================================
  drawCoverImage(ctx, heroImg, 0, 0, W, H);
  const safeTop = Math.round(H * 0.14);
  const safeBottom = Math.round(H * 0.20);

  drawTopBrandBadge(ctx, logoImg, shop, pad, safeTop, false);
  if (promoBadgeText) drawTopPromoPill(ctx, promoBadgeText, W - pad, safeTop, primary, inkOnPrimary);

  if (!hasAnyBottomContent) return canvas.toDataURL('image/png');

  const cardPadX = 34;
  const cardPadY = 28;
  const iw = W - pad * 2 - cardPadX * 2;
  const headFont = 40;
  const headLineH = 54;
  ctx.font = `800 ${headFont}px "Noto Sans Myanmar", "Plus Jakarta Sans", sans-serif`;
  const headLines = wrapText(ctx, headline, iw, 2);

  const headH = headLines.length * headLineH;
  const chipsH = chips.length > 0 ? 38 : 0;
  const hasFooter = Boolean(price || contact);
  const footerH = hasFooter ? 50 : 0;

  let innerH = 0;
  if (headH) innerH += headH;
  if (chipsH) innerH += (innerH ? 18 : 0) + chipsH;
  if (footerH) innerH += (innerH ? 22 : 0) + footerH;

  const cardH = innerH + cardPadY * 2;
  const cardY = H - safeBottom - cardH;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 10;
  roundRectPath(ctx, pad, cardY, W - pad * 2, cardH, 24);
  ctx.fillStyle = 'rgba(16,18,22,0.88)';
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const ix = pad + cardPadX;
  let y = cardY + cardPadY;
  if (headLines.length > 0) {
    y += drawHeadlineTop(ctx, headLines, ix, y, headFont, headLineH, '#ffffff');
  }
  if (chips.length > 0) {
    if (headLines.length > 0) y += 18;
    y += drawBenefitChipsTop(
      ctx,
      chips,
      ix,
      y,
      iw,
      'rgba(255,255,255,0.12)',
      'rgba(255,255,255,0.24)',
      '#ffffff',
      19
    );
  }
  if (hasFooter) {
    if (y > cardY + cardPadY) y += 22;
    if (price) drawPriceRowTop(ctx, price, oldPrice, ix, y + 4, accent, 'rgba(255,255,255,0.58)', accent, 38);
    if (contact) {
      ctx.font = '700 20px "Noto Sans Myanmar", "Plus Jakarta Sans", sans-serif';
      const cw = Math.min(340, ctx.measureText(contact).width + 36);
      const cx = price ? W - pad - cardPadX - cw : ix;
      roundRectPath(ctx, cx, y, cw, 46, 999);
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.fillStyle = inkOnPrimary;
      ctx.textBaseline = 'middle';
      ctx.fillText(contact, cx + 18, y + 24, cw - 28);
      ctx.textBaseline = 'alphabetic';
    }
  }

  return canvas.toDataURL('image/png');
}
