import { useState, type ReactNode } from "react";
import { Copy, FileSpreadsheet, FileText } from "lucide-react";
import { GlassCardHeader, GlassCardTitle } from "@/components/ui/card";
import { SearchField } from "@/components/ui/form";
import { TableColumnPicker } from "../column";
import type { GlassTableHeaderDefaults, TableColumnOption, TableExportColumn, TableMetrics } from "../shareLogic";
import { downloadBlob, downloadText, toCsv, toTsv } from "./shareLogic/table-export";
import { TableHeaderAction, TableHeaderActions } from "./shareLogic/table-header-actions";
import { toXlsx } from "./shareLogic/table-xlsx";

type TableToolbarProps = {
  title: string;
  extra?: ReactNode;
  actions?: GlassTableHeaderDefaults;
  metrics: TableMetrics;
  searchPlaceholder: string;
  query: string;
  onQueryChange: (value: string) => void;
  exportColumns: () => TableExportColumn[];
  columns: TableColumnOption[];
  onToggleColumn: (id: string, visible: boolean) => void;
  onToggleAllColumns: (visible: boolean) => void;
};

export function TableToolbar({
  title,
  extra,
  actions,
  metrics,
  searchPlaceholder,
  query,
  onQueryChange,
  exportColumns,
  columns,
  onToggleColumn,
  onToggleAllColumns,
}: TableToolbarProps) {
  const [copied, setCopied] = useState(false);
  const showSearch = actions?.searchBox ?? true;
  const showCopy = actions?.copy ?? true;
  const showCsv = actions?.csv ?? true;
  const showXlsx = actions?.xlsx ?? true;
  const showFieldSelection = actions?.fieldSelection ?? true;
  const showActions = showCopy || showCsv || showXlsx || showFieldSelection;
  const filename = title || "table";

  if (!title && !extra && !showSearch && !showActions) return null;

  const copyRows = async () => {
    try {
      await navigator.clipboard.writeText(toTsv(exportColumns()));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <GlassCardHeader
      className="flex-row flex-wrap items-center justify-between"
      style={{ marginBottom: metrics.headerGap, gap: metrics.toolbarGap }}
    >
      <div className="flex min-w-0 flex-wrap items-center" style={{ gap: metrics.toolbarGap }}>
        {title ? <GlassCardTitle>{title}</GlassCardTitle> : null}
        {extra}
      </div>
      {showSearch || showActions ? (
        <div className="flex flex-wrap items-center" style={{ gap: metrics.searchGap }}>
          {showSearch ? (
            <div style={{ width: metrics.searchWidth }}>
              <SearchField
                aria-label="查詢"
                placeholder={searchPlaceholder}
                size="sm"
                submit={false}
                value={query}
                onValueChange={onQueryChange}
              />
            </div>
          ) : null}
          {showActions ? (
            <TableHeaderActions>
              {showCopy ? (
                <TableHeaderAction
                  label={copied ? "已複製" : "複製"}
                  onClick={() => {
                    void copyRows();
                  }}
                >
                  <Copy className="size-4" />
                </TableHeaderAction>
              ) : null}
              {showCsv ? (
                <TableHeaderAction
                  label="匯出 CSV"
                  onClick={() =>
                    downloadText(`${filename}.csv`, toCsv(exportColumns()), "text/csv;charset=utf-8")
                  }
                >
                  <FileText className="size-4" />
                </TableHeaderAction>
              ) : null}
              {showXlsx ? (
                <TableHeaderAction
                  label="匯出 Excel"
                  onClick={() =>
                    downloadBlob(
                      `${filename}.xlsx`,
                      new Blob([toXlsx(exportColumns())], {
                        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                      }),
                    )
                  }
                >
                  <FileSpreadsheet className="size-4" />
                </TableHeaderAction>
              ) : null}
              {showFieldSelection ? (
                <TableColumnPicker
                  columns={columns}
                  onToggle={onToggleColumn}
                  onToggleAll={onToggleAllColumns}
                />
              ) : null}
            </TableHeaderActions>
          ) : null}
        </div>
      ) : null}
    </GlassCardHeader>
  );
}
