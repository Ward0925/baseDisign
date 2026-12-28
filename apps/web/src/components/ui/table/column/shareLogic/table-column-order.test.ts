import { describe, expect, it } from "vitest";
import {
  moveGlassTableColumn,
  syncGlassTableColumnOrder,
} from "./table-column-order";

describe("moveGlassTableColumn", () => {
  it("moves a column to the target position", () => {
    expect(moveGlassTableColumn(["name", "status", "owner"], "name", "owner")).toEqual([
      "status",
      "owner",
      "name",
    ]);
    expect(moveGlassTableColumn(["name", "status", "owner"], "owner", "name")).toEqual([
      "owner",
      "name",
      "status",
    ]);
  });

  it("keeps the current order when the drop target is unchanged", () => {
    expect(moveGlassTableColumn(["name", "status"], "name", "name")).toEqual(["name", "status"]);
  });
});

describe("syncGlassTableColumnOrder", () => {
  it("keeps existing order and appends new columns", () => {
    expect(syncGlassTableColumnOrder(["status", "name"], ["name", "status", "owner"])).toEqual([
      "status",
      "name",
      "owner",
    ]);
  });
});
