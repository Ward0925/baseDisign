import type { TableDataRow } from "../../data";
import { glassTableEditValue, isGlassTableColumnEditable, TableCellEditor, TableRowActions } from "../../edit";
import { GlassTablePinCellContent, tableActionCellStyle } from "../../pin";
import { GlassTooltip } from "@/components/ui/tooltip";
import { TableCell, TableRow } from "../../table";
import type { TableContentState } from "./content-state";

export function TableBodyRow<T extends object>({
  row,
  state,
  rowIndex,
  measure,
}: {
  row: TableDataRow<T>;
  state: TableContentState<T>;
  rowIndex: number;
  measure?: (node: HTMLTableRowElement | null) => void;
}) {
  const { data, columns, pin, edit, editable, batchEditable, showActions, wrap } = state;
  const { table } = data;
  const editing = edit.editing?.id === row.id ? edit.editing : null;
  const pendingDelete = edit.isPendingDelete(row.id);
  const inlineBatch = batchEditable && !editable;
  const staged = batchEditable && editable && !editing ? edit.stagedRow(row.original) : null;

  return (
    <TableRow
      ref={measure}
      data-index={rowIndex}
      data-table-row-id={row.id}
      data-table-row-editing={editing ? "" : undefined}
      className={pendingDelete ? "line-through opacity-50" : undefined}
      onDoubleClick={
        editable && !editing
          ? (event) => {
              if ((event.target as Element).closest("button, input, a")) return;
              window.getSelection()?.removeAllRanges();
              edit.start(row.original);
            }
          : undefined
      }
    >
      {row.getVisibleCells().map((cell) => {
        const id = cell.column.id;
        const { dragging, dropTarget } = columns.dragState(id);
        const source = columns.byId[id];
        const content =
          staged && staged !== row.original ? (
            source.cell ? source.cell(staged) : source.text(staged)
          ) : (
            <table.FlexRender cell={cell} />
          );
        const showEditor =
          (Boolean(editing) || inlineBatch) && isGlassTableColumnEditable(source, row.original);
        const editorValue = editing
          ? (editing.draft[source.id] ?? "")
          : inlineBatch
            ? edit.pendingValue(row.original, source)
            : "";
        return (
          <TableCell
            key={cell.id}
            data-column-id={id}
            className={`border-b border-border ${
              wrap ? "h-auto min-h-[var(--table-row-height)] whitespace-normal" : ""
            } ${dropTarget ? "bg-[rgb(var(--glass-rgb)/0.56)]" : ""}`}
            style={{
              ...pin.cellStyle(id, "body"),
              maxWidth: "var(--table-cell-max-width)",
              ...(dragging ? { opacity: 0.4 } : undefined),
            }}
          >
            <GlassTablePinCellContent pinned={pin.isPinned(id)}>
              {showEditor ? (
                <TableCellEditor
                  column={source}
                  row={row.original}
                  value={editorValue}
                  placeholder={source.text(row.original)}
                  changed={inlineBatch && editorValue !== glassTableEditValue(source, row.original)}
                  onChange={(value) =>
                    editing
                      ? edit.changeDraft(source.id, value)
                      : edit.changePending(row.original, source.id, value)
                  }
                />
              ) : (
                <GlassTooltip block content={wrap ? undefined : source.text(row.original)}>
                  <span
                    className={wrap ? "block min-w-0 whitespace-normal break-words" : "block truncate"}
                    style={{ maxWidth: "var(--table-cell-max-width)" }}
                  >
                    {content}
                  </span>
                </GlassTooltip>
              )}
            </GlassTablePinCellContent>
          </TableCell>
        );
      })}
      {showActions ? (
        <TableCell data-table-actions="" className="border-b border-border" style={tableActionCellStyle("body")}>
          <GlassTablePinCellContent pinned fill>
            <TableRowActions
              editing={Boolean(editing)}
              onEdit={() => edit.start(row.original)}
              onUpdate={edit.update}
              onDelete={edit.remove}
            />
          </GlassTablePinCellContent>
        </TableCell>
      ) : null}
    </TableRow>
  );
}
