import { describe, expect, it } from "vitest";
import { compareTableCellText, parseTableSortNumber } from "./table-sort";

describe("parseTableSortNumber", () => {
  it("reads locale numbers, signed values, and percentages", () => {
    expect(parseTableSortNumber("1,280.50")).toBe(1280.5);
    expect(parseTableSortNumber("-96.25")).toBe(-96.25);
    expect(parseTableSortNumber("8.5%")).toBe(8.5);
  });

  it("leaves dates, phones, and mixed codes as text", () => {
    expect(parseTableSortNumber("2026-12-01")).toBeNull();
    expect(parseTableSortNumber("02-2700-1000")).toBeNull();
    expect(parseTableSortNumber("SKU-001-TW")).toBeNull();
  });
});

describe("compareTableCellText", () => {
  it("sorts formatted numbers by value", () => {
    expect(compareTableCellText("96.00", "1,280.50")).toBeLessThan(0);
    expect(compareTableCellText("-8", "16")).toBeLessThan(0);
    expect(compareTableCellText("8.5%", "17%")).toBeLessThan(0);
  });

  it("sorts labels and codes naturally", () => {
    expect(compareTableCellText("資料 2", "資料 10")).toBeLessThan(0);
    expect(compareTableCellText("2026-12-01", "2026-12-02")).toBeLessThan(0);
  });
});
