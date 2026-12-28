import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import type { GlassTableColumn, TableColumnOption } from "../shareLogic";
import { moveGlassTableColumn, syncGlassTableColumnOrder } from "./shareLogic/table-column-order";
import { glassTableColumnVisibility } from "./shareLogic/table-column-visibility";
import { useTableColumnDrag } from "./shareLogic/use-table-column-drag";

type Visibility = Record<string, boolean>;
type Updater<V> = V | ((current: V) => V);

export function useTableColumns<T extends object>(
  columns: GlassTableColumn<T>[],
  rootRef: RefObject<HTMLElement | null>,
) {
  const [visibilityOverrides, setVisibilityOverrides] = useState<Visibility>({});
  const visibility = useMemo(
    () => glassTableColumnVisibility(columns, visibilityOverrides),
    [columns, visibilityOverrides],
  );
  const [order, setOrder] = useState<string[]>(() => columns.map((column) => column.id));
  const [previewOrder, setPreviewOrder] = useState<string[] | null>(null);
  const previewOrderRef = useRef<string[] | null>(null);
  previewOrderRef.current = previewOrder;
  const byId = useMemo(
    () => Object.fromEntries(columns.map((column) => [column.id, column])) as Record<
      string,
      GlassTableColumn<T>
    >,
    [columns],
  );

  const drag = useTableColumnDrag({
    getRoot: () => rootRef.current,
    onDrop: () => {
      const next = previewOrderRef.current;
      if (next) setOrder(next);
      setPreviewOrder(null);
    },
    onCancel: () => setPreviewOrder(null),
  });
  const selectorDraggingRef = useRef(false);

  useEffect(() => {
    if (!drag.draggingId) {
      if (!selectorDraggingRef.current) setPreviewOrder(null);
      return;
    }
    const draggingId = drag.draggingId;
    setPreviewOrder((current) => {
      const base = current ?? (order.length > 0 ? order : columns.map((column) => column.id));
      if (!drag.overId || drag.overId === draggingId) return current ?? base;
      return moveGlassTableColumn(base, draggingId, drag.overId);
    });
  }, [drag.draggingId, drag.overId, order, columns]);

  useEffect(() => {
    setOrder((current) =>
      syncGlassTableColumnOrder(
        current,
        columns.map((column) => column.id),
      ),
    );
  }, [columns]);

  const currentOrder = previewOrder ?? order;
  const orderedOptions = (): TableColumnOption[] =>
    syncGlassTableColumnOrder(
      currentOrder,
      columns.map((column) => column.id),
    ).map((id) => ({ id, header: byId[id].header, visible: visibility[id] !== false }));

  const dragState = (id: string) => ({
    dragging: drag.draggingId === id,
    dropTarget: Boolean(drag.draggingId) && drag.overId === id && drag.draggingId !== id,
  });

  return {
    byId,
    visibility,
    order: currentOrder,
    drag,
    dragState,
    orderedOptions,
    onVisibilityChange: (updater: Updater<Visibility>) => {
      setVisibilityOverrides((current) =>
        typeof updater === "function" ? updater(glassTableColumnVisibility(columns, current)) : updater,
      );
    },
    onOrderChange: (updater: Updater<string[]>) => {
      if (previewOrderRef.current) return;
      setOrder(updater);
    },
    setAllVisible: (visible: boolean) =>
      setVisibilityOverrides(Object.fromEntries(columns.map((column) => [column.id, visible]))),
    resetVisibility: () => setVisibilityOverrides({}),
    selectorDrag: {
      onDragStart: () => {
        selectorDraggingRef.current = true;
        setPreviewOrder(
          syncGlassTableColumnOrder(
            order,
            columns.map((column) => column.id),
          ),
        );
      },
      onDragMove: (fromId: string, toId: string) => {
        setPreviewOrder((current) => (current ? moveGlassTableColumn(current, fromId, toId) : current));
      },
      onDragEnd: (commit: boolean) => {
        selectorDraggingRef.current = false;
        const next = previewOrderRef.current;
        if (commit && next) setOrder(next);
        setPreviewOrder(null);
      },
    },
  };
}

export type TableColumnsState<T extends object> = ReturnType<typeof useTableColumns<T>>;
