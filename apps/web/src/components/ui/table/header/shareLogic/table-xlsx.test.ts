import { describe, expect, it } from "vitest";
import { toXlsx } from "./table-xlsx";

describe("toXlsx", () => {
  it("builds a zip workbook with the sheet payload", () => {
    const bytes = toXlsx([
      { header: "名稱", values: ["資料 1", "資料 2"] },
      { header: "金額", values: ["1,280.50", "2,561.00"] },
    ]);
    const text = new TextDecoder().decode(bytes);

    expect(bytes[0]).toBe(0x50);
    expect(bytes[1]).toBe(0x4b);
    expect(text).toContain("xl/workbook.xml");
    expect(text).toContain("xl/worksheets/sheet1.xml");
    expect(text).toContain("名稱");
    expect(text).toContain("1,280.50");
  });
});
