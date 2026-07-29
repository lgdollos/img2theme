/// <reference types="vite/client" />

declare module "*.png" {
  const value: string;
  export default value;
}

declare module "*.jpg" {
  const value: string;
  export default value;
}

declare module "*.svg" {
  const value: string;
  export default value;
}

declare module 'culori' {
  export type ColorObject = {
    mode: string;
    [key: string]: number | string;
  };

  export type OklchColor = ColorObject & {
    l: number;
    c: number;
    h: number;
  };

  export type Color = ColorObject | string | number[];

  export type ColorMode =
    | 'a98' | 'cubehelix' | 'dlab' | 'dlch' | 'hsi' | 'hsl' | 'hsv'
    | 'hwb' | 'itp' | 'jab' | 'jch' | 'lab' | 'lab65' | 'lch'
    | 'lch65' | 'lchuv' | 'lrgb' | 'luv' | 'okhsl' | 'okhsv'
    | 'oklab' | 'oklch' | 'p3' | 'prophoto' | 'rec2020' | 'rgb'
    | 'xyz50' | 'xyz65' | 'yiq' | 'hex';

  export interface Converter {
    (color: Color): OklchColor | undefined;
  }

  export interface ContrastFn {
    (color1: Color, color2: Color): number;
  }

  export function converter(mode: ColorMode): Converter;
  export function formatCss(color: Color): string;
  export function formatHex(color: Color | OklchColor): string;
  export function parse(color: string | Color): Color | undefined;
  export const wcagContrast: ContrastFn;
  export const contrast: ContrastFn;
}
