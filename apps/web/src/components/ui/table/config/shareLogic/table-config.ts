import { createElement, isValidElement, type ComponentType, type ReactNode } from "react";
import type { GlassSelectOption } from "@/components/ui/form";
import type { CalendarEra } from "@/components/ui/shareLogic/taipei-time";
import type {
  GlassTableColumn,
  GlassTableColumnEdit,
  GlassTableConfig,
  GlassTableEditExecution,
  GlassTableEraMode,
} from "../../shareLogic";

type ConfigurableColumn<T> = GlassTableColumn<T>;
export function splitGlassTableFields(value?: string): string[] {
  return (value ?? "")
    .split(/[,，]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function fieldLookup<T>(columns: ConfigurableColumn<T>[]) {
  const ids = new Map<string, string>();
  for (const column of columns) {
    if (!ids.has(column.header)) ids.set(column.header, column.id);
  }
  for (const column of columns) ids.set(column.id, column.id);
  return (name: string) => ids.get(name.trim());
}

export function inferGlassTableColumns<T extends object>(keys: string[]): ConfigurableColumn<T>[] {
  return keys.map((key) => ({
    id: key,
    header: key,
    text: (row) => {
      const value = (row as Record<string, unknown>)[key];
      return value === undefined || value === null ? "" : String(value);
    },
  }));
}

function toEra(mode?: GlassTableEraMode): CalendarEra {
  return mode === "民國" || mode === "roc" ? "roc" : "gregorian";
}

function toEdit<T>(
  execution: GlassTableEditExecution,
  current: GlassTableColumnEdit<T> | false | undefined,
): GlassTableColumnEdit<T> {
  const base = current || {};
  const { value, apply, render } = base;
  const shared = { value, apply, render };
  switch (execution.type) {
    case "select":
      return {
        ...shared,
        type: "select",
        options: execution.option.map<GlassSelectOption>((option) => ({
          label: option.label,
          value: String(option.value),
          disabled: option.disabled,
        })),
        searchable: execution.search ?? false,
      };
    case "date":
    case "datetime":
      return { ...shared, type: execution.type, era: toEra(execution.mode) };
    case "time":
      return { ...shared, type: "time" };
    default:
      return shared;
  }
}

export function applyGlassTableConfigColumns<T extends object, C extends ConfigurableColumn<T>>(
  columns: C[],
  content: GlassTableConfig<T>["content"],
): C[] {
  if (!content) return columns;
  const find = fieldLookup(columns);
  const idsOf = (value?: string) =>
    new Set(splitGlassTableFields(value).map(find).filter((id): id is string => Boolean(id)));
  const hidden = idsOf(content.hideField);
  const left = idsOf(content.fixedColumn?.left);
  const right = idsOf(content.fixedColumn?.right);
  const execution = content.edit?.execution;
  const edits = new Map<string, GlassTableEditExecution>();
  for (const [name, entry] of Object.entries(execution ?? {})) {
    const id = find(name);
    if (id && entry) edits.set(id, entry);
  }

  return columns.map((column) => {
    const next = { ...column };
    if (hidden.has(column.id)) next.defaultHidden = true;
    if (left.has(column.id)) next.pinned = "start";
    else if (right.has(column.id)) next.pinned = "end";
    if (execution) {
      const entry = edits.get(column.id);
      next.edit = entry ? toEdit(entry, column.edit) : false;
    }
    return next;
  });
}

export function renderGlassTableHeaderComponent(component: ReactNode | ComponentType | undefined): ReactNode {
  if (component === undefined || component === null) return undefined;
  if (typeof component === "function") return createElement(component as ComponentType);
  if (typeof component === "object" && !isValidElement(component) && "$$typeof" in component) {
    const kind = (component as { $$typeof: symbol }).$$typeof;
    if (["react.memo", "react.forward_ref", "react.lazy"].some((name) => kind === Symbol.for(name))) {
      return createElement(component as unknown as ComponentType);
    }
  }
  return component as ReactNode;
}
