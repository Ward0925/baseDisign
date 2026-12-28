import { TableBatchDialog } from "./shareLogic/TableBatchDialog";
import { TableBatchSubmit } from "./shareLogic/TableBatchSubmit";
import type { TableEditState } from "./use-table-edit";

export function TableBatchEdit<T extends object>({
  edit,
  rowLabel,
}: {
  edit: TableEditState<T>;
  rowLabel: (row: T) => string;
}) {
  return (
    <>
      <TableBatchSubmit count={edit.batchCount} onClick={() => edit.setConfirming(true)} />
      <TableBatchDialog
        open={edit.confirming}
        batch={edit.batch}
        rowLabel={rowLabel}
        onOpenChange={edit.setConfirming}
        onConfirm={edit.confirmBatch}
      />
    </>
  );
}
