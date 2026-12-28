import { useCssPx } from "./css-px";

export const DEFAULT_PAGE_SIZES = [10, 20, 50, 100];

export const TABLE_ACTION_WIDTH = 88;

export function positiveInteger(value: number | undefined, fallback: number): number {
  return value !== undefined && Number.isFinite(value) && value >= 1 ? Math.round(value) : fallback;
}

export function useTableMetrics(viewportRowCount?: number) {
  const cardPadding = useCssPx("--table-card-padding-px", 24);
  const radius = useCssPx("--table-radius", 24);
  const rowHeight = useCssPx("--table-row-height", 40);
  const headerGap = useCssPx("--table-header-gap", 4);
  const footerGap = useCssPx("--table-footer-gap", 4);
  const scrollGap = useCssPx("--table-scroll-gap", 8);
  const xBarSpace = useCssPx("--table-x-bar-space", 16);
  const toolbarGap = useCssPx("--table-toolbar-gap", 16);
  const searchWidth = useCssPx("--table-search-width", 160);
  const searchGap = useCssPx("--table-search-gap", 8);
  const controlHeight = useCssPx("--table-control-height", 32);
  const selectorGap = useCssPx("--table-selector-gap", 16);
  const footerInnerGap = useCssPx("--table-footer-inner-gap", 16);
  const pageGap = useCssPx("--table-page-gap", 8);
  const pageInset = useCssPx("--table-page-inset", 4);
  const pageMinWidth = useCssPx("--table-page-min-width", 32);
  const pageSizeWidth = useCssPx("--table-page-size-width", 96);
  const pageSizeGap = useCssPx("--table-page-size-gap", 8);
  const actionWidth = useCssPx("--table-action-width", TABLE_ACTION_WIDTH);
  const tokenViewportRows = Math.max(1, Math.round(useCssPx("--table-viewport-rows", 10)));
  return {
    cardPadding,
    radius,
    rowHeight,
    headerGap,
    footerGap,
    scrollGap,
    xBarSpace,
    toolbarGap,
    searchWidth,
    searchGap,
    controlHeight,
    selectorGap,
    footerInnerGap,
    pageGap,
    pageInset,
    pageMinWidth,
    pageSizeWidth,
    pageSizeGap,
    actionWidth,
    viewportRows: positiveInteger(viewportRowCount, tokenViewportRows),
  };
}

export type TableMetrics = ReturnType<typeof useTableMetrics>;
