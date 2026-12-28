export function copyTableHeaderWidths(
  sourceTable: HTMLTableElement | null,
  targetTable: HTMLTableElement | null,
) {
  if (!sourceTable || !targetTable) return;

  const sourceCells = Array.from(sourceTable.querySelectorAll("thead th"));
  const targetCells = Array.from(targetTable.querySelectorAll("thead th"));
  if (sourceCells.length === 0 || sourceCells.length !== targetCells.length) return;

  sourceCells.forEach((cell, index) => {
    const target = targetCells[index];
    if (!(cell instanceof HTMLElement) || !(target instanceof HTMLElement)) return;
    const width = cell.getBoundingClientRect().width;
    target.style.width = `${width}px`;
    target.style.minWidth = `${width}px`;
  });

  targetTable.style.width = `${sourceTable.getBoundingClientRect().width}px`;
  targetTable.style.tableLayout = "fixed";
}
