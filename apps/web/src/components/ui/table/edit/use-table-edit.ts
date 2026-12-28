import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import {
  buildGlassTableRowUpdate,
  createGlassTableDraft,
  glassTableEditValue,
  hasGlassTableEditPopup,
  isGlassTableEditPopup,
  isGlassTableXScrollbar,
  type GlassTableDraft,
  type GlassTableEditableColumn,
} from "./shareLogic/table-edit";
import type { GlassTableBatchUpdate, GlassTableRowUpdate } from "../shareLogic";

type Options<T extends object> = {
  rows: T[];
  columns: GlassTableEditableColumn<T>[];
  rowKey: (row: T) => string;
  editable: boolean;
  batchEditable: boolean;
  rootRef: RefObject<HTMLElement | null>;
  onRowUpdate?: (update: GlassTableRowUpdate<T>) => void;
  onRowDelete?: (row: T) => void;
  onBatchUpdate?: (batch: GlassTableBatchUpdate<T>) => void;
};

type Committed<T> = {
  source: T[];
  updated: Record<string, T>;
  deleted: Record<string, true>;
};

export function useTableEdit<T extends object>({
  rows,
  columns,
  rowKey,
  editable,
  batchEditable,
  rootRef,
  onRowUpdate,
  onRowDelete,
  onBatchUpdate,
}: Options<T>) {
  const [committed, setCommitted] = useState<Committed<T>>({
    source: rows,
    updated: {},
    deleted: {},
  });
  const [editing, setEditing] = useState<{ id: string; draft: GlassTableDraft } | null>(null);
  const [pending, setPending] = useState<Record<string, GlassTableDraft>>({});
  const [pendingDeletes, setPendingDeletes] = useState<Record<string, true>>({});
  const [confirming, setConfirming] = useState(false);

  const rowKeyRef = useRef(rowKey);
  rowKeyRef.current = rowKey;
  const dataRows = useMemo(() => {
    if (committed.source !== rows) return rows;
    const key = rowKeyRef.current;
    return rows
      .filter((row) => !committed.deleted[key(row)])
      .map((row) => committed.updated[key(row)] ?? row);
  }, [rows, committed]);
  const rowById = useMemo(
    () => new Map(dataRows.map((row) => [rowKeyRef.current(row), row])),
    [dataRows],
  );

  useEffect(() => {
    if (!editable) setEditing(null);
  }, [editable]);

  useEffect(() => {
    if (batchEditable) return;
    setPending({});
    setPendingDeletes({});
    setConfirming(false);
  }, [batchEditable]);

  const commit = (updates: GlassTableRowUpdate<T>[], deletes: T[]) => {
    setCommitted((previous) => {
      const base =
        previous.source === rows ? previous : { source: rows, updated: {}, deleted: {} };
      const updated = { ...base.updated };
      const deleted = { ...base.deleted };
      for (const update of updates) updated[update.id] = update.after;
      for (const row of deletes) deleted[rowKey(row)] = true;
      return { source: rows, updated, deleted };
    });
  };

  const start = (row: T) => {
    const id = rowKey(row);
    setEditing({ id, draft: { ...createGlassTableDraft(columns, row), ...pending[id] } });
  };

  const cancel = () => setEditing(null);

  const changeDraft = (columnId: string, value: string) => {
    setEditing((state) => (state ? { ...state, draft: { ...state.draft, [columnId]: value } } : state));
  };

  const update = () => {
    if (!editing) return;
    const row = rowById.get(editing.id);
    setEditing(null);
    if (!row) return;
    const result = buildGlassTableRowUpdate(editing.id, columns, row, editing.draft);
    if (batchEditable) {
      setPending((state) => ({ ...state, [editing.id]: editing.draft }));
      return;
    }
    if (result.changes.length === 0) return;
    commit([result], []);
    onRowUpdate?.(result);
  };

  const remove = () => {
    if (!editing) return;
    const row = rowById.get(editing.id);
    setEditing(null);
    if (!row) return;
    if (batchEditable) {
      setPendingDeletes((state) => ({ ...state, [editing.id]: true }));
      return;
    }
    commit([], [row]);
    onRowDelete?.(row);
  };

  const changePending = (row: T, columnId: string, value: string) => {
    const id = rowKey(row);
    setPending((state) => ({ ...state, [id]: { ...state[id], [columnId]: value } }));
  };

  const batch = useMemo<GlassTableBatchUpdate<T>>(() => {
    const updates: GlassTableRowUpdate<T>[] = [];
    for (const [id, draft] of Object.entries(pending)) {
      const row = rowById.get(id);
      if (!row || pendingDeletes[id]) continue;
      const result = buildGlassTableRowUpdate(id, columns, row, draft);
      if (result.changes.length > 0) updates.push(result);
    }
    const deletes = Object.keys(pendingDeletes)
      .map((id) => rowById.get(id))
      .filter((row): row is T => Boolean(row));
    return { updates, deletes };
  }, [columns, pending, pendingDeletes, rowById]);

  const confirmBatch = () => {
    commit(batch.updates, batch.deletes);
    onBatchUpdate?.(batch);
    setPending({});
    setPendingDeletes({});
    setConfirming(false);
  };

  const actionsRef = useRef({ update, cancel });
  actionsRef.current = { update, cancel };
  const editingId = editing?.id ?? null;

  useEffect(() => {
    if (!editingId) return;
    const baseline = new Set<Element>(document.body.children);

    const findRow = () =>
      [...(rootRef.current?.querySelectorAll<HTMLElement>("tr[data-table-row-id]") ?? [])].find(
        (node) => node.dataset.tableRowId === editingId,
      );

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const row = findRow();
      if (row?.contains(target)) return;
      if (isGlassTableXScrollbar(row, target)) return;
      if (isGlassTableEditPopup(target, baseline)) return;
      actionsRef.current.cancel();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.isComposing) return;
      if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        event.stopPropagation();
        actionsRef.current.update();
        return;
      }
      if (event.key === "Escape" && !hasGlassTableEditPopup()) {
        event.preventDefault();
        actionsRef.current.cancel();
      }
    };

    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [editingId, rootRef]);

  const pendingValue = (row: T, column: GlassTableEditableColumn<T>) =>
    pending[rowKey(row)]?.[column.id] ?? glassTableEditValue(column, row);

  const stagedRow = (row: T) => {
    const id = rowKey(row);
    const draft = pending[id];
    return draft ? buildGlassTableRowUpdate(id, columns, row, draft).after : row;
  };

  return {
    dataRows,
    editing,
    start,
    cancel,
    changeDraft,
    update,
    remove,
    changePending,
    pendingValue,
    stagedRow,
    isPendingDelete: (id: string) => Boolean(pendingDeletes[id]),
    batch,
    batchCount: batch.updates.length + batch.deletes.length,
    confirming,
    setConfirming,
    confirmBatch,
  };
}

export type TableEditState<T extends object> = ReturnType<typeof useTableEdit<T>>;
