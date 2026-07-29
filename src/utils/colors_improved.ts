import { wcagContrast as contrast, parse } from 'culori';
import {
  sortByLuminance,
  sortByContrast,
  filterByChroma,
  getHueFamily,
  getHueDifference,
  normalizeColor,
  warmLightness,
  fitAccentToBand,
  fitDarkBackground,
  synthesizeAccentVariant,
  asOklch,
  toOklchHex,
  type HueFamily,
} from './theme-conversion';
import { rgbToHex, optimizeForContrast, type Palette } from './colors';

const MIN_HUE_SEP = 30;
const MIN_CHROMA = 0.05;

export interface ExtendedPalette {
  bg_primary: string;
  bg_secondary: string;
  bg_tertiary: string;

  fg_primary: string;
  fg_secondary: string;
  fg_muted: string;

  accent_1: string;
  accent_2: string;
  accent_3: string;
  accent_4: string;
  accent_5: string;
  accent_6: string;

  accent: string;
  vibrant: string;
  muted: string;
  sidebar: string;
  border: string;
  input: string;
  text: string;
  mode: 'light' | 'dark';
}

interface ClusterScore {
  family: HueFamily;
  best: string;
  score: number;
  chroma: number;
  size: number;
}

/** Map ExtendedPalette → classic Palette shape for export/preview fallbacks. */
export function toLegacyPalette(p: ExtendedPalette): Palette {
  return {
    background: p.bg_primary,
    sidebar: p.sidebar,
    accent: p.accent,
    vibrant: p.vibrant,
    muted: p.muted,
    text: p.text,
    border: p.border,
    input: p.input,
    mode: p.mode,
  };
}

export function isExtendedPalette(p: Palette | ExtendedPalette): p is ExtendedPalette {
  return 'bg_primary' in p && 'accent_1' in p;
}

function syncLegacyFields(p: ExtendedPalette): ExtendedPalette {
  p.accent = p.accent_2;
  p.vibrant = p.accent_1;
  p.muted = p.fg_muted;
  p.text = p.fg_primary;
  p.sidebar = p.bg_secondary;
  p.border = p.bg_tertiary;
  p.input = p.bg_tertiary;
  return p;
}

/** Rank hue clusters by chroma × presence × WCAG contrast vs background. */
function pickRankedAccents(colors: string[], background: string): string[] {
  const colorful = filterByChroma(colors, MIN_CHROMA);
  const bgParsed = parse(background)!;

  const byFamily = new Map<HueFamily, string[]>();
  for (const color of colorful) {
    const family = getHueFamily(color);
    if (family === 'neutral') continue;
    if (!byFamily.has(family)) byFamily.set(family, []);
    byFamily.get(family)!.push(color);
  }

  const scored: ClusterScore[] = [];
  for (const [family, familyColors] of byFamily.entries()) {
    const ranked = sortByContrast(familyColors, background);
    const best = ranked[0];
    const maxChroma = Math.max(...familyColors.map(c => asOklch(c)?.c ?? 0));
    const wcag = contrast(parse(best)!, bgParsed);
    scored.push({
      family,
      best,
      chroma: maxChroma,
      size: familyColors.length,
      score: maxChroma * familyColors.length * wcag,
    });
  }

  scored.sort((a, b) => b.score - a.score);

  const accents: string[] = [];
  for (const cluster of scored) {
    if (accents.length >= 6) break;
    accents.push(cluster.best);
  }

  const byContrast = sortByContrast(colorful, background);
  for (const color of byContrast) {
    if (accents.length >= 6) break;
    if (accents.includes(color)) continue;
    const tooClose = accents.some(
      picked => getHueDifference(picked, color) < MIN_HUE_SEP
    );
    if (tooClose) continue;
    accents.push(color);
  }

  let synthIndex = 0;
  while (accents.length < 6 && synthIndex < 20) {
    const source =
      accents[synthIndex % Math.max(accents.length, 1)] ||
      colorful[0] ||
      colors[colors.length - 1] ||
      '#888888';
    accents.push(synthesizeAccentVariant(source, accents.length + synthIndex));
    synthIndex++;
  }

  while (accents.length < 6) {
    accents.push(accents[accents.length - 1] || '#888888');
  }

  return accents.slice(0, 6);
}

