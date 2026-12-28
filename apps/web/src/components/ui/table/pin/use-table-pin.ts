import { useCallback, useMemo, useState, type CSSProperties } from "react";
import { type GlassTableColumn } from "../shareLogic";
import { readCssPx } from "../shareLogic/css-px";
import {
  measureGlassTablePinOffsets,
  resolveGlassTablePinning,
  type GlassTablePinOffset,
  type GlassTablePinSide,
} from "./shareLogic/table-column-pin";

type Layer = "header" | "body";

export function useTablePin<T extends object>(columns: GlassTableColumn<T>[], actionOffset: number) {
  const [overrides, setOverrides] = useState<Record<string, GlassTablePinSide>>({});
  const [offsets, setOffsets] = useState<Record<string, GlassTablePinOffset>>({});
  const pinning = useMemo(() => resolveGlassTablePinning(columns, overrides), [columns, overrides]);

  const measure = useCallback(
    (table: HTMLTableElement) => {
      const headers = Array.from(table.querySelectorAll<HTMLElement>("thead th[data-column-id]"));
      const next = measureGlassTablePinOffsets(
        headers.map((header) => {
          const id = header.dataset.columnId ?? "";
          return { id, width: header.getBoundingClientRect().width, pin: pinning[id] ?? false };
        }),
      );
      setOffsets((current) => (JSON.stringify(current) === JSON.stringify(next) ? current : next));
    },
    [pinning],
  );

  const cellStyle = (id: string, layer: Layer): CSSProperties | undefined => {
    const pin = offsets[id];
    if (!pin) return undefined;
    return {
      position: "sticky",
      left: pin.position === "start" ? pin.offset : undefined,
      right: pin.position === "end" ? pin.offset + actionOffset : undefined,
      zIndex: layer === "header" ? 4 : 3,
      background: "rgba(0, 0, 0, 0)",
      boxShadow: pin.edge
        ? pin.position === "start"
          ? "8px 0 8px -8px rgb(20 28 40 / 0.16)"
          : "-8px 0 8px -8px rgb(20 28 40 / 0.16)"
        : undefined,
    };
  };

  return {
    pinning,
    measure,
    cellStyle,
    isPinned: (id: string) => Boolean(offsets[id]),
    setPin: (id: string, side: GlassTablePinSide) => setOverrides((current) => ({ ...current, [id]: side })),
  };
}

export function tableActionCellStyle(layer: Layer): CSSProperties {
  const width = readCssPx("--table-action-width", 88);
  return {
    position: "sticky",
    right: 0,
    zIndex: layer === "header" ? 5 : 3,
    width,
    minWidth: width,
    background: "rgba(0, 0, 0, 0)",
    boxShadow: "-8px 0 8px -8px rgb(20 28 40 / 0.16)",
  };
}

export type TablePinState = ReturnType<typeof useTablePin>;
