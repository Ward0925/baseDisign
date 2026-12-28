import { describe, expect, it } from "vitest";
import {
  glassTablePinPosition,
  measureGlassTablePinOffsets,
  nextGlassTablePin,
  resolveGlassTablePinning,
} from "./table-column-pin";

describe("glassTablePinPosition", () => {
  it("reads start and end pins from column definitions", () => {
    expect(glassTablePinPosition(true)).toBe("start");
    expect(glassTablePinPosition("start")).toBe("start");
    expect(glassTablePinPosition("end")).toBe("end");
    expect(glassTablePinPosition(undefined)).toBe(false);
  });

  it("cycles left, right, and off", () => {
    expect(nextGlassTablePin(false)).toBe("start");
    expect(nextGlassTablePin("start")).toBe("end");
    expect(nextGlassTablePin("end")).toBe(false);
  });

  it("lets user overrides replace configured pins", () => {
    expect(
      resolveGlassTablePinning(
        [
          { id: "name", pinned: true },
          { id: "status" },
        ],
        { name: false, status: "end" },
      ),
    ).toEqual({ name: false, status: "end" });
  });
});

describe("measureGlassTablePinOffsets", () => {
  it("stacks start offsets from the left and end offsets from the right", () => {
    expect(
      measureGlassTablePinOffsets([
        { id: "name", width: 80, pin: "start" },
        { id: "status", width: 72, pin: false },
        { id: "code", width: 64, pin: "start" },
        { id: "note", width: 96, pin: "end" },
        { id: "path", width: 88, pin: "end" },
      ]),
    ).toEqual({
      name: { position: "start", offset: 0, edge: false },
      code: { position: "start", offset: 80, edge: true },
      note: { position: "end", offset: 88, edge: true },
      path: { position: "end", offset: 0, edge: false },
    });
  });
});
