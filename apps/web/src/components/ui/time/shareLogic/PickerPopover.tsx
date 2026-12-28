import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { GlassSurface } from "@/components/ui/glass";
import {
  placeSelectMenu,
  type SelectMenuPlacement,
} from "@/components/ui/shareLogic/select-menu";

type PickerPopoverProps = {
  open: boolean;
  anchorRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  children: ReactNode;
};

export function PickerPopover({ open, anchorRef, onClose, children }: PickerPopoverProps) {
  const menuRef = useRef<HTMLDivElement | null>(null);
  const placementRef = useRef<SelectMenuPlacement | null>(null);
  const [coords, setCoords] = useState({ top: 0, left: 0 });

  useLayoutEffect(() => {
    if (!open) {
      placementRef.current = null;
      return;
    }

    function updatePosition() {
      const trigger = anchorRef.current;
      const menu = menuRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const next = placeSelectMenu(
        rect,
        {
          width: menu?.offsetWidth ?? 0,
          height: menu?.offsetHeight ?? 0,
        },
        {
          matchAnchorWidth: false,
          placement: placementRef.current ?? undefined,
        },
      );
      if ((menu?.offsetHeight ?? 0) > 0) {
        placementRef.current = next.placement;
      }
      setCoords({ top: next.top, left: next.left });
    }

    updatePosition();
    const menu = menuRef.current;
    const observer = menu ? new ResizeObserver(updatePosition) : null;
    if (menu && observer) observer.observe(menu);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [anchorRef, open]);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (anchorRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      onClose();
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [anchorRef, onClose, open]);

  if (!open) return null;

  return createPortal(
    <div
      ref={menuRef}
      data-glass-popup=""
      className="fixed z-50 w-max"
      style={{ top: coords.top, left: coords.left }}
    >
      <GlassSurface
        tint={0.4}
        radius={24}
        panel
        opacityVar="--glass-opacity-card"
        contentClassName="px-[var(--time-padding-px)] py-[var(--time-padding-py)]"
      >
        {children}
      </GlassSurface>
    </div>,
    document.body,
  );
}
