export type GlassTableColumnSnapshot = {
  width: number;
  originLeft: number;
  originTop: number;
  startX: number;
  startY: number;
  headerHtml: string;
  cells: string[];
};

function isHiddenHeader(header: HTMLElement) {
  return Boolean(header.closest("thead")?.classList.contains("invisible"));
}

export function findGlassTableColumnHeader(
  columnId: string,
  root: ParentNode = document,
): HTMLElement | null {
  const headers = root.querySelectorAll<HTMLElement>(`th[data-column-id="${columnId}"]`);
  for (const header of headers) {
    if (!isHiddenHeader(header)) return header;
  }
  return headers[0] ?? null;
}

export function captureGlassTableColumnSnapshot(
  columnId: string,
  pointerX: number,
  pointerY: number,
  root: ParentNode = document,
): GlassTableColumnSnapshot | null {
  const header = findGlassTableColumnHeader(columnId, root);
  if (!header) return null;

  const headerRect = header.getBoundingClientRect();
  const bodyTable = [...root.querySelectorAll("table")].find(
    (table) =>
      !table.closest("[data-table-header-pin]") &&
      table.querySelector(`td[data-column-id="${columnId}"]`),
  );
  const cells = [
    ...(bodyTable?.querySelectorAll<HTMLElement>(`td[data-column-id="${columnId}"]`) ?? []),
  ];

  return {
    width: headerRect.width,
    originLeft: headerRect.left,
    originTop: headerRect.top,
    startX: pointerX,
    startY: pointerY,
    headerHtml: header.innerHTML,
    cells: cells.map((cell) => cell.innerHTML),
  };
}
