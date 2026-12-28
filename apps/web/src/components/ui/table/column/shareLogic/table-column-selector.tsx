import { useRef } from "react";
import { createPortal } from "react-dom";
import { GlassButton } from "@/components/ui/button";
import { GlassCard, GlassCardHeader, GlassCardTitle } from "@/components/ui/card";
import type { TableColumnOption } from "../../shareLogic";
import { useTableColumnSelectorDrag } from "./use-table-column-selector-drag";

type TableColumnSelectorProps = {
  columns: TableColumnOption[];
  onToggle: (columnId: string, visible: boolean) => void;
  onToggleAll: (visible: boolean) => void;
  onReset: () => void;
  onDragStart: (columnId: string) => void;
  onDragMove: (fromId: string, toId: string) => void;
  onDragEnd: (commit: boolean) => void;
};

export function TableColumnSelector({
  columns,
  onToggle,
  onToggleAll,
  onReset,
  onDragStart,
  onDragMove,
  onDragEnd,
}: TableColumnSelectorProps) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const drag = useTableColumnSelectorDrag({
    listRef,
    onStart: onDragStart,
    onMove: onDragMove,
    onEnd: onDragEnd,
  });
  const ghost = drag.ghost;
  const dragged = ghost ? columns.find((column) => column.id === ghost.columnId) : undefined;

  return (
    <GlassCard
      className="min-w-0"
      contentClassName="px-[var(--table-card-padding-px)] py-[var(--table-card-padding-py)]"
      style={{ marginBottom: "var(--table-selector-gap)" }}
      data-table-column-selector=""
    >
      <GlassCardHeader
        className="flex-row flex-wrap items-center justify-between"
        style={{ gap: "var(--table-selector-header-gap)" }}
      >
        <GlassCardTitle>欄位選擇</GlassCardTitle>
        <div
          role="group"
          aria-label="欄位選擇操作"
          className="ml-auto flex flex-wrap items-center"
          style={{ gap: "var(--table-selector-item-gap)" }}
        >
          <GlassButton variant="capsule" size="sm" onClick={onReset}>
            恢復
          </GlassButton>
          <GlassButton variant="capsule" size="sm" onClick={() => onToggleAll(true)}>
            全選
          </GlassButton>
          <GlassButton variant="capsule" size="sm" onClick={() => onToggleAll(false)}>
            取消
          </GlassButton>
        </div>
      </GlassCardHeader>
      <div
        ref={listRef}
        role="group"
        aria-label="欄位選擇"
        className="flex flex-wrap items-center"
        style={{ gap: "var(--table-selector-item-gap)" }}
      >
        {columns.map((column) => (
          <GlassButton
            key={column.id}
            variant="capsule"
            size="sm"
            selected={column.visible}
            style={ghost?.columnId === column.id ? { opacity: 0.4 } : undefined}
            {...drag.getButtonProps(column.id)}
            onClick={() => {
              if (drag.consumeClick()) return;
              onToggle(column.id, !column.visible);
            }}
          >
            {column.header}
          </GlassButton>
        ))}
      </div>
      {ghost && dragged
        ? createPortal(
            <div
              aria-hidden
              data-table-selector-ghost=""
              className="pointer-events-none fixed z-50 rounded-full shadow-[0_8px_24px_rgb(20_28_40_/_0.16)] backdrop-blur-md"
              style={{
                left: ghost.left,
                top: ghost.top,
                background: "rgba(var(--glass-rgb), 0.88)",
              }}
            >
              <GlassButton variant="capsule" size="sm" selected={dragged.visible} tabIndex={-1}>
                {dragged.header}
              </GlassButton>
            </div>,
            document.body,
          )
        : null}
    </GlassCard>
  );
}
