import type { TableExportColumn } from "../../shareLogic";

export type { TableExportColumn };

function escapeCsv(value: string) {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replaceAll('"', '""')}"`;
  }
  return value;
}

export function toTsv(columns: TableExportColumn[]) {
  const headers = columns.map((column) => column.header).join("\t");
  const rowCount = columns[0]?.values.length ?? 0;
  const rows = Array.from({ length: rowCount }, (_, index) =>
    columns.map((column) => column.values[index] ?? "").join("\t"),
  );
  return [headers, ...rows].join("\n");
}

export function toCsv(columns: TableExportColumn[]) {
  const headers = columns.map((column) => escapeCsv(column.header)).join(",");
  const rowCount = columns[0]?.values.length ?? 0;
  const rows = Array.from({ length: rowCount }, (_, index) =>
    columns.map((column) => escapeCsv(column.values[index] ?? "")).join(","),
  );
  return `\uFEFF${[headers, ...rows].join("\n")}`;
}

export function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadText(filename: string, content: string, mime: string) {
  downloadBlob(filename, new Blob([content], { type: mime }));
}
