import { useRef, useState } from "react";
import { GlassCard } from "@/components/ui/card";
import { TableColumnDragPreview, TableColumnSelector, useTableColumns } from "./column";
import { TableContent } from "./content";
import { useTableData } from "./data";
import { TableBatchEdit, useTableEdit } from "./edit";
import { TableFooter } from "./footer";
import { TableToolbar } from "./header";
import { useTablePin } from "./pin";
import {
  DEFAULT_PAGE_SIZES,
  useTableMetrics,
  type GlassTableViewProps,
} from "./shareLogic";

export function GlassTableView<T extends object>({
  title,
  headerExtra,
  columns,
  rows,
  rowKey,
  searchPlaceholder = "查詢",
  pageSizeOptions = DEFAULT_PAGE_SIZES,
  defaultPageSize = 10,
  showYAxis = true,
  showColumnSelector = false,
  editable = false,
  batchEditable = false,
  onRowUpdate,
  onRowDelete,
  onBatchUpdate,
  headerActions,
  showPinToggle = true,
  viewportRowCount,
  showRecordCount = true,
  showPageSwitch = true,
  showPageSize = true,
  wrap = false,
}: GlassTableViewProps<T>) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [query, setQuery] = useState("");
  const metrics = useTableMetrics(viewportRowCount);
  const columnState = useTableColumns(columns, rootRef);
  const edit = useTableEdit({
    rows,
    columns,
    rowKey,
    editable,
    batchEditable,
    rootRef,
    onRowUpdate,
    onRowDelete,
    onBatchUpdate,
  });
  const data = useTableData({
    columns,
    rows: edit.dataRows,
    rowKey,
    query: (headerActions?.searchBox ?? true) ? query : "",
    columnState,
    defaultPageSize,
    paginated: showPageSwitch,
  });
  const showActions = editable && columns.some((column) => columnState.visibility[column.id] !== false);
  const pin = useTablePin(columns, showActions ? metrics.actionWidth : 0);
  const { drag } = columnState;

  return (
    <div ref={rootRef} className="min-w-0" data-glass-table="">
      {showColumnSelector ? (
        <TableColumnSelector
          columns={columnState.orderedOptions()}
          onToggle={data.toggleColumn}
          onToggleAll={data.toggleAllColumns}
          onReset={data.resetColumns}
          {...columnState.selectorDrag}
        />
      ) : null}
      <GlassCard className="min-w-0" contentClassName="px-[var(--table-card-padding-px)] py-[var(--table-card-padding-py)]">
        <TableToolbar
          title={title}
          extra={headerExtra}
          actions={headerActions}
          metrics={metrics}
          searchPlaceholder={searchPlaceholder}
          query={query}
          onQueryChange={(value) => {
            setQuery(value);
            data.resetPage();
          }}
          exportColumns={data.exportColumns}
          columns={data.options}
          onToggleColumn={data.toggleColumn}
          onToggleAllColumns={data.toggleAllColumns}
        />
        <TableContent
          metrics={metrics}
          state={{
            data,
            columns: columnState,
            pin,
            edit,
            showYAxis,
            showPinToggle,
            showActions,
            editable,
            batchEditable,
            wrap,
          }}
        />
        {batchEditable ? (
          <TableBatchEdit
            edit={edit}
            rowLabel={(row) => (columns[0] ? columns[0].text(row) : rowKey(row))}
          />
        ) : null}
        <TableFooter
          data={data}
          metrics={metrics}
          pageSizeOptions={pageSizeOptions}
          showRecordCount={showRecordCount}
          showPageSwitch={showPageSwitch}
          showPageSize={showPageSize}
        />
        <TableColumnDragPreview snapshot={drag.snapshot} x={drag.pointer?.x ?? 0} y={drag.pointer?.y ?? 0} />
      </GlassCard>
    </div>
  );
}
