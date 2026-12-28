import { GlassButton } from "@/components/ui/button";
import { GlassDialog } from "@/components/ui/dialog";
import type { GlassTableBatchUpdate } from "../../shareLogic";

type TableBatchDialogProps<T> = {
  open: boolean;
  batch: GlassTableBatchUpdate<T>;
  rowLabel: (row: T) => string;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
};

export function TableBatchDialog<T>({
  open,
  batch,
  rowLabel,
  onOpenChange,
  onConfirm,
}: TableBatchDialogProps<T>) {
  const total = batch.updates.length + batch.deletes.length;
  return (
    <GlassDialog
      open={open}
      onOpenChange={onOpenChange}
      title="確認變更"
      description={total > 0 ? `共 ${total} 筆資料有變更` : "目前沒有變更"}
      footer={
        <>
          <GlassButton variant="capsule" size="sm" onClick={() => onOpenChange(false)}>
            取消
          </GlassButton>
          <GlassButton
            variant="capsule"
            size="sm"
            tone="update"
            disabled={total === 0}
            onClick={onConfirm}
          >
            確認
          </GlassButton>
        </>
      }
    >
      <ul className="grid gap-4">
        {batch.updates.map((update) => (
          <li key={update.id} className="grid gap-2">
            <p className="text-base leading-6 font-semibold">{rowLabel(update.before)}</p>
            <ul className="grid gap-2">
              {update.changes.map((change) => (
                <li key={change.columnId} className="text-base leading-6 break-words">
                  <span className="text-muted-foreground">{change.header}：</span>
                  <span className="text-muted-foreground line-through">{change.before}</span>
                  <span aria-hidden> → </span>
                  <span className="text-foreground">{change.after}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
        {batch.deletes.map((row, index) => (
          <li key={`delete-${index}`} className="text-base leading-6">
            <span className="font-semibold">{rowLabel(row)}</span>
            <span style={{ color: "var(--delete)" }}> 刪除</span>
          </li>
        ))}
      </ul>
    </GlassDialog>
  );
}
