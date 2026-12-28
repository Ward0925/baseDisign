import { useEffect, useMemo } from "react";
import { useTable, type ColumnDef } from "@tanstack/react-table";
import type { TableColumnsState } from "../column";
import type { GlassTableColumn, TableExportColumn } from "../shareLogic";
import { glassTableFeatures, type GlassTableFeatures } from "./shareLogic/table-features";
import { filterGlassTableRows } from "./shareLogic/table-search";

type Options<T extends object> = {
  columns: GlassTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  query: string;
  columnState: TableColumnsState<T>;
  defaultPageSize: number;
  paginated: boolean;
};

export function useTableData<T extends object>({
  columns,
  rows,
  rowKey,
  query,
  columnState,
  defaultPageSize,
  paginated,
}: Options<T>) {
  const tableColumns = useMemo<ColumnDef<GlassTableFeatures, T>[]>(
    () =>
      columns.map((column) => ({
        id: column.id,
        accessorFn: (row) => column.text(row),
        header: column.header,
        sortFn: "table",
        cell: ({ row }) => (column.cell ? column.cell(row.original) : column.text(row.original)),
      })),
    [columns],
  );

  const visibility = columnState.visibility;
  const searchedRows = useMemo(
    () => filterGlassTableRows(rows, columns, query, visibility),
    [rows, columns, query, visibility],
  );

  const table = useTable({
    features: glassTableFeatures,
    columns: tableColumns,
    data: searchedRows,
    getRowId: (row) => rowKey(row),
    enableSortingRemoval: true,
    enableMultiSort: true,
    sortDescFirst: false,
    state: {
      columnVisibility: visibility,
      columnOrder: columnState.order,
    },
    onColumnVisibilityChange: columnState.onVisibilityChange,
    onColumnOrderChange: columnState.onOrderChange,
    initialState: {
      pagination: { pageIndex: 0, pageSize: defaultPageSize },
    },
  });

  useEffect(() => {
    table.setSorting((current) => {
      const next = current.filter((sort) => visibility[sort.id] !== false);
      return next.length === current.length ? current : next;
    });
  }, [visibility, table]);

  const filteredRows = table.getFilteredRowModel().rows;
  const sortedRows = table.getSortedRowModel().rows;
  const pageRows = paginated ? table.getRowModel().rows : sortedRows;
  const visibleColumns = table.getVisibleLeafColumns();

  const resetPage = () => table.setPageIndex(0);
  const resetSearchPage = () => {
    if (query) resetPage();
  };

  return {
    table,
    pageRows,
    visibleColumns,
    total: filteredRows.length,
    resetPage,
    options: table.getAllLeafColumns().map((column) => ({
      id: column.id,
      header: String(column.columnDef.header ?? column.id),
      visible: column.getIsVisible(),
    })),
    toggleColumn: (id: string, visible: boolean) => {
      table.getColumn(id)?.toggleVisibility(visible);
      resetSearchPage();
    },
    toggleAllColumns: (visible: boolean) => {
      columnState.setAllVisible(visible);
      resetSearchPage();
    },
    resetColumns: () => {
      columnState.resetVisibility();
      resetSearchPage();
    },
    cycleSort: (id: string) => {
      const column = table.getColumn(id);
      if (!column?.getCanSort()) return;
      column.toggleSorting(undefined, true);
      resetPage();
    },
    exportColumns: (): TableExportColumn[] =>
      visibleColumns.map((column) => {
        const source = columnState.byId[column.id];
        return {
          header: source?.header ?? String(column.columnDef.header ?? column.id),
          values: sortedRows.map((row) =>
            source ? source.text(row.original) : String(row.getValue(column.id) ?? ""),
          ),
        };
      }),
  };
}

export type TableDataState<T extends object> = ReturnType<typeof useTableData<T>>;
export type TableDataRow<T extends object> = TableDataState<T>["pageRows"][number];
