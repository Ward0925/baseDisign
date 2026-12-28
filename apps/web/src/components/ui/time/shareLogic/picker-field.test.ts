import { describe, expect, it, vi } from "vitest";
import { commitTypedPicker, resolveOpenPickerValue } from "./picker-field";

describe("commitTypedPicker", () => {
  it("commits a parsed single value", () => {
    const commitSingle = vi.fn();
    commitTypedPicker({
      text: "2026-01-15",
      summary: "2026-12-27",
      mode: "single",
      parseSingle: (text) => (text === "2026-01-15" ? text : null),
      parseRange: () => null,
      commitSingle,
      commitRange: vi.fn(),
      revert: vi.fn(),
    });
    expect(commitSingle).toHaveBeenCalledWith("2026-01-15");
  });

  it("reverts an invalid single value", () => {
    const revert = vi.fn();
    const commitSingle = vi.fn();
    commitTypedPicker({
      text: "not-a-date",
      summary: "2026-12-27",
      mode: "single",
      parseSingle: () => null,
      parseRange: () => null,
      commitSingle,
      commitRange: vi.fn(),
      revert,
    });
    expect(commitSingle).not.toHaveBeenCalled();
    expect(revert).toHaveBeenCalled();
  });
});

describe("resolveOpenPickerValue", () => {
  it("keeps the committed range when typed text is invalid", () => {
    expect(
      resolveOpenPickerValue({
        text: "bad",
        mode: "range",
        singleValue: "",
        rangeValue: { start: "2026-12-01", end: "2026-12-31" },
        parseSingle: () => null,
        parseRange: () => null,
      }),
    ).toEqual({
      single: "",
      range: { start: "2026-12-01", end: "2026-12-31" },
    });
  });
});
