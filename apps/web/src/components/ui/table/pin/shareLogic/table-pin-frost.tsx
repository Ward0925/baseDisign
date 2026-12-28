import { type ReactNode } from "react";
import { GLASS_CARD_FILL, glassSurfaceBackdrop } from "@/components/ui/glass";

export function GlassTablePinCellFrost() {
  const backdrop = glassSurfaceBackdrop();

  return (
    <div
      aria-hidden
      data-table-pin-frost=""
      className="pointer-events-none absolute inset-0"
      style={{
        background: GLASS_CARD_FILL,
        backdropFilter: backdrop,
        WebkitBackdropFilter: backdrop,
      }}
    />
  );
}

export function GlassTablePinCellContent({
  pinned,
  fill = false,
  children,
}: {
  pinned: boolean;
  fill?: boolean;
  children: ReactNode;
}) {
  if (!pinned) return children;

  return (
    <>
      <GlassTablePinCellFrost />
      <div className={fill ? "relative z-[1] h-full" : "relative z-[1]"}>{children}</div>
    </>
  );
}
