import { ChevronLeft, ChevronRight } from "lucide-react";
import { GlassButton } from "@/components/ui/button";
import { GlassTooltip } from "@/components/ui/tooltip";
import { GlassCardFooter } from "@/components/ui/card";
import { GlassSelect } from "@/components/ui/form";
import { GlassToggleGroup, GlassToggleItem } from "@/components/ui/toggle";
import type { TableDataState } from "../data";
import type { TableMetrics } from "../shareLogic";
import { visibleTablePages } from "./shareLogic/table-pagination";

type TableFooterProps<T extends object> = {
  data: TableDataState<T>;
  metrics: TableMetrics;
  pageSizeOptions: number[];
  showRecordCount: boolean;
  showPageSwitch: boolean;
  showPageSize: boolean;
};

export function TableFooter<T extends object>({
  data,
  metrics,
  pageSizeOptions,
  showRecordCount,
  showPageSwitch,
  showPageSize,
}: TableFooterProps<T>) {
  if (!showRecordCount && !showPageSwitch && !showPageSize) return null;
  const { table } = data;
  const pageCount = Math.max(table.getPageCount(), 1);
  const currentPage = table.state.pagination.pageIndex + 1;
  const pageSize = table.state.pagination.pageSize;

  return (
    <GlassCardFooter
      className="flex-wrap justify-between"
      style={{ marginTop: metrics.footerGap, gap: metrics.footerInnerGap }}
    >
      {showRecordCount ? (
        <p className="text-base leading-6 text-muted-foreground">共 {data.total} 筆</p>
      ) : null}
      {showPageSwitch || showPageSize ? (
        <div className="ml-auto flex flex-wrap items-center" style={{ gap: metrics.footerInnerGap }}>
          {showPageSwitch ? (
            <div className="flex items-center" style={{ gap: metrics.pageGap }}>
              <GlassTooltip content="上一頁">
              <GlassButton
                size="sm"
                aria-label="上一頁"
                disabled={!table.getCanPreviousPage()}
                onClick={() => table.previousPage()}
              >
                <ChevronLeft className="size-4" />
              </GlassButton>
              </GlassTooltip>
              <GlassToggleGroup
                compact
                aria-label="頁碼"
                value={String(currentPage)}
                onValueChange={(value) => table.setPageIndex(Number(value) - 1)}
              >
                {visibleTablePages(currentPage, pageCount).map((item, index) =>
                  item === "ellipsis" ? (
                    <span
                      key={`ellipsis-${index}`}
                      className="flex items-center text-base leading-6 text-muted-foreground"
                      style={{
                        height: metrics.controlHeight,
                        paddingInline: metrics.pageInset,
                      }}
                    >
                      …
                    </span>
                  ) : (
                    <GlassToggleItem
                      key={item}
                      value={String(item)}
                      aria-label={`第 ${item} 頁`}
                      aria-current={item === currentPage ? "page" : undefined}
                      className="justify-center"
                      style={{
                        minWidth: metrics.pageMinWidth,
                        paddingInline: metrics.pageInset,
                      }}
                    >
                      {item}
                    </GlassToggleItem>
                  ),
                )}
              </GlassToggleGroup>
              <GlassTooltip content="下一頁">
              <GlassButton
                size="sm"
                aria-label="下一頁"
                disabled={!table.getCanNextPage()}
                onClick={() => table.nextPage()}
              >
                <ChevronRight className="size-4" />
              </GlassButton>
              </GlassTooltip>
            </div>
          ) : null}
          {showPageSize ? (
            <div className="flex items-center" style={{ gap: metrics.pageSizeGap }}>
              <div style={{ width: metrics.pageSizeWidth }}>
                <GlassSelect
                  aria-label="顯示筆數"
                  size="sm"
                  value={String(pageSize)}
                  options={pageSizeOptions.map((size) => ({ value: String(size), label: String(size) }))}
                  onValueChange={(value) => {
                    table.setPageSize(Number(value));
                    table.setPageIndex(0);
                  }}
                />
              </div>
              <span className="text-base leading-6 text-muted-foreground">筆</span>
            </div>
          ) : null}
        </div>
      ) : null}
    </GlassCardFooter>
  );
}
