import themeDefaults from "../../../../theme-defaults.json";

export type ThemeDefaultsFile = {
  light: Record<string, string>;
  dark: Record<string, string>;
};

export const THEME_DEFAULTS = themeDefaults as ThemeDefaultsFile;

export function themeDefault(theme: "light" | "dark", key: string, fallback = ""): string {
  return THEME_DEFAULTS[theme][key] ?? THEME_DEFAULTS.light[key] ?? fallback;
}

export function themeDefaultNumber(key: string, fallback: number, theme: "light" | "dark" = "light"): number {
  const value = Number.parseFloat(themeDefault(theme, key));
  return Number.isFinite(value) ? value : fallback;
}

export function themeDefaultsCss(defaults: ThemeDefaultsFile = THEME_DEFAULTS): string {
  const block = (selector: string, tokens: Record<string, string>) => {
    const lines = Object.entries(tokens).map(([key, value]) => `  ${key}: ${value};`);
    return `${selector} {\n${lines.join("\n")}\n}`;
  };
  return `${block(":root", defaults.light)}\n${block(".dark", defaults.dark)}`;
}

export function applyThemeDefaults(defaults: ThemeDefaultsFile = THEME_DEFAULTS) {
  if (typeof document === "undefined") return;
  const css = themeDefaultsCss(defaults);
  let style = document.getElementById("theme-defaults");
  if (!style) {
    style = document.createElement("style");
    style.id = "theme-defaults";
    document.head.appendChild(style);
  }
  style.textContent = css;
}
