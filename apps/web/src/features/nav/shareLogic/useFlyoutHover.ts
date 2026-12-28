import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { claimFlyoutSlot, releaseFlyoutSlot } from "./flyout-chain";

const CLOSE_DELAY = 200;

export function useFlyoutHover() {
  const [open, setOpen] = useState(false);
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const openNow = useCallback(() => {
    clearTimer();
    setOpen(true);
  }, [clearTimer]);

  const closeSoon = useCallback(() => {
    clearTimer();
    timerRef.current = window.setTimeout(() => {
      setOpen(false);
      timerRef.current = null;
    }, CLOSE_DELAY);
  }, [clearTimer]);

  const closeNow = useCallback(() => {
    clearTimer();
    setOpen(false);
  }, [clearTimer]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  return { open, openNow, closeSoon, closeNow, setOpen };
}

export function useFlyoutSlot(depth: number, open: boolean, closeNow: () => void) {
  useEffect(() => {
    if (!open) {
      releaseFlyoutSlot(depth, closeNow);
      return;
    }

    claimFlyoutSlot(depth, closeNow);
    return () => releaseFlyoutSlot(depth, closeNow);
  }, [closeNow, depth, open]);
}

export function useFlyoutDismiss(
  open: boolean,
  triggerRef: RefObject<HTMLElement | null>,
  closeNow: () => void,
) {
  useEffect(() => {
    if (!open) {
      return;
    }

    function onPointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) {
        return;
      }

      if (triggerRef.current?.contains(target)) {
        return;
      }

      if (target instanceof Element && target.closest(".nav-flyout")) {
        return;
      }

      closeNow();
    }

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [closeNow, open, triggerRef]);
}
