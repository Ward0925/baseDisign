import { readCssPx } from "./css-token";

const VIEWPORT_GAP = 8;
const MENU_GAP = 8;

export type SelectMenuPlacement = "above" | "below";

export function placeSelectMenu(
  anchor: DOMRect,
  menu: { width: number; height: number },
  options?: { matchAnchorWidth?: boolean; placement?: SelectMenuPlacement },
) {
  const matchAnchorWidth = options?.matchAnchorWidth ?? true;
  const width = matchAnchorWidth
    ? Math.max(anchor.width, readCssPx("--select-menu-min-width", 256), menu.width)
    : Math.max(menu.width, 1);
  const belowTop = anchor.bottom + MENU_GAP;
  const fitsBelow = belowTop + menu.height + VIEWPORT_GAP <= window.innerHeight;
  const placement = options?.placement ?? (fitsBelow ? "below" : "above");
  const top =
    placement === "below"
      ? belowTop
      : Math.max(VIEWPORT_GAP, anchor.top - MENU_GAP - menu.height);
  let left = anchor.left;

  if (left + width + VIEWPORT_GAP > window.innerWidth) {
    left = Math.max(VIEWPORT_GAP, window.innerWidth - width - VIEWPORT_GAP);
  }

  return { top, left, width, placement };
}
