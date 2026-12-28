import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react";

const LONG_PRESS_MS = 200;
const MOVE_START_PX = 8;
const HIT_SLOP_PX = 8;

type Session = {
  columnId: string;
  pointerId: number;
  pointerType: string;
  startX: number;
  startY: number;
  offsetX: number;
  offsetY: number;
  timer: number;
  dragging: boolean;
  lastTarget: string | null;
};

export type TableColumnSelectorGhost = {
  columnId: string;
  left: number;
  top: number;
};

type Options = {
  listRef: RefObject<HTMLElement | null>;
  onStart: (columnId: string) => void;
  onMove: (fromId: string, toId: string) => void;
  onEnd: (commit: boolean) => void;
};

function contains(rect: DOMRect, x: number, y: number, slop = 0) {
  return (
    x >= rect.left - slop &&
    x <= rect.right + slop &&
    y >= rect.top - slop &&
    y <= rect.bottom + slop
  );
}

function targetAtPoint(list: HTMLElement, x: number, y: number): string | null {
  const nodes = [...list.querySelectorAll<HTMLElement>("[data-selector-column-id]")];
  const hit =
    nodes.find((node) => contains(node.getBoundingClientRect(), x, y)) ??
    nodes.find((node) => contains(node.getBoundingClientRect(), x, y, HIT_SLOP_PX));
  return hit?.dataset.selectorColumnId ?? null;
}

export function useTableColumnSelectorDrag({ listRef, onStart, onMove, onEnd }: Options) {
  const sessionRef = useRef<Session | null>(null);
  const suppressClickRef = useRef(false);
  const optionsRef = useRef({ onStart, onMove, onEnd });
  optionsRef.current = { onStart, onMove, onEnd };
  const [ghost, setGhost] = useState<TableColumnSelectorGhost | null>(null);

  const begin = (session: Session, x: number, y: number) => {
    window.clearTimeout(session.timer);
    session.dragging = true;
    suppressClickRef.current = true;
    optionsRef.current.onStart(session.columnId);
    setGhost({ columnId: session.columnId, left: x - session.offsetX, top: y - session.offsetY });
    document.body.style.userSelect = "none";
    document.body.style.cursor = "grabbing";
  };
  const beginRef = useRef(begin);
  beginRef.current = begin;

  useEffect(() => {
    function clearSession() {
      const session = sessionRef.current;
      if (session) window.clearTimeout(session.timer);
      sessionRef.current = null;
      if (session?.dragging) {
        document.body.style.removeProperty("user-select");
        document.body.style.removeProperty("cursor");
      }
      setGhost(null);
    }

    function onPointerMove(event: PointerEvent) {
      const session = sessionRef.current;
      const list = listRef.current;
      if (!session || !list || event.pointerId !== session.pointerId) return;

      if (!session.dragging) {
        const moved = Math.hypot(event.clientX - session.startX, event.clientY - session.startY);
        if (moved <= MOVE_START_PX) return;
        if (session.pointerType === "touch") {
          clearSession();
          return;
        }
        beginRef.current(session, event.clientX, event.clientY);
      }

      event.preventDefault();
      setGhost({
        columnId: session.columnId,
        left: event.clientX - session.offsetX,
        top: event.clientY - session.offsetY,
      });

      const target = targetAtPoint(list, event.clientX, event.clientY);
      if (!target || target === session.lastTarget) return;
      session.lastTarget = target;
      if (target !== session.columnId) optionsRef.current.onMove(session.columnId, target);
    }

    function onPointerUp(event: PointerEvent) {
      const session = sessionRef.current;
      if (!session || event.pointerId !== session.pointerId) return;
      if (session.dragging) {
        const list = listRef.current;
        const inside =
          event.type === "pointerup" &&
          Boolean(list && contains(list.getBoundingClientRect(), event.clientX, event.clientY, HIT_SLOP_PX));
        optionsRef.current.onEnd(inside);
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 0);
      }
      clearSession();
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape" || !sessionRef.current?.dragging) return;
      optionsRef.current.onEnd(false);
      clearSession();
      window.addEventListener(
        "pointerup",
        () =>
          window.setTimeout(() => {
            suppressClickRef.current = false;
          }, 0),
        { once: true },
      );
    }

    window.addEventListener("pointermove", onPointerMove, { passive: false });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("keydown", onKeyDown);
      if (sessionRef.current?.dragging) optionsRef.current.onEnd(false);
      clearSession();
    };
  }, [listRef]);

  const getButtonProps = (columnId: string) => ({
    "data-selector-column-id": columnId,
    onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => {
      if (event.button !== 0) return;
      if (sessionRef.current) window.clearTimeout(sessionRef.current.timer);
      suppressClickRef.current = false;
      const rect = event.currentTarget.getBoundingClientRect();
      const session: Session = {
        columnId,
        pointerId: event.pointerId,
        pointerType: event.pointerType,
        startX: event.clientX,
        startY: event.clientY,
        offsetX: event.clientX - rect.left,
        offsetY: event.clientY - rect.top,
        timer: 0,
        dragging: false,
        lastTarget: columnId,
      };
      session.timer = window.setTimeout(() => {
        if (sessionRef.current === session) beginRef.current(session, session.startX, session.startY);
      }, LONG_PRESS_MS);
      sessionRef.current = session;
    },
  });

  const consumeClick = () => {
    if (!suppressClickRef.current) return false;
    suppressClickRef.current = false;
    return true;
  };

  return { ghost, getButtonProps, consumeClick };
}
