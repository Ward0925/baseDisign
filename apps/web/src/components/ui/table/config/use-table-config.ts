import { useMemo } from "react";
import {
  DEFAULT_PAGE_SIZES,
  glassTableFallbackRowKey,
  positiveInteger,
  type GlassTableColumn,
  type GlassTableConfigProps,
  type GlassTableViewProps,
} from "../shareLogic";
import {
  applyGlassTableConfigColumns,
  inferGlassTableColumns,
  renderGlassTableHeaderComponent,
} from "./shareLogic/table-config";

export function useTableConfig<T extends object>({
  config,
  columns,
  rowKey = glassTableFallbackRowKey,
  ...rest
}: GlassTableConfigProps<T>): GlassTableViewProps<T> {
  const { data, card, header, content, footer } = config;
  const inferredKeys = columns ? "" : JSON.stringify(Object.keys(data[0] ?? {}));
  const contentKey = JSON.stringify(content ?? {});
  const resolvedColumns = useMemo(() => {
    const base: GlassTableColumn<T>[] =
      columns ?? inferGlassTableColumns<T>(JSON.parse(inferredKeys) as string[]);
    return applyGlassTableConfigColumns<T, GlassTableColumn<T>>(base, JSON.parse(contentKey));
  }, [columns, inferredKeys, contentKey]);

  const editMode = content?.edit?.mode;
  const menu = footer?.recordCountMenu;
  const pageMenu = menu || {};
  const defaultPageSize = positiveInteger(pageMenu.default, 10);
  const sizes = (pageMenu.menu ?? DEFAULT_PAGE_SIZES).filter((size) => Number.isFinite(size) && size >= 1);
  const pageSizeOptions = sizes.includes(defaultPageSize)
    ? sizes
    : [...sizes, defaultPageSize].sort((a, b) => a - b);
  const showPageSwitch = footer?.pageSwitch ?? true;

  return {
    ...rest,
    title: header?.title ?? "",
    headerExtra: renderGlassTableHeaderComponent(header?.component),
    headerActions: header?.default,
    columns: resolvedColumns,
    rows: data,
    rowKey,
    showColumnSelector: card?.fieldSelection ?? false,
    showPinToggle: content?.fixedColumn?.checkBox ?? false,
    showYAxis: content?.yScroll?.display ?? false,
    viewportRowCount: content?.yScroll?.columns,
    wrap: content?.wrap ?? false,
    editable: editMode === "Single" || editMode === "single",
    batchEditable: editMode === "batch",
    defaultPageSize,
    pageSizeOptions,
    showRecordCount: footer?.recordCount ?? true,
    showPageSwitch,
    showPageSize: showPageSwitch && menu !== false,
  };
}
