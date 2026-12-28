export type TableHeaderPinBox = {
  pinned: boolean;
  left: number;
  width: number;
  scrollLeft: number;
  stickyTop: number;
};

export function readTableHeaderPin({
  tableTop,
  tableBottom,
  tableLeft,
  tableWidth,
  stickyOffset,
  headerHeight,
  scrollLeft,
  scrollParentTop = 0,
}: {
  tableTop: number;
  tableBottom: number;
  tableLeft: number;
  tableWidth: number;
  stickyOffset: number;
  headerHeight: number;
  scrollLeft: number;
  scrollParentTop?: number;
}): TableHeaderPinBox {
  const stickLine = Math.max(scrollParentTop, stickyOffset);
  return {
    pinned: tableTop < stickLine - 0.5 && tableBottom > stickLine + headerHeight,
    left: tableLeft,
    width: tableWidth,
    scrollLeft,
    stickyTop: stickLine - scrollParentTop,
  };
}

export function findPageScrollParent(node: HTMLElement | null): HTMLElement | Window {
  let current = node?.parentElement ?? null;
  while (current) {
    if (current.classList.contains("scroll-area-viewport")) return current;
    current = current.parentElement;
  }
  return window;
}

export function findScrollParents(node: HTMLElement | null): Array<HTMLElement | Window> {
  const parents: Array<HTMLElement | Window> = [];
  let current = node?.parentElement ?? null;
  while (current) {
    if (current.classList.contains("scroll-area-viewport")) parents.push(current);
    current = current.parentElement;
  }
  parents.push(window);
  return parents;
}
