import { converter, formatHex, parse, wcagContrast as contrast } from 'culori';

const toOklch = converter('oklch');

export type HueFamily =
  | 'red'
  | 'orange'
  | 'gold'
  | 'green'
  | 'cyan'
  | 'blue'
  | 'purple'
  | 'pink'
  | 'neutral';

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function asOklch(hex: string) {
  return toOklch(parse(hex)!);
}

export function toOklchHex(l: number, c: number, h: number | undefined): string | undefined {
  return formatHex({ mode: 'oklch' as const, l, c, h: h ?? 0 });
}

export function getHueDifference(color1: string, color2: string): number {
  const c1 = asOklch(color1);
  const c2 = asOklch(color2);

  if (!c1 || !c2 || c1.h === undefined || c2.h === undefined) return 0;

  const diff = Math.abs(c1.h - c2.h);
  return Math.min(diff, 360 - diff);
}

export function getHueFamily(color: string): HueFamily {
  const c = asOklch(color);
  if (!c || c.h === undefined || (c.c ?? 0) < 0.05) return 'neutral';

  const h = c.h;

  if (h >= 345 || h < 15) return 'red';
  if (h >= 15 && h < 45) return 'orange';
  if (h >= 45 && h < 90) return 'gold';
  if (h >= 90 && h < 165) return 'green';
  if (h >= 165 && h < 195) return 'cyan';
  if (h >= 195 && h < 255) return 'blue';
  if (h >= 255 && h < 285) return 'purple';
  if (h >= 285 && h < 345) return 'pink';

  return 'neutral';
}

/**
 * Adjust a color for the opposite theme type
 * - Darken and saturate for light themes
 * - Can lighten for dark themes if needed
 */
export function adjustColorForTheme(
  color: string,
  targetTheme: 'light' | 'dark',
  baseTheme: 'light' | 'dark'
): string {
  if (targetTheme === baseTheme) return color;

  const c = asOklch(color);
  if (!c) return color;

  if (targetTheme === 'light') {
    const l = Math.max(0.25, c.l - 0.12);
    const chroma = Math.min(0.3, (c.c ?? 0) + 0.04);
    return toOklchHex(l, chroma, c.h) || color;
  }

  const l = Math.min(0.85, c.l + 0.08);
  return toOklchHex(l, c.c ?? 0, c.h) || color;
}

/**
 * Overlay hex with theme-aware opacity (light themes scale ~50%)
 */
export function getOverlayColor(
  baseColor: string,
  opacity: number,
  theme: 'light' | 'dark'
): string {
  const hex = baseColor.slice(0, 7);
  const scaleFactor = theme === 'light' ? 0.5 : 1.0;
  const scaledOpacity = opacity * scaleFactor;

  const alpha = Math.round(scaledOpacity * 255)
    .toString(16)
    .padStart(2, '0')
    .slice(0, 2);

  return hex + alpha;
}

export function normalizeColor(color: string): string {
  const lch = asOklch(color);
  if (!lch) return color;

  lch.c = Math.round((lch.c ?? 0) * 100) / 100;
  if (lch.h !== undefined) {
    lch.h = Math.round(lch.h * 10) / 10;
  }

  return formatHex(lch) || color;
}

export function sortByLuminance(colors: string[]): string[] {
  return colors
    .map(hex => ({ hex, l: asOklch(hex)?.l ?? 0 }))
    .sort((a, b) => a.l - b.l)
    .map(s => s.hex);
}

export function sortByContrast(colors: string[], background: string): string[] {
  const bg = parse(background)!;
  return colors
    .map(hex => ({ hex, contrast: contrast(parse(hex)!, bg) }))
    .sort((a, b) => b.contrast - a.contrast)
    .map(s => s.hex);
}

export function filterByChroma(
  colors: string[],
  minChroma: number
): string[] {
  return colors.filter(color => {
    const lch = asOklch(color);
    return lch && (lch.c ?? 0) >= minChroma;
  });
}

/** Warm off-white backgrounds for light themes (L 0.93–0.97) */
export function warmLightness(baseColor: string): string {
  const lch = asOklch(baseColor);
  if (!lch) return baseColor;

  const hue = lch.h ?? 40;
  const targetC = Math.min(0.03, Math.max(0.008, (lch.c ?? 0) * 0.3));
  const targetL = clamp(0.93 + ((hue % 10) / 200), 0.93, 0.97);

  return toOklchHex(targetL, targetC, hue) || baseColor;
}

/** Fit an accent into a mode-specific lightness band and gently boost chroma. */
export function fitAccentToBand(
  hexColor: string,
  mode: 'light' | 'dark'
): string {
  const lch = asOklch(hexColor);
  if (!lch) return hexColor;

  const [bandMin, bandMax] = mode === 'dark' ? [0.55, 0.85] : [0.32, 0.55];
  const targetL = clamp(lch.l, bandMin, bandMax);
  const targetC = Math.min(0.3, Math.max(0.06, (lch.c ?? 0) * 1.2));

  return toOklchHex(targetL, targetC, lch.h) || hexColor;
}

export function fitDarkBackground(hexColor: string): string {
  const lch = asOklch(hexColor);
  if (!lch) return hexColor;

  const targetL = clamp(lch.l, 0.14, 0.28);
  const targetC = Math.min(lch.c ?? 0, 0.03);

  return toOklchHex(targetL, targetC, lch.h) || hexColor;
}

export function synthesizeAccentVariant(
  hexColor: string,
  index: number
): string {
  const lch = asOklch(hexColor);
  if (!lch) return hexColor;

  const lOffsets = [0.08, -0.08, 0.14, -0.14, 0.04, -0.04];
  const cOffsets = [0.02, 0.04, -0.01, 0.03, 0.01, -0.02];
  const i = index % lOffsets.length;

  const targetL = clamp(lch.l + lOffsets[i], 0.2, 0.9);
  const targetC = clamp((lch.c ?? 0.1) + cOffsets[i], 0.05, 0.3);

  return toOklchHex(targetL, targetC, lch.h) || hexColor;
}
