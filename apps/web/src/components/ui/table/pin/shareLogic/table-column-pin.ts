import type { GlassTablePin } from "../../shareLogic";

export type GlassTablePinSide = "start" | "end" | false;

export type GlassTablePinOffset = {
  position: "start" | "end";
  offset: number;
  edge: boolean;
};

export function glassTablePinPosition(pinned?: GlassTablePin): GlassTablePinSide {
  if (pinned === true || pinned === "start") return "start";
  if (pinned === "end") return "end";
  return false;
}

export function nextGlassTablePin(current: GlassTablePinSide): GlassTablePinSide {
  if (!current) return "start";
  if (current === "start") return "end";
  return false;
}

export function resolveGlassTablePinning(
  columns: { id: string; pinned?: GlassTablePin }[],
  overrides: Record<string, GlassTablePinSide>,
): Record<string, GlassTablePinSide> {
  return Object.fromEntries(
    columns.map((column) => [
      column.id,
      overrides[column.id] ?? glassTablePinPosition(column.pinned),
    ]),
  );
}

export function measureGlassTablePinOffsets(
  cells: { id: string; width: number; pin: GlassTablePinSide }[],
): Record<string, GlassTablePinOffset> {
  const offsets: Record<string, GlassTablePinOffset> = {};
  let startOffset = 0;
  const startIds: string[] = [];

  for (const cell of cells) {
    if (cell.pin !== "start") continue;
    offsets[cell.id] = { position: "start", offset: startOffset, edge: false };
    startOffset += cell.width;
    startIds.push(cell.id);
  }

  const lastStart = startIds[startIds.length - 1];
  if (lastStart) offsets[lastStart].edge = true;

  let endOffset = 0;
  const endIds: string[] = [];
  for (let index = cells.length - 1; index >= 0; index -= 1) {
    const cell = cells[index];
    if (cell.pin !== "end") continue;
    offsets[cell.id] = { position: "end", offset: endOffset, edge: false };
    endOffset += cell.width;
    endIds.push(cell.id);
  }

  const lastEnd = endIds[endIds.length - 1];
  if (lastEnd) offsets[lastEnd].edge = true;

  return offsets;
}
