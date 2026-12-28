import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Columns3, Minus } from "lucide-react";
import { GlassSurface } from "@/components/ui/glass";
import { ScrollArea } from "@/components/ui/scroll";
import { placeSelectMenu } from "@/components/ui/shareLogic/select-menu";
import { cn } from "@/shareLogic/utils";

import type { TableColumnOption } from "../../shareLogic";

type TableColumnPickerProps = {
  columns: TableColumnOption[];
  onToggle: (columnId: string, visible: boolean) => void;
  onToggleAll: (visible: boolean) => void;
};

const MENU_WIDTH = 160;

function menuWidth() {
  if (typeof document === "undefined") return MENU_WIDTH;
  const value = Number.parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue("--table-column-menu-width"),
  );
  return Number.isFinite(value) ? value : MENU_WIDTH;
}

function ColumnCheck({
  label,
  checked,
  mixed = false,
  onClick,
}: {
  label: string;
  checked: boolean;
  mixed?: boolean;
  onClick: () => void;
}) {
  const marked = checked || mixed;
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={mixed ? "mixed" : checked}
      aria-label={label}
      className="flex w-full items-center gap-2 rounded-lg px-2 text-left text-base leading-6"
      style={{ minHeight: "var(--table-column-menu-row-height)" }}
      onClick={onClick}
    >
      <span
        aria-hidden
        className="flex size-4 shrink-0 items-center justify-center rounded-lg"
        style={{
          background: marked ? "var(--primary-glass-selected)" : "transparent",
          boxShadow: marked
            ? "inset 0 0 0 1px rgba(255,255,255,0.56)"
            : "inset 0 0 0 1px var(--glass-focus)",
        }}
      >
        {checked ? <Check className="size-4" /> : mixed ? <Minus className="size-4" /> : null}
      </span>
      <span className="min-w-0 truncate">{label}</span>
    </button>
  );
}

export function TableColumnPicker({ columns, onToggle, onToggleAll }: TableColumnPickerProps) {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: MENU_WIDTH });
  const width = menuWidth();
  const visibleCount = columns.filter((column) => column.visible).length;
  const allVisible = columns.length > 0 && visibleCount === columns.length;
  const someVisible = visibleCount > 0 && visibleCount < columns.length;

  useLayoutEffect(() => {
    if (!open) return;

    function updatePosition() {
      const trigger = triggerRef.current;
      const menu = menuRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      setCoords(
        placeSelectMenu(
          rect,
          {
            width: menu?.offsetWidth ?? menuWidth(),
            height: menu?.offsetHeight ?? 0,
          },
          { matchAnchorWidth: false },
        ),
      );
    }

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, columns.length]);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label="欄位"
        aria-haspopup="dialog"
        aria-expanded={open}
        className={cn(
          "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full outline-none transition-colors duration-200",
          open ? "text-foreground" : "text-muted-foreground hover:text-foreground",
        )}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? (
          <span
            aria-hidden
            className="pointer-events-none absolute rounded-full"
            style={{
              top: 4,
              left: 4,
              width: "calc(var(--table-control-height) - 8px)",
              height: "calc(var(--table-control-height) - 8px)",
              background: "var(--glass-indicator)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.3), 0 2px 10px rgba(0,0,0,0.18)",
            }}
          />
        ) : null}
        <Columns3 className="relative z-10 size-4" />
      </button>
      {open
        ? createPortal(
            <div
              ref={menuRef}
              className="fixed z-50"
              style={{ top: coords.top, left: coords.left, width }}
            >
              <GlassSurface
                tint={0.4}
                radius={24}
                panel
                opacityVar="--glass-opacity-card"
                contentClassName="grid gap-0 px-[var(--table-column-menu-padding-px)] py-[var(--table-column-menu-padding-py)]"
              >
                <div className="pr-2">
                  <ColumnCheck
                    label="全選"
                    checked={allVisible}
                    mixed={someVisible}
                    onClick={() => onToggleAll(!allVisible)}
                  />
                </div>
                <ScrollArea
                  axis="y"
                  className="max-h-[var(--table-column-menu-max-height)]"
                  viewportClassName="h-auto max-h-[var(--table-column-menu-max-height)]"
                >
                  <div role="group" aria-label="顯示欄位" className="grid gap-0 pr-2">
                    {columns.map((column) => (
                      <ColumnCheck
                        key={column.id}
                        label={column.header}
                        checked={column.visible}
                        onClick={() => onToggle(column.id, !column.visible)}
                      />
                    ))}
                  </div>
                </ScrollArea>
              </GlassSurface>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
