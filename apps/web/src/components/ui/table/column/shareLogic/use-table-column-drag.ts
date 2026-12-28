import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  captureGlassTableColumnSnapshot,
  type GlassTableColumnSnapshot,
} from "./table-column-snapshot";

const LONG_PRESS_MS = 200;
const MOVE_CANCEL_PX = 8;

type DragSession = {
  columnId: string;
  pointerId: number;
  startX: number;
  startY: number;
  timer: number;
  dragging: boolean;
};

type UseTableColumnDragOptions = {
  getRoot: () => ParentNode | null;
  onDrop: () => void;
  onCancel: () => void;
};

function isHiddenHeader(element: HTMLElement) {
  return Boolean(element.closest("thead")?.classList.contains("invisible"));
}

function columnIdAtPoint(root: ParentNode, x: number, y: number): string | null {
  const nodes = root.querySelectorAll<HTMLElement>("[data-column-id]");
  for (const node of nodes) {
    if (node.tagName === "TH" && isHiddenHeader(node)) continue;
    const rect = node.getBoundingClientRect();
    if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
      return node.dataset.columnId ?? null;
    }
  }
  return null;
}

export function useTableColumnDrag({ getRoot, onDrop, onCancel }: UseTableColumnDragOptions) {
  const sessionRef = useRef<DragSession | null>(null);
  const suppressClickRef = useRef(false);
  const getRootRef = useRef(getRoot);
  const onDropRef = useRef(onDrop);
  const onCancelRef = useRef(onCancel);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);
  const [snapshot, setSnapshot] = useState<GlassTableColumnSnapshot | null>(null);
  getRootRef.current = getRoot;
  onDropRef.current = onDrop;
  onCancelRef.current = onCancel;

  useEffect(() => {
    function clearSession() {
      const session = sessionRef.current;
      if (session) window.clearTimeout(session.timer);
      sessionRef.current = null;
      setDraggingId(null);
      setOverId(null);
      setPointer(null);
      setSnapshot(null);
      document.body.style.removeProperty("user-select");
      document.body.style.removeProperty("cursor");
    }

    function onPointerMove(event: PointerEvent) {
      const session = sessionRef.current;
      if (!session || event.pointerId !== session.pointerId) return;

      if (!session.dragging) {
        const moved = Math.hypot(event.clientX - session.startX, event.clientY - session.startY);
        if (moved > MOVE_CANCEL_PX) {
          window.clearTimeout(session.timer);
          sessionRef.current = null;
        }
        return;
      }

      event.preventDefault();
      const root = getRootRef.current() ?? document;
      setPointer({ x: event.clientX, y: event.clientY });
      setOverId(columnIdAtPoint(root, event.clientX, event.clientY));
    }

    function onPointerUp(event: PointerEvent) {
      const session = sessionRef.current;
      if (!session || event.pointerId !== session.pointerId) return;

      window.clearTimeout(session.timer);
      if (session.dragging) {
        const root = getRootRef.current() ?? document;
        const targetId = columnIdAtPoint(root, event.clientX, event.clientY);
        if (targetId) onDropRef.current();
        else onCancelRef.current();
        suppressClickRef.current = true;
      }
      clearSession();
    }

    window.addEventListener("pointermove", onPointerMove, { passive: false });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      clearSession();
    };
  }, []);

  const getHeaderProps = (columnId: string) => ({
    "data-column-id": columnId,
    onPointerDown: (event: ReactPointerEvent<HTMLTableCellElement>) => {
      if (event.button !== 0) return;
      suppressClickRef.current = false;
      const timer = window.setTimeout(() => {
        const session = sessionRef.current;
        if (!session || session.columnId !== columnId) return;
        const root = getRootRef.current() ?? document;
        session.dragging = true;
        suppressClickRef.current = true;
        setDraggingId(columnId);
        setOverId(columnId);
        setPointer({ x: session.startX, y: session.startY });
        setSnapshot(
          captureGlassTableColumnSnapshot(columnId, session.startX, session.startY, root),
        );
        document.body.style.userSelect = "none";
        document.body.style.cursor = "grabbing";
      }, LONG_PRESS_MS);

      sessionRef.current = {
        columnId,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        timer,
        dragging: false,
      };
    },
  });

  const consumeClick = () => {
    if (!suppressClickRef.current) return false;
    suppressClickRef.current = false;
    return true;
  };

  return { draggingId, overId, pointer, snapshot, getHeaderProps, consumeClick };
}
