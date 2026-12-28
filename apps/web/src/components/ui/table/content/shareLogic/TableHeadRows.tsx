import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { GlassTablePinCellContent, TablePinCheckbox, tableActionCellStyle } from "../../pin";
import { TableHead, TableRow } from "../../table";
import type { TableContentState } from "./content-state";

export function TableHeadRows<T extends object>({ state }: { state: TableContentState<T> }) {
  const { data, columns, pin, showYAxis, showPinToggle, showActions, wrap } = state;
  const { table } = data;

  return table.getHeaderGroups().map((headerGroup) => (
    <TableRow key={headerGroup.id}>
      {headerGroup.headers.map((header) => {
        const id = header.column.id;
        const sorted = header.column.getIsSorted();
        const canSort = header.column.getCanSort();
        const source = columns.byId[id];
        const label = source?.header ?? String(header.column.columnDef.header ?? "");
        const sortIndex = header.column.getSortIndex();
        const showSortIndex = table.state.sorting.length > 1 && sortIndex >= 0;
        const pinned = pin.isPinned(id);
        const { dragging, dropTarget } = columns.dragState(id);
        return (
          <TableHead
            key={header.id}
            aria-label={label}
            aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : "none"}
            className={`border-b border-border ${
              wrap ? "h-auto min-h-[var(--table-row-height)] whitespace-normal" : ""
            } ${
              pinned
                ? "bg-transparent"
                : showYAxis
                  ? "sticky top-0 z-[1] bg-[rgb(var(--glass-rgb)/0.88)] backdrop-blur-md"
                  : "bg-[rgb(var(--glass-rgb)/0.88)] backdrop-blur-md"
            } ${dragging ? "cursor-grabbing" : "cursor-grab"} ${
              dropTarget ? "bg-[rgb(var(--glass-rgb)/0.56)]" : ""
            }`}
            style={{
              ...pin.cellStyle(id, "header"),
              maxWidth: "var(--table-cell-max-width)",
              ...(dragging ? { opacity: 0.4 } : undefined),
            }}
            {...columns.drag.getHeaderProps(id)}
          >
            <GlassTablePinCellContent pinned={pinned} fill>
              <div
                className="flex h-full w-full items-center"
                style={{ gap: "var(--table-header-inner-gap)" }}
              >
                {header.isPlaceholder || !showPinToggle ? null : (
                  <TablePinCheckbox
                    label={label}
                    side={pin.pinning[id] ?? false}
                    onChange={(side) => pin.setPin(id, side)}
                  />
                )}
                {header.isPlaceholder ? null : canSort ? (
                  <button
                    type="button"
                    aria-label={label}
                    className={`flex h-full min-w-0 flex-1 items-center font-semibold ${
                      wrap ? "whitespace-normal" : "whitespace-nowrap"
                    } ${
                      sorted ? "text-foreground" : "text-muted-foreground"
                    }`}
                    onClick={() => {
                      if (columns.drag.consumeClick()) return;
                      data.cycleSort(id);
                    }}
                  >
                    <span
                      className={
                        wrap
                          ? "min-w-0 flex-1 whitespace-normal break-words text-center"
                          : "min-w-0 flex-1 truncate text-center"
                      }
                      style={{ maxWidth: "var(--table-cell-max-width)" }}
                    >
                      {label}
                    </span>
                    {showSortIndex ? (
                      <span
                        aria-hidden
                        data-table-sort-index=""
                        className="ml-2 flex shrink-0 items-center justify-center rounded-full px-1 text-base leading-6"
                        style={{
                          height: "var(--table-sort-index-size)",
                          minWidth: "var(--table-sort-index-size)",
                          background: "var(--glass-indicator)",
                          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.3), 0 2px 10px rgba(0,0,0,0.18)",
                        }}
                      >
                        {sortIndex + 1}
                      </span>
                    ) : null}
                    {sorted === "asc" ? (
                      <ArrowUp className="size-4 shrink-0" />
                    ) : sorted === "desc" ? (
                      <ArrowDown className="size-4 shrink-0" />
                    ) : (
                      <ChevronsUpDown className="size-4 shrink-0" />
                    )}
                  </button>
                ) : (
                  <table.FlexRender header={header} />
                )}
              </div>
            </GlassTablePinCellContent>
          </TableHead>
        );
      })}
      {showActions ? (
        <TableHead
          data-table-actions=""
          className="border-b border-border bg-transparent"
          style={tableActionCellStyle("header")}
        >
          <GlassTablePinCellContent pinned fill>
            <div className="flex h-full items-center justify-center">操作</div>
          </GlassTablePinCellContent>
        </TableHead>
      ) : null}
    </TableRow>
  ));
}
