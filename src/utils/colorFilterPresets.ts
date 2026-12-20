export interface ColorFilterPreset {
  id: string;
  label: string;
  labelMm: string;
  /** CSS filter string applied at 100% intensity */
  cssFilter: string;
  /** Subtle RGBA tint overlay for realistic film color cast */
  tintColor: string;
  /** Vignette strength (0 to 0.35) */
  vignette: number;
  /** Preview swatch gradient for clean filter cards */
  swatchColors: [string, string];
  /** Photography color-science cue injected into AI generation prompt */
  promptCue: string;
}

export const PHONE_COLOR_FILTERS: ColorFilterPreset[] = [
  {
    id: 'natural_raw',
    label: 'Original',
    labelMm: 'သဘာဝမူရင်း',
    cssFilter: 'none',
    tintColor: 'rgba(0,0,0,0)',
    vignette: 0,
    swatchColors: ['#f0f1f2', '#d2d5da'],
    promptCue: 'true-to-life natural color balance, accurate Southeast Asian skin tones, clean neutral whites, unretouched photographic fidelity'
  },
  {
    id: 'portra_warm',
    label: 'Portra Warm',
    labelMm: 'နွေးထွေး ဖလင်',
    cssFilter: 'contrast(1.06) saturate(1.12) sepia(0.14) brightness(1.03)',
    tintColor: 'rgba(255, 198, 128, 0.08)',
    vignette: 0.14,
    swatchColors: ['#f3d2a2', '#c88d55'],
    promptCue: 'Kodak Portra 400 warm film color science, golden honey highlights, flattering warm skin undertones, subtle organic 35mm grain'
  },
  {
    id: 'fuji_airy',
    label: 'Fuji Airy',
    labelMm: 'ကြည်လင် Pastel',
    cssFilter: 'brightness(1.07) contrast(0.96) saturate(1.05) hue-rotate(-4deg)',
    tintColor: 'rgba(205, 232, 240, 0.08)',
    vignette: 0.06,
    swatchColors: ['#e3f1f4', '#a7cad4'],
    promptCue: 'Fujifilm Pro 400H airy pastel film look, luminous clean highlights, delicate soft cyan-green foliage tones, refined editorial brightness'
  },
  {
    id: 'royal_gold',
    label: 'Royal Gold',
    labelMm: 'ရွှေရောင် မြန်မာ',
    cssFilter: 'contrast(1.1) saturate(1.18) sepia(0.22) brightness(1.02)',
    tintColor: 'rgba(245, 184, 65, 0.10)',
    vignette: 0.18,
    swatchColors: ['#f1c76e', '#9e6b21'],
    promptCue: 'rich Myanmar golden-hour amber and warm ivory color grading, gleaming gold-thread silk luminance, deep warm shadow richness'
  },
  {
    id: 'seoul_soft',
    label: 'Seoul Soft',
    labelMm: 'နူးညံ့ စတူဒီယို',
    cssFilter: 'brightness(1.08) contrast(0.92) saturate(0.94) sepia(0.06)',
    tintColor: 'rgba(255, 232, 238, 0.09)',
    vignette: 0.08,
    swatchColors: ['#f8e6ea', '#d6b4be'],
    promptCue: 'Korean luxury bridal studio color grading, creamy ivory skin luminance, gentle rose-ivory pastel highlights, low-contrast dreamy elegance'
  },
  {
    id: 'moody_cinema',
    label: 'Cinema Moody',
    labelMm: 'ရုပ်ရှင် အလင်းအမှောင်',
    cssFilter: 'contrast(1.18) saturate(0.92) brightness(0.94) hue-rotate(-6deg)',
    tintColor: 'rgba(26, 62, 82, 0.12)',
    vignette: 0.26,
    swatchColors: ['#4d6c7a', '#1b2b34'],
    promptCue: 'cinematic feature-film color grade, rich deep shadow contrast, subtle cool slate shadows balanced against warm skin highlights'
  },
  {
    id: 'vintage_35mm',
    label: 'Vintage 35mm',
    labelMm: 'ရှေးဟောင်း 35mm',
    cssFilter: 'contrast(0.95) sepia(0.28) saturate(0.88) brightness(1.02)',
    tintColor: 'rgba(218, 176, 122, 0.12)',
    vignette: 0.24,
    swatchColors: ['#d7be9b', '#7b6246'],
    promptCue: 'nostalgic analog 35mm vintage film aesthetic, soft lifted matte blacks, warm muted archival tones, delicate film grain'
  },
  {
    id: 'leica_bw',
    label: 'Leica B&W',
    labelMm: 'အဖြူအမည်း ဖလင်',
    cssFilter: 'grayscale(1) contrast(1.22) brightness(1.02)',
    tintColor: 'rgba(20, 20, 24, 0.04)',
    vignette: 0.22,
    swatchColors: ['#d0d2d6', '#222428'],
    promptCue: 'timeless Leica Monochrom black-and-white silver halide fine art photography, sculpted highlight roll-off, rich deep blacks'
  }
];

