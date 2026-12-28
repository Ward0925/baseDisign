import type { SortFn } from "@tanstack/react-table";

const NUMBER_PATTERN = /^[+-]?\d+(\.\d+)?$/;

export function parseTableSortNumber(value: string): number | null {
  const normalized = value.trim().replace(/,/g, "").replace(/%$/, "");
  if (!NUMBER_PATTERN.test(normalized)) return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

export function compareTableCellText(left: string, right: string): number {
  const leftNumber = parseTableSortNumber(left);
  const rightNumber = parseTableSortNumber(right);
  if (leftNumber !== null && rightNumber !== null) {
    return leftNumber === rightNumber ? 0 : leftNumber > rightNumber ? 1 : -1;
  }

  return left.localeCompare(right, "zh-TW", {
    numeric: true,
    sensitivity: "base",
  });
}

export const sortFn_table: SortFn<any, any> = (rowA, rowB, columnId) =>
  compareTableCellText(
    String(rowA.getValue(columnId) ?? ""),
    String(rowB.getValue(columnId) ?? ""),
  );
