import { useId, type ReactNode } from "react";
import { DateField, DateTimeField, TimeField } from "@/components/ui/time";
import { GlassInput, GlassSelect } from "@/components/ui/form";
import {
  glassTableEditType,
  isGlassTableTimeEdit,
  type GlassTableEditableColumn,
} from "./table-edit";

type TableCellEditorProps<T extends object> = {
  column: GlassTableEditableColumn<T>;
  row: T;
  value: string;
  onChange: (value: string) => void;
  placeholder: ReactNode;
  changed?: boolean;
};

export function TableCellEditor<T extends object>({
  column,
  row,
  value,
  onChange,
  placeholder,
  changed = false,
}: TableCellEditorProps<T>) {
  const edit = column.edit || undefined;
  const type = glassTableEditType(column, row);
  const label = `編輯${column.header}`;
  const id = useId();
  const picker = { id, label, size: "sm" as const, value, onValueChange: onChange };
  const era = edit?.era ?? "gregorian";
  const roc = era === "roc";

  const control = edit?.render ? (
    edit.render({ row, value, onChange })
  ) : type === "select" ? (
    <GlassSelect
      aria-label={label}
      size="sm"
      value={value}
      options={edit?.options ?? []}
      searchable={edit?.searchable ?? false}
      onValueChange={onChange}
    />
  ) : type === "date" ? (
    <DateField {...picker} era={era} placeholder={roc ? "YYY-MM-DD" : undefined} />
  ) : type === "datetime" ? (
    <DateTimeField {...picker} era={era} placeholder={roc ? "YYY-MM-DD HH:mm:ss" : undefined} />
  ) : type === "time" ? (
    <TimeField {...picker} />
  ) : (
    <GlassInput
      aria-label={label}
      size="sm"
      inputMode={type === "number" ? "decimal" : undefined}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );

  return (
    <div
      data-table-cell-editor=""
      data-changed={changed || undefined}
      className="relative rounded-full"
      style={{
        minWidth:
          type === "datetime"
            ? "var(--table-edit-datetime-min)"
            : type === "date"
              ? "var(--table-edit-date-min)"
              : type === "time"
                ? "var(--table-edit-time-min)"
                : "var(--table-edit-input-min)",
        ...(changed ? { boxShadow: "0 0 0 1px var(--update)" } : undefined),
      }}
    >
      <span
        aria-hidden
        className={`invisible block h-0 overflow-hidden ${
          type === "select" || isGlassTableTimeEdit(type) ? "pr-12" : "pr-6"
        }`}
      >
        {placeholder}
      </span>
      <div className="w-0 min-w-full">{control}</div>
    </div>
  );
}
