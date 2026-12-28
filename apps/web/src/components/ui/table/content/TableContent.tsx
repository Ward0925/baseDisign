import { useEffect, useLayoutEffect, useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { ScrollArea } from "@/components/ui/scroll";
import type { TableMetrics } from "../shareLogic";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../table";
import type { TableContentState } from "./shareLogic/content-state";
import { TableBodyRow } from "./shareLogic/TableBodyRow";
import { TableHeadRows } from "./shareLogic/TableHeadRows";
import { copyTableHeaderWidths } from "./shareLogic/table-column-widths";
import { applyGlassTableWheel } from "./shareLogic/table-wheel";
import { usePageStickyOffset } from "./shareLogic/use-page-sticky-offset";
import { usePinnedTableHeader } from "./shareLogic/use-pinned-table-header";

export function TableContent<T extends object>({
  state,
  metrics,
}: {
  state: TableContentState<T>;
  metrics: TableMetrics;
}) {
  const { data, columns, pin, edit, showYAxis, showPinToggle, showActions, batchEditable, wrap } = state;
  const { table, pageRows, visibleColumns } = data;
  const { rowHeight, scrollGap, viewportRows, xBarSpace, radius } = metrics;
  const blockRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLTableSectionElement | null>(null);
  const pinBarRef = useRef<HTMLDivElement | null>(null);
  const pinScrollRef = useRef<HTMLDivElement | null>(null);

  const stickyOffset = usePageStickyOffset();
  const sticky = usePinnedTableHeader({ blockRef, viewportRef, headerRef, stickyOffset });

  const rowVirtualizer = useVirtualizer({
    count: pageRows.length,
    getScrollElement: () => viewportRef.current,
    estimateSize: () => rowHeight,
    measureElement: wrap ? (element) => element.getBoundingClientRect().height : undefined,
    overscan: 8,
  });

  useLayoutEffect(() => {
    if (wrap) return;
    for (let index = 0; index < pageRows.length; index += 1) rowVirtualizer.resizeItem(index, rowHeight);
  }, [wrap, rowHeight, pageRows.length, rowVirtualizer]);
  const virtualRows = rowVirtualizer.getVirtualItems();
  const useVirtualRows = virtualRows.length > 0;
  const paddingTop = useVirtualRows ? (virtualRows[0]?.start ?? 0) : 0;
  const paddingBottom = useVirtualRows
    ? rowVirtualizer.getTotalSize() - (virtualRows[virtualRows.length - 1]?.end ?? 0)
    : 0;
  const pageRowCount = Math.max(pageRows.length, 1);
  const visibleCount = showYAxis ? Math.min(pageRowCount, viewportRows) : pageRowCount;
  const viewportHeight = (visibleCount + 1) * rowHeight + scrollGap + xBarSpace;
  const visibleColumnCount = Math.max(visibleColumns.length + (showActions ? 1 : 0), 1);
  const editingId = edit.editing?.id;
  const measurePin = pin.measure;

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const sourceTable = viewport?.querySelector("table") ?? null;
    if (!viewport || !sourceTable) return;

    const sync = () => {
      copyTableHeaderWidths(sourceTable, pinBarRef.current?.querySelector("table") ?? null);
      const style = getComputedStyle(viewport);
      const padding =
        (Number.parseFloat(style.paddingLeft) || 0) + (Number.parseFloat(style.paddingRight) || 0);
      const pinScroll = pinScrollRef.current;
      if (pinScroll) {
        const width = Math.max(viewport.clientWidth - padding, 0);
        pinScroll.style.width = width ? `${width}px` : "";
        pinScroll.scrollLeft = viewport.scrollLeft;
      }
      measurePin(sourceTable);
    };

    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(viewport);
    observer.observe(sourceTable);
    const mutations = new MutationObserver(sync);
    mutations.observe(viewport, { attributes: true, attributeFilter: ["style", "class"] });
    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, [
    measurePin,
    showPinToggle,
    showActions,
    editingId,
    batchEditable,
    columns.byId,
    pageRows,
    sticky.pinned,
    sticky.scrollLeft,
    sticky.width,
    table.state.pagination.pageSize,
    rowHeight,
    showYAxis,
    useVirtualRows,
    table.state.sorting,
    table.state.columnVisibility,
    table.state.columnOrder,
  ]);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || !sticky.pinned) return;
    const follow = () => {
      if (pinScrollRef.current) pinScrollRef.current.scrollLeft = viewport.scrollLeft;
    };
    follow();
    viewport.addEventListener("scroll", follow, { passive: true });
    return () => viewport.removeEventListener("scroll", follow);
  }, [sticky.pinned, sticky.scrollLeft]);

  useEffect(() => {
    if (!editingId) return;
    const row = [...(viewportRef.current?.querySelectorAll<HTMLElement>("tr[data-table-row-id]") ?? [])].find(
      (node) => node.dataset.tableRowId === editingId,
    );
    row
      ?.querySelector<HTMLElement>("[data-table-cell-editor] input, [data-table-cell-editor] button")
      ?.focus({ preventScroll: true });
  }, [editingId]);

  useEffect(() => {
    const block = blockRef.current;
    if (!block) return;
    const onWheel = (event: WheelEvent) => {
      const viewport = viewportRef.current;
      if (!viewport) return;
      event.preventDefault();
      event.stopPropagation();
      applyGlassTableWheel(viewport, event, showYAxis);
    };
    block.addEventListener("wheel", onWheel, { passive: false, capture: true });
    return () => block.removeEventListener("wheel", onWheel, true);
  }, [showYAxis]);

  const message =
    visibleColumns.length === 0 ? "沒有顯示的欄位" : pageRows.length === 0 ? "沒有符合的資料" : null;

  return (
    <div ref={blockRef} className="relative min-w-0">
      <div className="sticky z-10 h-0" style={{ top: sticky.stickyTop }}>
        {sticky.pinned ? (
          <div
            ref={pinBarRef}
            aria-hidden
            data-table-header-pin=""
            className="relative overflow-hidden"
            style={{ borderTopLeftRadius: radius, borderTopRightRadius: radius }}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[rgb(var(--glass-rgb)/0.88)] backdrop-blur-md"
            />
            <div ref={pinScrollRef} className="relative overflow-hidden">
              <div className="relative min-w-max">
                <Table className="min-w-max border-separate border-spacing-0">
                  <TableHeader>
                    <TableHeadRows state={state} />
                  </TableHeader>
                </Table>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <div
        className="min-w-0 overflow-hidden"
        style={{ borderRadius: radius, ...(showYAxis ? { height: viewportHeight } : undefined) }}
      >
        <ScrollArea
          axis={showYAxis ? "both" : "x"}
          className={showYAxis ? "h-full min-w-0" : "min-w-0"}
          viewportClassName="rounded-[var(--table-radius)]"
          viewportStyle={{ paddingBottom: scrollGap }}
          outerGutter
          viewportRef={viewportRef}
        >
          <div className="relative min-w-max" style={showYAxis ? { minHeight: "100%" } : undefined}>
            <Table className="min-w-max border-separate border-spacing-0">
              <TableHeader
                ref={headerRef}
                className={sticky.pinned ? "invisible" : showYAxis ? "sticky top-0 z-[1]" : undefined}
              >
                <TableHeadRows state={state} />
              </TableHeader>
              <TableBody>
                {message ? (
                  <TableRow>
                    <TableCell className="text-muted-foreground" colSpan={visibleColumnCount}>
                      {message}
                    </TableCell>
                  </TableRow>
                ) : (
                  <>
                    {paddingTop > 0 ? (
                      <TableRow>
                        <TableCell className="p-0" colSpan={visibleColumnCount} style={{ height: paddingTop }} />
                      </TableRow>
                    ) : null}
                    {(useVirtualRows ? virtualRows : pageRows.map((_, index) => ({ index }))).map(
                      (virtualRow) => {
                        const row = pageRows[virtualRow.index];
                        return row ? (
                          <TableBodyRow
                            key={row.id}
                            row={row}
                            state={state}
                            rowIndex={virtualRow.index}
                            measure={wrap ? rowVirtualizer.measureElement : undefined}
                          />
                        ) : null;
                      },
                    )}
                    {paddingBottom > 0 ? (
                      <TableRow>
                        <TableCell
                          className="p-0"
                          colSpan={visibleColumnCount}
                          style={{ height: paddingBottom }}
                        />
                      </TableRow>
                    ) : null}
                  </>
                )}
              </TableBody>
            </Table>
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
