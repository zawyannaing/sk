import { WEDDING_COLOR_LUTS, type CanvasLutGrade } from '../data/weddingCoupleTemplatesData';

export interface FacePhotoQualityReport {
  ok: boolean;
  score: number; // 0 to 100
  width: number;
  height: number;
  avgBrightness: number;
  statusLabelMm: string;
  warningsMm: string[];
}

/**
 * Inspects an uploaded user face photo on an offscreen canvas to warn about
 * low resolution, extreme darkness, overexposure, or flat beauty-filtered contrast.
 */
export async function analyzeUserFacePhotoQuality(dataUrl: string): Promise<FacePhotoQualityReport> {
  return new Promise((resolve) => {
    const fallback: FacePhotoQualityReport = {
      ok: true,
      score: 90,
      width: 0,
      height: 0,
      avgBrightness: 128,
      statusLabelMm: 'အသုံးပြုရန် ကောင်းမွန်ပါသည်',
      warningsMm: []
    };

    if (typeof window === 'undefined' || !dataUrl) {
      resolve(fallback);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        const sampleSize = 120;
        const canvas = document.createElement('canvas');
        canvas.width = sampleSize;
        canvas.height = sampleSize;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ ...fallback, width: w, height: h });
          return;
        }
        ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
        const pixels = ctx.getImageData(0, 0, sampleSize, sampleSize).data;

        let sumLum = 0;
        let sumSqLum = 0;
        const count = sampleSize * sampleSize;
        for (let i = 0; i < pixels.length; i += 4) {
          const lum = 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2];
          sumLum += lum;
          sumSqLum += lum * lum;
        }
        const avgBrightness = Math.round(sumLum / count);
        const variance = Math.max(0, sumSqLum / count - avgBrightness * avgBrightness);
        const stdDev = Math.sqrt(variance);

        const warningsMm: string[] = [];
        let score = 98;

        if (Math.min(w, h) < 360) {
          score -= 28;
          warningsMm.push('ပုံအရွယ်အစား သေးနေပါသည် (Original ပုံအကြည် တင်လျှင် မျက်နှာပိုတူပါမည်)');
        }
        if (avgBrightness < 58) {
          score -= 22;
          warningsMm.push('ပုံအလင်းနည်းပြီး မှောင်နေပါသည် — AI က Relighting ညှိပေးသော်လည်း အလင်းကောင်းသောပုံဆို ပိုလှပါမည်');
        } else if (avgBrightness > 224) {
          score -= 18;
          warningsMm.push('ပုံအလင်းလွန်ကဲနေပါသည် — သဘာဝအလင်းရောင်ရှိသော မျက်နှာပုံ ပိုသင့်တော်ပါသည်');
        }
        if (stdDev < 24) {
          score -= 12;
          warningsMm.push('Beauty Filter များနေပုံရပါသည် — Filter မပါသော သဘာဝပုံဆို အသားအရေ ပိုစစ်မှန်ပါမည်');
        }

        score = Math.max(30, Math.min(100, score));
        const statusLabelMm =
          score >= 85
            ? 'Studio-Ready (မျက်နှာကြည်လင်)'
            : score >= 65
            ? 'အသုံးပြုနိုင်သည် (AI Relighting ညှိပေးမည်)'
            : 'အလင်း/ကြည်လင်မှု နည်းနေသည်';

        resolve({
          ok: score >= 65,
          score,
          width: w,
          height: h,
          avgBrightness,
          statusLabelMm,
          warningsMm
        });
      } catch {
        resolve(fallback);
      }
    };
    img.onerror = () => resolve(fallback);
    img.src = dataUrl;
  });
}

/**
 * Applies a unified Master Wedding Color LUT + soft tint + subtle 35mm optical film grain
 * + gentle portrait vignette across the entire generated photograph so swapped faces, neck,
 * gown, and background fuse seamlessly into one coherent studio camera capture.
 */
export async function applyUnifiedWeddingColorLut(
  imageUrl: string,
  lutId: string
): Promise<string> {
  if (typeof window === 'undefined' || !imageUrl) return imageUrl;

  const lut = WEDDING_COLOR_LUTS.find((l) => l.id === lutId);
  if (!lut || !lut.canvasGrade) return imageUrl;

  const grade: CanvasLutGrade = lut.canvasGrade;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h) {
          resolve(imageUrl);
          return;
        }

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(imageUrl);
          return;
        }

        // 1. Unified Color Tone Curve via CSS Canvas Filter
        const filterParts: string[] = [
          `brightness(${grade.brightness})`,
          `contrast(${grade.contrast})`,
          `saturate(${grade.saturate})`,
          `sepia(${grade.sepia})`,
          `hue-rotate(${grade.hueRotate}deg)`
        ];
        if (grade.grayscale && grade.grayscale > 0) {
          filterParts.push(`grayscale(${grade.grayscale})`);
        }
        ctx.filter = filterParts.join(' ');
        ctx.drawImage(img, 0, 0, w, h);
        ctx.filter = 'none';

        // 2. Soft-Light Color Cast Unification (fuses face + neck + background white balance)
        if (grade.tintAlpha > 0) {
          ctx.save();
          ctx.globalCompositeOperation = 'soft-light';
          ctx.globalAlpha = grade.tintAlpha;
          ctx.fillStyle = grade.tintColor;
          ctx.fillRect(0, 0, w, h);
          ctx.restore();
        }

        // 3. Subtle Optical Portrait Lens Vignette
        if (grade.vignetteStrength > 0) {
          ctx.save();
          const cx = w / 2;
          const cy = h / 2;
          const maxR = Math.sqrt(cx * cx + cy * cy);
          const grad = ctx.createRadialGradient(cx, cy, maxR * 0.48, cx, cy, maxR);
          grad.addColorStop(0, 'rgba(0,0,0,0)');
          grad.addColorStop(1, `rgba(12,8,6,${grade.vignetteStrength})`);
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);
          ctx.restore();
        }

        // 4. Organic 35mm Analog Micro-Grain (eliminates smooth-face vs textured-template seam)
        if (grade.grainAmount > 0) {
          const grainTileSize = 180;
          const grainCanvas = document.createElement('canvas');
          grainCanvas.width = grainTileSize;
          grainCanvas.height = grainTileSize;
          const gCtx = grainCanvas.getContext('2d');
          if (gCtx) {
            const gImg = gCtx.createImageData(grainTileSize, grainTileSize);
            const d = gImg.data;
            const amp = grade.grainAmount;
            for (let i = 0; i < d.length; i += 4) {
              const n = 128 + (Math.random() - 0.5) * amp * 2;
              d[i] = n;
              d[i + 1] = n;
              d[i + 2] = n;
              d[i + 3] = 28; // very delicate organic micro-grain
            }
            gCtx.putImageData(gImg, 0, 0);
            const pattern = ctx.createPattern(grainCanvas, 'repeat');
            if (pattern) {
              ctx.save();
              ctx.globalCompositeOperation = 'overlay';
              ctx.fillStyle = pattern;
              ctx.fillRect(0, 0, w, h);
              ctx.restore();
            }
          }
        }

        const out = canvas.toDataURL('image/jpeg', 0.94);
        resolve(out || imageUrl);
      } catch (err) {
        console.warn('[applyUnifiedWeddingColorLut] Canvas fallback:', err);
        resolve(imageUrl);
      }
    };
    img.onerror = () => resolve(imageUrl);
    img.src = imageUrl;
  });
}
