const PANEL_MIN = 8;
const PANEL_MAX = 24;

function readRadiusToken(key: string, fallback: number): number {
  if (typeof document === "undefined") return fallback;
  const value = Number.parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue(key).trim(),
  );
  return Number.isNaN(value) ? fallback : value;
}

export function snapRadius(value: number): number {
  return Math.max(PANEL_MIN, Math.round(value / 8) * 8);
}

export function capsuleRadius(width: number, height: number): number {
  if (width < 1 || height < 1) return 9999;
  return Math.min(width, height) / 2;
}

export function panelRadius(
  width: number,
  height: number,
  baseRadius = 24,
  maxRadius = PANEL_MAX,
  refShort = baseRadius <= 16 ? 48 : 64,
): number {
  if (width < 1 || height < 1) return baseRadius;
  const short = Math.min(width, height);
  const heightScale = short / refShort;
  const areaScale = Math.min(1.5, Math.sqrt((width * height) / (refShort * refShort)));
  const defaultBase = refShort <= 48 ? 16 : 24;
  const scale = Math.min(maxRadius / defaultBase, heightScale * (0.85 + 0.15 * areaScale));
  const raw = baseRadius * scale;
  return Math.min(short / 2, maxRadius, Math.max(PANEL_MIN, snapRadius(raw)));
}

export function resolveRadius(
  width: number,
  height: number,
  radius: number,
): number {
  if (radius >= 999) return capsuleRadius(width, height);
  const input = radius <= 16;
  const base = readRadiusToken(input ? "--radius-input" : "--radius-panel", input ? 16 : 24);
  const max = readRadiusToken("--radius-max", PANEL_MAX);
  return panelRadius(width, height, base, max, input ? 48 : 64);
}