export function generateInitialPalette_improved(
  rawColors: number[][],
  mode: 'light' | 'dark'
): ExtendedPalette {
  const hexColors = rawColors.map(rgb =>
    rgbToHex(rgb[0], rgb[1], rgb[2])
  );
  const normalizedColors = hexColors.map(normalizeColor);
  const byLuminance = sortByLuminance(normalizedColors);

  let backgrounds: string[];
  if (mode === 'dark') {
    backgrounds = byLuminance.slice(0, 3);
  } else {
    const threeLightest = byLuminance.slice(-3).reverse();
    backgrounds = threeLightest.map(warmLightness);
  }

  const foregrounds = mode === 'dark'
    ? byLuminance.slice(-3).reverse()
    : byLuminance.slice(0, 3);

  const accents = pickRankedAccents(normalizedColors, backgrounds[0]);

  return syncLegacyFields({
    bg_primary: backgrounds[0],
    bg_secondary: backgrounds[1] || backgrounds[0],
    bg_tertiary: backgrounds[2] || backgrounds[0],

    fg_primary: foregrounds[0],
    fg_secondary: foregrounds[1] || foregrounds[0],
    fg_muted: foregrounds[2] || foregrounds[0],

    accent_1: accents[0],
    accent_2: accents[1],
    accent_3: accents[2],
    accent_4: accents[3],
    accent_5: accents[4],
    accent_6: accents[5],

    accent: '',
    vibrant: '',
    muted: '',
    sidebar: '',
    border: '',
    input: '',
    text: '',
    mode,
  });
}

export function optimizePalette_improved(palette: ExtendedPalette): ExtendedPalette {
  const optimized = { ...palette };

  if (optimized.mode === 'dark') {
    optimized.bg_primary = fitDarkBackground(optimized.bg_primary);
    const primaryL = asOklch(optimized.bg_primary)?.l ?? 0.2;

    const bg2 = asOklch(optimized.bg_secondary);
    if (bg2) {
      optimized.bg_secondary =
        toOklchHex(
          Math.min(0.34, Math.max(primaryL + 0.04, bg2.l)),
          Math.min(bg2.c ?? 0, 0.035),
          bg2.h
        ) || optimized.bg_secondary;
    }
    const bg3 = asOklch(optimized.bg_tertiary);
    if (bg3) {
      optimized.bg_tertiary =
        toOklchHex(
          Math.min(0.4, Math.max(0.24, bg3.l)),
          Math.min(bg3.c ?? 0, 0.04),
          bg3.h
        ) || optimized.bg_tertiary;
    }
  } else {
    optimized.bg_primary = warmLightness(optimized.bg_primary);
    optimized.bg_secondary = warmLightness(optimized.bg_secondary);
    optimized.bg_tertiary = warmLightness(optimized.bg_tertiary);
  }

  const bg = optimized.bg_primary;

  const accentKeys = [
    'accent_1', 'accent_2', 'accent_3', 'accent_4', 'accent_5', 'accent_6',
  ] as const;

  for (const key of accentKeys) {
    optimized[key] = fitAccentToBand(optimized[key], optimized.mode);
  }

  const targets: Record<(typeof accentKeys)[number], number> = {
    accent_1: 7.0,
    accent_2: 6.5,
    accent_3: 6.0,
    accent_4: 6.0,
    accent_5: 5.5,
    accent_6: 6.5,
  };

  for (const key of accentKeys) {
    optimized[key] = optimizeForContrast(optimized[key], bg, targets[key]);
  }

  optimized.fg_primary = optimizeForContrast(optimized.fg_primary, bg, 7.0);
  optimized.fg_secondary = optimizeForContrast(optimized.fg_secondary, bg, 6.0);
  optimized.fg_muted = optimizeForContrast(optimized.fg_muted, bg, 4.5);

  return syncLegacyFields(optimized);
}
