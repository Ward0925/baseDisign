import type { ComponentType, ReactNode } from "react";
import type { GlassSelectOption } from "@/components/ui/form";
import type { CalendarEra } from "@/components/ui/shareLogic/taipei-time";

export type GlassTablePin = boolean | "start" | "end";

export type GlassTableTimeEditType = "date" | "datetime" | "time";

export type GlassTableEditType = "text" | "number" | "select" | GlassTableTimeEditType;

export type GlassTableEditorProps<T> = {
  row: T;
  value: string;
  onChange: (value: string) => void;
};

export type GlassTableColumnEdit<T> = {
  type?: GlassTableEditType;
  options?: GlassSelectOption[];
  searchable?: boolean;
  era?: CalendarEra;
  value?: (row: T) => string;
  apply?: (row: T, value: string) => T;
  render?: (props: GlassTableEditorProps<T>) => ReactNode;
};

export type GlassTableChange = {
  columnId: string;
  header: string;
  before: string;
  after: string;
};

export type GlassTableRowUpdate<T> = {
  id: string;
  before: T;
  after: T;
  changes: GlassTableChange[];
};

export type GlassTableBatchUpdate<T> = {
  updates: GlassTableRowUpdate<T>[];
  deletes: T[];
};

export type GlassTableColumn<T> = {
  id: string;
  header: string;
  text: (row: T) => string;
  cell?: (row: T) => ReactNode;
  pinned?: GlassTablePin;
  defaultHidden?: boolean;
  edit?: GlassTableColumnEdit<T> | false;
};

export type GlassTableEraMode = "西元" | "民國" | CalendarEra;

export type GlassTableSelectOption = {
  label: string;
  value: string | number | boolean;
  disabled?: boolean;
};

export type GlassTableEditExecution =
  | { type: "input" }
  | { type: "select"; option: GlassTableSelectOption[]; search?: boolean }
  | { type: "date"; mode?: GlassTableEraMode }
  | { type: "datetime"; mode?: GlassTableEraMode }
  | { type: "time" };

export type GlassTableEditMode = "batch" | "Single" | "single";

export type GlassTableHeaderDefaults = {
  searchBox?: boolean;
  copy?: boolean;
  csv?: boolean;
  xlsx?: boolean;
  fieldSelection?: boolean;
};

export type GlassTableConfig<T extends object> = {
  data: T[];
  card?: {
    fieldSelection?: boolean;
  };
  header?: {
    title?: string;
    component?: ReactNode | ComponentType;
    default?: GlassTableHeaderDefaults;
  };
  content?: {
    hideField?: string;
    fixedColumn?: {
      left?: string;
      right?: string;
      checkBox?: boolean;
    };
    yScroll?: {
      display?: boolean;
      columns?: number;
    };
    wrap?: boolean;
    edit?: {
      mode: GlassTableEditMode;
      execution?: Record<string, GlassTableEditExecution>;
    };
  };
  footer?: {
    recordCount?: boolean;
    pageSwitch?: boolean;
    recordCountMenu?: { default?: number; menu?: number[] } | false;
  };
};

type GlassTableCallbacks<T> = {
  searchPlaceholder?: string;
  onRowUpdate?: (update: GlassTableRowUpdate<T>) => void;
  onRowDelete?: (row: T) => void;
  onBatchUpdate?: (batch: GlassTableBatchUpdate<T>) => void;
};

export type GlassTableProps<T extends object> = GlassTableCallbacks<T> & {
  title: string;
  headerExtra?: ReactNode;
  columns: GlassTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  pageSizeOptions?: number[];
  defaultPageSize?: number;
  showYAxis?: boolean;
  showColumnSelector?: boolean;
  editable?: boolean;
  batchEditable?: boolean;
};

export type GlassTableConfigProps<T extends object> = GlassTableCallbacks<T> & {
  config: GlassTableConfig<T>;
  columns?: GlassTableColumn<T>[];
  rowKey?: (row: T) => string;
};

export type GlassTableViewProps<T extends object> = GlassTableProps<T> & {
  headerActions?: GlassTableHeaderDefaults;
  showPinToggle?: boolean;
  viewportRowCount?: number;
  showRecordCount?: boolean;
  showPageSwitch?: boolean;
  showPageSize?: boolean;
  wrap?: boolean;
};

export type TableColumnOption = {
  id: string;
  header: string;
  visible: boolean;
};

export type TableExportColumn = {
  header: string;
  values: string[];
};
