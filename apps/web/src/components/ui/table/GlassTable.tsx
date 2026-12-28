import { useTableConfig } from "./config";
import { GlassTableView } from "./GlassTableView";
import type { GlassTableConfigProps, GlassTableProps } from "./shareLogic";

export type {
  GlassTableBatchUpdate,
  GlassTableColumn,
  GlassTableColumnEdit,
  GlassTableConfig,
  GlassTableEditExecution,
  GlassTableRowUpdate,
} from "./shareLogic";

export function GlassTable<T extends object>(props: GlassTableProps<T> | GlassTableConfigProps<T>) {
  if ("config" in props) return <ConfiguredGlassTable {...props} />;
  return <GlassTableView {...props} />;
}

function ConfiguredGlassTable<T extends object>(props: GlassTableConfigProps<T>) {
  return <GlassTableView {...useTableConfig(props)} />;
}