export function getColorFilterById(id: string): ColorFilterPreset {
  return PHONE_COLOR_FILTERS.find(f => f.id === id) || PHONE_COLOR_FILTERS[0];
}

/**
 * Build a blended CSS filter string scaled by intensity (0..100)
 */
export function buildBlendedCssFilter(preset: ColorFilterPreset, intensityPct: number): string {
  const t = Math.max(0, Math.min(100, intensityPct)) / 100;
  if (t <= 0.01 || preset.id === 'natural_raw' || preset.cssFilter === 'none') return 'none';

  // Interpolate each CSS filter function toward its identity value (1 for contrast/saturate/brightness, 0 for sepia/grayscale/hue-rotate)
  return preset.cssFilter.replace(/([a-z-]+)\((-?[0-9.]+)(deg)?\)/gi, (_m, fn: string, valStr: string, unit = '') => {
    const val = parseFloat(valStr);
    const name = fn.toLowerCase();
    const identity = name === 'contrast' || name === 'saturate' || name === 'brightness' ? 1 : 0;
    const blended = identity + (val - identity) * t;
    return `${fn}(${blended.toFixed(3)}${unit})`;
  });
}

/**
 * Scale an rgba(r,g,b,a) string's alpha by intensity (0..100)
 */
export function scaleRgbaAlpha(rgba: string, intensityPct: number): string {
  const t = Math.max(0, Math.min(100, intensityPct)) / 100;
  const match = rgba.match(/rgba?\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)(?:\s*,\s*([0-9.]+))?\s*\)/i);
  if (!match) return 'rgba(0,0,0,0)';
  const a = (match[4] !== undefined ? parseFloat(match[4]) : 1) * t;
  return `rgba(${match[1]}, ${match[2]}, ${match[3]}, ${a.toFixed(3)})`;
}

/**
 * Bake the chosen Phone-Filter Color Grading + Intensity into the full-res image using HTML5 Canvas for instant HD download (zero extra API credit).
 */
export async function renderFilteredImageToDataUrl(
  imageUrl: string,
  filterId: string,
  intensityPct: number = 100
): Promise<string> {
  const preset = getColorFilterById(filterId);
  if (preset.id === 'natural_raw' || intensityPct <= 1) return imageUrl;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth || 1024;
        const h = img.naturalHeight || 1280;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(imageUrl);
          return;
        }

        ctx.filter = buildBlendedCssFilter(preset, intensityPct);
        ctx.drawImage(img, 0, 0, w, h);
        ctx.filter = 'none';

        // Soft film color tint wash
        const scaledTint = scaleRgbaAlpha(preset.tintColor, intensityPct);
        if (!scaledTint.endsWith('0.000)')) {
          ctx.fillStyle = scaledTint;
          ctx.fillRect(0, 0, w, h);
        }

        // Subtle optical lens vignette
        const vigAlpha = preset.vignette * (Math.max(0, Math.min(100, intensityPct)) / 100);
        if (vigAlpha > 0.01) {
          const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.34, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
          grad.addColorStop(0, 'rgba(0,0,0,0)');
          grad.addColorStop(1, `rgba(10,10,14,${vigAlpha.toFixed(3)})`);
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);
        }

        resolve(canvas.toDataURL('image/jpeg', 0.94));
      } catch {
        resolve(imageUrl);
      }
    };
    img.onerror = () => resolve(imageUrl);
    img.src = imageUrl;
  });
}
