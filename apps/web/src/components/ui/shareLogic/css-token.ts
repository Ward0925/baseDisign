export function readCssToken(key: string): string {
  if (typeof document === "undefined") return "";
  return getComputedStyle(document.documentElement).getPropertyValue(key).trim();
}

export function readCssNumber(key: string, fallback: number): number {
  const value = Number.parseFloat(readCssToken(key));
  return Number.isFinite(value) ? value : fallback;
}

export function readCssPx(key: string, fallback: number): number {
  return readCssNumber(key, fallback);
}
