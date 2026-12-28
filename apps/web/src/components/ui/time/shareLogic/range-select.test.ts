import { describe, expect, it } from "vitest";
import { applyRangeDay } from "./range-select";

const start = { year: 2026, month: 12, day: 1 };
const end = { year: 2026, month: 12, day: 31 };
const mid = { year: 2026, month: 12, day: 15 };

describe("applyRangeDay", () => {
  it("updates the start date when the start segment is active", () => {
    expect(applyRangeDay(mid, start, end, "start")).toEqual({
      start: mid,
      end,
      complete: true,
      nextPart: "end",
    });
  });

  it("updates the end date when the end segment is active", () => {
    expect(applyRangeDay(mid, start, end, "end")).toEqual({
      start,
      end: mid,
      complete: true,
      nextPart: "end",
    });
  });

  it("starts a new range when no segment is active", () => {
    expect(applyRangeDay(mid, start, end, null)).toEqual({
      start: mid,
      end: null,
      complete: false,
      nextPart: null,
    });
  });
});
