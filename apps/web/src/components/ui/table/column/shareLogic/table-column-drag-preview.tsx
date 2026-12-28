import { createPortal } from "react-dom";
import type { GlassTableColumnSnapshot } from "./table-column-snapshot";

type TableColumnDragPreviewProps = {
  snapshot: GlassTableColumnSnapshot | null;
  x: number;
  y: number;
};

export function TableColumnDragPreview({ snapshot, x, y }: TableColumnDragPreviewProps) {
  if (!snapshot) return null;

  return createPortal(
    <div
      data-table-column-snapshot=""
      className="pointer-events-none fixed z-50 overflow-hidden bg-[rgb(var(--glass-rgb)/0.88)] shadow-[0_8px_24px_rgb(20_28_40_/_0.16)] backdrop-blur-md"
      style={{
        left: snapshot.originLeft + (x - snapshot.startX),
        top: snapshot.originTop + (y - snapshot.startY),
        width: snapshot.width,
        borderRadius: "var(--table-radius)",
      }}
    >
      <div
        className="flex h-[var(--table-row-height)] items-center px-[var(--table-cell-px)] text-base leading-6 font-semibold whitespace-nowrap"
        dangerouslySetInnerHTML={{ __html: snapshot.headerHtml }}
      />
      {snapshot.cells.map((html, index) => (
        <div
          key={index}
          className="flex h-[var(--table-row-height)] items-center border-t border-border px-[var(--table-cell-px)] text-base leading-6 whitespace-nowrap"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ))}
    </div>,
    document.body,
  );
}
