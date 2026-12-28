import { describe, expect, it } from "vitest";
import { filterGlassTableRows } from "./table-search";

type Row = { name: string; code: string };

const columns = [
  { id: "name", text: (row: Row) => row.name },
  { id: "code", text: (row: Row) => row.code },
];

const rows: Row[] = [
  { name: "資料 1", code: "SKU-A" },
  { name: "資料 2", code: "SKU-B" },
];

describe("filterGlassTableRows", () => {
  it("matches visible columns only", () => {
    expect(filterGlassTableRows(rows, columns, "SKU-A", {})).toEqual([rows[0]]);
    expect(filterGlassTableRows(rows, columns, "SKU-A", { code: false })).toEqual([]);
    expect(filterGlassTableRows(rows, columns, "資料 2", { code: false })).toEqual([rows[1]]);
  });

  it("returns every row when the query is empty", () => {
    expect(filterGlassTableRows(rows, columns, "", { code: false })).toEqual(rows);
  });
});
