const HEX = /^#([0-9a-fA-F]{6})$/;

export function isHexColor(value: string): boolean {
  return HEX.test(value);
}

export function clamp01(value: number): number {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  if (!HEX.test(hex)) return null;
  return {
    r: Number.parseInt(hex.slice(1, 3), 16),
    g: Number.parseInt(hex.slice(3, 5), 16),
    b: Number.parseInt(hex.slice(5, 7), 16),
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (value: number) =>
    Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function parseCssAlpha(value: string): number | null {
  const match = value.match(/\/\s*([\d.]+%?)\s*\)/);
  if (!match) return null;
  return clamp01(
    match[1].endsWith("%") ? Number.parseFloat(match[1]) / 100 : Number.parseFloat(match[1]),
  );
}

function canvasColorToRgba(value: string): { r: number; g: number; b: number; a: number } | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = "#000000";
  ctx.fillStyle = value;
  ctx.fillRect(0, 0, 1, 1);
  const pixel = ctx.getImageData(0, 0, 1, 1).data;
  return {
    r: pixel[0],
    g: pixel[1],
    b: pixel[2],
    a: clamp01(pixel[3] / 255),
  };
}

export function cssColorToRgba(value: string): { r: number; g: number; b: number; a: number } | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  if (HEX.test(trimmed)) {
    const rgb = hexToRgb(trimmed);
    return rgb ? { ...rgb, a: 1 } : null;
  }

  const rgbMatch = trimmed.match(
    /^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i,
  );
  if (rgbMatch) {
    const alphaRaw = rgbMatch[4];
    const a = alphaRaw
      ? alphaRaw.endsWith("%")
        ? Number.parseFloat(alphaRaw) / 100
        : Number.parseFloat(alphaRaw)
      : 1;
    return {
      r: Number.parseFloat(rgbMatch[1]),
      g: Number.parseFloat(rgbMatch[2]),
      b: Number.parseFloat(rgbMatch[3]),
      a: clamp01(a),
    };
  }

  const canvas = canvasColorToRgba(trimmed);
  if (!canvas) return null;
  const parsedAlpha = parseCssAlpha(trimmed);
  return {
    ...canvas,
    a: parsedAlpha ?? canvas.a,
  };
}

export function cssColorToHex(value: string, fallback = "#e6eaee"): string {
  const rgba = cssColorToRgba(value);
  if (!rgba) return fallback;
  return rgbToHex(rgba.r, rgba.g, rgba.b);
}

export function cssColorAlpha(value: string, fallback = 1): number {
  const rgba = cssColorToRgba(value);
  return rgba ? rgba.a : fallback;
}

export function rgbTripletToHex(value: string, fallback = "#eceff4"): string {
  const parts = value.split(",").map((part) => Number.parseFloat(part.trim()));
  if (parts.length < 3 || parts.some((part) => Number.isNaN(part))) return fallback;
  return rgbToHex(parts[0], parts[1], parts[2]);
}

export function hexToRgbTriplet(hex: string): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return "236, 240, 244";
  return `${rgb.r}, ${rgb.g}, ${rgb.b}`;
}

export function withAlpha(hex: string, alpha: number): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  return `rgb(${rgb.r} ${rgb.g} ${rgb.b} / ${clamp01(alpha)})`;
}

export function relativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const channel = (value: number) => {
    const next = value / 255;
    return next <= 0.03928 ? next / 12.92 : ((next + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(rgb.r) + 0.7152 * channel(rgb.g) + 0.0722 * channel(rgb.b);
}

export function contrastForeground(hex: string): string {
  return relativeLuminance(hex) > 0.5 ? "#1a1f26" : "#fcfcfc";
}
