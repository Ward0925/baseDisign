const HEX6 = /^#([0-9a-fA-F]{6})$/;
const HEX8 = /^#([0-9a-fA-F]{8})$/;

export type HsvColor = {
  h: number;
  s: number;
  v: number;
  a: number;
};

export function clamp01(value: number): number {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

export function isHexColor(value: string): boolean {
  return HEX6.test(value) || HEX8.test(value);
}

export function normalizeHex(value: string, fallback = "#e6eaee"): string {
  const trimmed = value.trim();
  const withHash = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
  if (HEX6.test(withHash) || HEX8.test(withHash)) {
    return withHash.toLowerCase();
  }
  return fallback;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number; a: number } | null {
  const normalized = normalizeHex(hex, "");
  if (!normalized) return null;
  return {
    r: Number.parseInt(normalized.slice(1, 3), 16),
    g: Number.parseInt(normalized.slice(3, 5), 16),
    b: Number.parseInt(normalized.slice(5, 7), 16),
    a: normalized.length === 9 ? Number.parseInt(normalized.slice(7, 9), 16) / 255 : 1,
  };
}

export function rgbToHex(r: number, g: number, b: number, a = 1): string {
  const toHex = (value: number) =>
    Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, "0");
  const rgb = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  if (a >= 0.999) return rgb;
  return `${rgb}${toHex(a * 255)}`;
}

export function rgbToHsv(r: number, g: number, b: number, a = 1): HsvColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  let h = 0;

  if (delta !== 0) {
    if (max === rn) h = ((gn - bn) / delta) % 6;
    else if (max === gn) h = (bn - rn) / delta + 2;
    else h = (rn - gn) / delta + 4;
    h *= 60;
    if (h < 0) h += 360;
  }

  return {
    h,
    s: max === 0 ? 0 : delta / max,
    v: max,
    a: clamp01(a),
  };
}

export function hsvToRgb(h: number, s: number, v: number): { r: number; g: number; b: number } {
  const hue = ((h % 360) + 360) % 360;
  const c = v * s;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = v - c;
  let rp = 0;
  let gp = 0;
  let bp = 0;

  if (hue < 60) [rp, gp, bp] = [c, x, 0];
  else if (hue < 120) [rp, gp, bp] = [x, c, 0];
  else if (hue < 180) [rp, gp, bp] = [0, c, x];
  else if (hue < 240) [rp, gp, bp] = [0, x, c];
  else if (hue < 300) [rp, gp, bp] = [x, 0, c];
  else [rp, gp, bp] = [c, 0, x];

  return {
    r: (rp + m) * 255,
    g: (gp + m) * 255,
    b: (bp + m) * 255,
  };
}

export function hexToHsv(hex: string, fallbackHue = 0): HsvColor {
  const rgb = hexToRgb(hex);
  if (!rgb) {
    return { h: fallbackHue, s: 0, v: 0.9, a: 1 };
  }
  const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b, rgb.a);
  if (hsv.s === 0) hsv.h = fallbackHue;
  return hsv;
}

export function hsvToHex(color: HsvColor): string {
  const rgb = hsvToRgb(color.h, color.s, color.v);
  return rgbToHex(rgb.r, rgb.g, rgb.b, color.a);
}

export function hueCss(h: number): string {
  const rgb = hsvToRgb(h, 1, 1);
  return `rgb(${Math.round(rgb.r)} ${Math.round(rgb.g)} ${Math.round(rgb.b)})`;
}
