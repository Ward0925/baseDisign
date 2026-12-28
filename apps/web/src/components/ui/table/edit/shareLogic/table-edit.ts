import {
  keepGlassTableRowKey,
  type GlassTableChange,
  type GlassTableColumnEdit,
  type GlassTableEditType,
  type GlassTableRowUpdate,
  type GlassTableTimeEditType,
} from "../../shareLogic";
import { fromGlassTablePickerValue, toGlassTablePickerValue } from "./table-edit-time";
export type GlassTableEditableColumn<T> = {
  id: string;
  header: string;
  text: (row: T) => string;
  edit?: GlassTableColumnEdit<T> | false;
};

export type GlassTableDraft = Record<string, string>;

function fieldValue<T extends object>(row: T, id: string): unknown {
  return (row as Record<string, unknown>)[id];
}

export function isGlassTableColumnEditable<T extends object>(
  column: GlassTableEditableColumn<T>,
  row: T,
): boolean {
  if (column.edit === false) return false;
  if (column.edit?.apply) return true;
  const value = fieldValue(row, column.id);
  if (column.edit && value === null) return true;
  return typeof value === "string" || typeof value === "number" || typeof value === "boolean";
}

export function isGlassTableTimeEdit(type: GlassTableEditType | undefined): type is GlassTableTimeEditType {
  return type === "date" || type === "datetime" || type === "time";
}

export function glassTableEditValue<T extends object>(
  column: GlassTableEditableColumn<T>,
  row: T,
): string {
  if (column.edit && column.edit.value) return column.edit.value(row);
  const value = fieldValue(row, column.id);
  const text = value === undefined || value === null ? column.text(row) : String(value);
  if (column.edit && isGlassTableTimeEdit(column.edit.type)) {
    return toGlassTablePickerValue(column.edit.type, text, column.edit.era ?? "gregorian");
  }
  return text;
}

export function glassTableEditType<T extends object>(
  column: GlassTableEditableColumn<T>,
  row: T,
): GlassTableEditType {
  if (column.edit && column.edit.type) return column.edit.type;
  if (column.edit && column.edit.options) return "select";
  return typeof fieldValue(row, column.id) === "number" ? "number" : "text";
}

export function applyGlassTableEdit<T extends object>(
  column: GlassTableEditableColumn<T>,
  row: T,
  value: string,
): T {
  const updated = applyEditValue(column, row, value);
  keepGlassTableRowKey(row, updated);
  return updated;
}

function applyEditValue<T extends object>(
  column: GlassTableEditableColumn<T>,
  row: T,
  value: string,
): T {
  if (column.edit && column.edit.apply) return column.edit.apply(row, value);
  const current = fieldValue(row, column.id);
  let next: unknown = value;
  if (column.edit && isGlassTableTimeEdit(column.edit.type) && !column.edit.value) {
    next = fromGlassTablePickerValue(
      column.edit.type,
      value,
      column.edit.era ?? "gregorian",
      current === undefined || current === null ? "" : String(current),
    );
    return { ...row, [column.id]: next };
  }
  if (typeof current === "number") {
    const parsed = Number(value.replace(/,/g, ""));
    if (value.trim() === "" || !Number.isFinite(parsed)) return row;
    next = parsed;
  } else if (typeof current === "boolean") {
    next = value === "true";
  }
  return { ...row, [column.id]: next };
}

export function createGlassTableDraft<T extends object>(
  columns: GlassTableEditableColumn<T>[],
  row: T,
): GlassTableDraft {
  return Object.fromEntries(
    columns
      .filter((column) => isGlassTableColumnEditable(column, row))
      .map((column) => [column.id, glassTableEditValue(column, row)]),
  );
}

export function buildGlassTableRowUpdate<T extends object>(
  id: string,
  columns: GlassTableEditableColumn<T>[],
  row: T,
  draft: GlassTableDraft,
): GlassTableRowUpdate<T> {
  let after = row;
  const changes: GlassTableChange[] = [];
  for (const column of columns) {
    const value = draft[column.id];
    if (value === undefined || value === glassTableEditValue(column, row)) continue;
    const next = applyGlassTableEdit(column, after, value);
    if (next === after) continue;
    const before = column.text(after);
    const updated = column.text(next);
    after = next;
    if (before !== updated) {
      changes.push({ columnId: column.id, header: column.header, before, after: updated });
    }
  }
  return { id, before: row, after, changes };
}

export function isGlassTableEditPopup(target: Element, baseline: Set<Element>): boolean {
  if (target.closest("[data-glass-popup], [data-table-edit-popup]")) return true;
  let node: Element | null = target;
  while (node && node.parentElement && node.parentElement !== document.body) {
    node = node.parentElement;
  }
  return Boolean(node && node.parentElement === document.body && !baseline.has(node));
}

export function isGlassTableXScrollbar(row: HTMLElement | undefined, target: Element): boolean {
  const viewport = row?.closest(".scroll-area-viewport");
  const area = viewport?.parentElement?.parentElement;
  if (!viewport || !area) return false;
  const track = target.closest(".scroll-area-track-x");
  if (track && track.parentElement === area) return true;
  return target === area && Boolean(area.querySelector(":scope > .scroll-area-track-x"));
}

export function hasGlassTableEditPopup(): boolean {
  return Boolean(document.querySelector("[data-glass-popup], [data-table-edit-popup]"));
}
