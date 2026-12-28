import type { TableColumnsState } from "../../column";
import type { TableDataState } from "../../data";
import type { TableEditState } from "../../edit";
import type { TablePinState } from "../../pin";

export type TableContentState<T extends object> = {
  data: TableDataState<T>;
  columns: TableColumnsState<T>;
  pin: TablePinState;
  edit: TableEditState<T>;
  showYAxis: boolean;
  showPinToggle: boolean;
  showActions: boolean;
  editable: boolean;
  batchEditable: boolean;
  wrap: boolean;
};
