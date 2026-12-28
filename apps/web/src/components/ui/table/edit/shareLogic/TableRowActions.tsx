import { Pencil, Save, Trash2 } from "lucide-react";
import { GlassButton } from "@/components/ui/button";

type TableRowActionsProps = {
  editing: boolean;
  onEdit: () => void;
  onUpdate: () => void;
  onDelete: () => void;
};

export function TableRowActions({ editing, onEdit, onUpdate, onDelete }: TableRowActionsProps) {
  return (
    <div
      className="flex h-full items-center justify-center"
      style={{ gap: "var(--table-action-gap)" }}
    >
      {editing ? (
        <>
          <GlassButton size="sm" aria-label="儲存" title="儲存 (Ctrl+Enter)" onClick={onUpdate}>
            <Save className="size-4 text-[var(--update)]" />
          </GlassButton>
          <GlassButton size="sm" aria-label="刪除" title="刪除" onClick={onDelete}>
            <Trash2 className="size-4 text-[var(--delete)]" />
          </GlassButton>
        </>
      ) : (
        <GlassButton size="sm" aria-label="編輯" title="編輯" onClick={onEdit}>
          <Pencil className="size-4 text-[var(--edit)]" />
        </GlassButton>
      )}
    </div>
  );
}
