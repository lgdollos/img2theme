import ColorThief from 'colorthief';
import { wcagContrast as contrast, converter, formatHex, parse } from 'culori';

const toOklch = converter('oklch');

export interface Palette {
  background: string;
  sidebar: string;
  accent: string;
  vibrant: string;
  muted: string;
  text: string;
  border: string;
  input: string;
  mode: 'light' | 'dark';
}

export async function extractPalette(imageSrc: string): Promise<number[][]> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.src = imageSrc;
    img.onload = () => {
      try {
        const colorThief = new ColorThief();
        const palette = colorThief.getPalette(img, 10);
        resolve(palette);
      } catch (e) {
        reject(e);
      }
    };
    img.onerror = reject;
  });
}

export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => {
    const hex = x.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
}

export function optimizeForContrast(foregroundHex: string, backgroundHex: string, targetContrast = 4.5): string {
  const fg = parse(foregroundHex);
  const bg = parse(backgroundHex);
  
  if (!fg || !bg) return foregroundHex;

  let fgLch = toOklch(fg);
  if (!fgLch) return foregroundHex;

  const bgLch = toOklch(bg);
  if (!bgLch) return foregroundHex;

  const currentContrast = contrast(fg, bg);
  if (currentContrast >= targetContrast) return foregroundHex;

  const isDarkBg = bgLch.l < 0.5;
  let attempts = 0;
  
  while (contrast(formatHex(fgLch), bg) < targetContrast && attempts < 20) {
    if (isDarkBg) {
      fgLch.l = Math.min(1, fgLch.l + 0.04);
      fgLch.c = Math.min(0.3, fgLch.c + 0.01);
    } else {
      fgLch.l = Math.max(0, fgLch.l - 0.04);
      fgLch.c = Math.min(0.3, fgLch.c + 0.01);
    }
    attempts++;
  }

  return formatHex(fgLch) || foregroundHex;
}

export function getDominantBrightness(rawColors: number[][]): 'light' | 'dark' {
  const avgLuminance = rawColors.reduce((acc, rgb) => {
    const lch = toOklch(parse(rgbToHex(rgb[0], rgb[1], rgb[2]))!);
    return acc + (lch?.l || 0);
  }, 0) / rawColors.length;
  
  return avgLuminance > 0.5 ? 'light' : 'dark';
}

export function generateInitialPalette(rawColors: number[][], mode: 'light' | 'dark'): Palette {
  const hexColors = rawColors.map(rgb => rgbToHex(rgb[0], rgb[1], rgb[2]));
  
  const colorsLch = hexColors.map(hex => {
    const lch = toOklch(parse(hex)!);
    return { hex, lch: lch || { l: 0, c: 0, h: 0 } };
  });

  // Sort by luminance
  const byLuminance = [...colorsLch].sort((a, b) => a.lch.l - b.lch.l);

  const backgroundObj = mode === 'dark' ? byLuminance[0] : byLuminance[byLuminance.length - 1];
  const background = backgroundObj.hex;
  const text = mode === 'dark' ? byLuminance[byLuminance.length - 1].hex : byLuminance[0].hex;

  // For High Contrast, we want the most "punchy" colors relative to background
  const byContrast = [...colorsLch].sort((a, b) => {
    const contrastA = contrast(parse(a.hex)!, parse(background)!);
    const contrastB = contrast(parse(b.hex)!, parse(background)!);
    return contrastB - contrastA;
  });

  // Pick the most contrasting colorful colors for syntax
  const colorfulContrast = byContrast.filter(c => c.lch.c > 0.05);
  
  let accentColor = colorfulContrast[0] || byContrast[0];
  let vibrantColor = colorfulContrast.find(c => {
    if (c.hex === accentColor.hex) return false;
    const hueDiff = Math.abs((c.lch.h || 0) - (accentColor.lch.h || 0));
    return hueDiff > 45 && hueDiff < 315;
  }) || colorfulContrast[1] || byContrast[1] || byContrast[0];

  const mutedColor = byContrast.find(c => {
    const isMain = c.hex === background || c.hex === text || c.hex === accentColor.hex || c.hex === vibrantColor.hex;
    return !isMain && c.lch.c < 0.1;
  }) || byContrast[Math.floor(byContrast.length / 2)];

  return {
    background,
    sidebar: mode === 'dark' ? byLuminance[1].hex : byLuminance[byLuminance.length - 2].hex,
    border: mode === 'dark' ? byLuminance[2].hex : byLuminance[byLuminance.length - 3].hex,
    input: mode === 'dark' ? byLuminance[Math.min(byLuminance.length - 1, 3)].hex : byLuminance[Math.max(0, byLuminance.length - 4)].hex,
    accent: accentColor.hex,
    vibrant: vibrantColor.hex,
    muted: mutedColor.hex,
    text,
    mode
  };
}

export function optimizePalette(palette: Palette): Palette {
  const optimized = { ...palette };
  
  if (optimized.mode === 'dark') {
    // Desaturate dark background to make it less abrasive
    const bgLch = toOklch(parse(optimized.background)!);
    if (bgLch && bgLch.c > 0.04) {
      bgLch.c = 0.03; // Keep it "flavored" but mostly neutral
      optimized.background = formatHex(bgLch);
    }
  }

  // Ensure readability - High Contrast targets
  optimized.accent = optimizeForContrast(optimized.accent, optimized.background, 7.0);
  optimized.vibrant = optimizeForContrast(optimized.vibrant, optimized.background, 6.0);
  optimized.muted = optimizeForContrast(optimized.muted, optimized.background, 4.5);
  optimized.text = optimizeForContrast(optimized.text, optimized.background, 7.0);
  
  // Sidebar/Strings - needs to be readable as text in this mode
  optimized.sidebar = optimizeForContrast(optimized.sidebar, optimized.background, 6.0);

  return optimized;
}
