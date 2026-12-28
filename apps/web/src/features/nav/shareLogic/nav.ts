export const NAV_STORAGE_KEY = "basedesign-nav";

export type NavMode = "expanded" | "collapsed" | "top";

const NAV_CYCLE: NavMode[] = ["expanded", "collapsed", "top"];

export function isNavMode(value: string | null): value is NavMode {
  return value === "expanded" || value === "collapsed" || value === "top";
}

export function getStoredNavMode(): NavMode {
  try {
    const stored = localStorage.getItem(NAV_STORAGE_KEY);
    if (isNavMode(stored)) {
      return stored;
    }
  } catch {
    return "expanded";
  }

  return "expanded";
}

export function nextNavMode(mode: NavMode): NavMode {
  const index = NAV_CYCLE.indexOf(mode);
  return NAV_CYCLE[(index + 1) % NAV_CYCLE.length];
}

export function navModeLabel(mode: NavMode): string {
  if (mode === "collapsed") {
    return "收窄導航";
  }

  if (mode === "top") {
    return "頂部導航";
  }

  return "左側導航";
}
