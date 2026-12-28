let computedRoot: CSSStyleDeclaration | null = null;
let schemeTick = "";
const schemeCache = new Map<string, string>();

function rootTick(): string {
  if (typeof document === "undefined") return "";
  const root = document.documentElement;
  return `${root.className}|${root.dataset.theme ?? ""}|${root.getAttribute("style") ?? ""}`;
}

function rootComputedStyle(): CSSStyleDeclaration | null {
  if (typeof document === "undefined") return null;
  if (!computedRoot) computedRoot = getComputedStyle(document.documentElement);
  return computedRoot;
}

function refreshSchemeCache() {
  const tick = rootTick();
  if (tick === schemeTick) return;
  schemeTick = tick;
  schemeCache.clear();
}

export function readCssToken(key: string): string {
  return rootComputedStyle()?.getPropertyValue(key).trim() ?? "";
}

export function readCssNumber(key: string, fallback: number): number {
  const value = Number.parseFloat(readCssToken(key));
  return Number.isFinite(value) ? value : fallback;
}

export function readCssPx(key: string, fallback: number): number {
  return readCssNumber(key, fallback);
}

const TOKEN_STORAGE_KEY = "basedesign-tokens";

export function readSchemeToken(scheme: "light" | "dark", key: string, fallback: string): string {
  if (typeof document === "undefined") return fallback;
  refreshSchemeCache();
  const cacheKey = `${scheme}|${key}`;
  const cached = schemeCache.get(cacheKey);
  if (cached !== undefined) return cached || fallback;

  const selector = scheme === "dark" ? ".dark" : ":root";
  let fromSheet = "";
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    for (const rule of Array.from(rules)) {
      if (!(rule instanceof CSSStyleRule)) continue;
      const selectors = rule.selectorText.split(",").map((item) => item.trim());
      if (!selectors.includes(selector)) continue;
      const value = rule.style.getPropertyValue(key).trim();
      if (value) fromSheet = value;
    }
  }
  let override = "";
  try {
    const raw = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { light?: Record<string, string>; dark?: Record<string, string> };
      const value = parsed[scheme]?.[key];
      if (typeof value === "string") override = value.trim();
    }
  } catch {
    override = "";
  }
  const resolved = override || fromSheet;
  schemeCache.set(cacheKey, resolved);
  return resolved || fallback;
}
