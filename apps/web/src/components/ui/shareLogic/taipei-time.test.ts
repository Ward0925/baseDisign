import { describe, expect, it } from "vitest";
import {
  convertDateEra,
  defaultDateRange,
  defaultSingleDate,
  formatDate,
  parseDate,
  parseTypedDateRange,
  quickDateRange,
  rangeSegmentBounds,
  type DateTimeParts,
} from "@/components/ui/shareLogic/taipei-time";

const noon: DateTimeParts = {
  year: 2026,
  month: 12,
  day: 27,
  hour: 12,
  minute: 0,
  second: 0,
};

describe("taipei-time", () => {
  it("formats and parses Gregorian and ROC dates", () => {
    expect(formatDate(noon)).toBe("2026-12-27");
    expect(formatDate(noon, "roc")).toBe("115-12-27");
    expect(parseDate("2026-12-27")).toEqual({ year: 2026, month: 12, day: 27 });
    expect(parseDate("115-12-27", "roc")).toEqual({ year: 2026, month: 12, day: 27 });
    expect(convertDateEra("2026-12-27", "gregorian", "roc")).toBe("115-12-27");
  });

  it("defaults single dates to today and ranges to this month", () => {
    expect(defaultSingleDate("gregorian", noon)).toBe("2026-12-27");
    expect(defaultDateRange("gregorian", noon)).toEqual({
      start: "2026-12-01",
      end: "2026-12-31",
    });
  });

  it("treats last month in December as November", () => {
    expect(quickDateRange("last-month", noon)).toEqual({
      start: { year: 2026, month: 11, day: 1 },
      end: { year: 2026, month: 11, day: 30 },
    });
  });

  it("parses typed ranges joined by ~", () => {
    expect(parseTypedDateRange("2026-12-01 ~ 2026-12-31")).toEqual({
      start: "2026-12-01",
      end: "2026-12-31",
    });
  });

  it("returns range segment bounds around the separator", () => {
    expect(rangeSegmentBounds("2026-12-01 ~ 2026-12-31")).toEqual({
      startFrom: 0,
      startTo: 10,
      endFrom: 13,
      endTo: 23,
    });
  });
});
