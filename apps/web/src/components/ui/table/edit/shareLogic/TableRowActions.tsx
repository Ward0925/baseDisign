import { Pencil, Save, Trash2 } from "lucide-react";
import { GlassButton } from "@/components/ui/button";
import { GlassTooltip } from "@/components/ui/tooltip";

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
          <GlassTooltip content="儲存 (Ctrl+Enter)">
            <GlassButton size="sm" aria-label="儲存" onClick={onUpdate}>
              <Save className="size-4 text-[var(--update)]" />
            </GlassButton>
          </GlassTooltip>
          <GlassTooltip content="刪除">
            <GlassButton size="sm" aria-label="刪除" onClick={onDelete}>
              <Trash2 className="size-4 text-[var(--delete)]" />
            </GlassButton>
          </GlassTooltip>
        </>
      ) : (
        <GlassTooltip content="編輯">
          <GlassButton size="sm" aria-label="編輯" onClick={onEdit}>
            <Pencil className="size-4 text-[var(--edit)]" />
          </GlassButton>
        </GlassTooltip>
      )}
    </div>
  );
}
