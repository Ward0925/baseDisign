import { describe, expect, it } from "vitest";
import { readTableHeaderPin } from "./table-header-pin";

describe("readTableHeaderPin", () => {
  it("pins the header while table data is still under the page header", () => {
    expect(
      readTableHeaderPin({
        tableTop: 40,
        tableBottom: 420,
        tableLeft: 360,
        tableWidth: 577,
        stickyOffset: 80,
        headerHeight: 40,
        scrollLeft: 180,
      }),
    ).toEqual({
      pinned: true,
      left: 360,
      width: 577,
      scrollLeft: 180,
      stickyTop: 80,
    });
  });

  it("sticks to the nested scroll parent instead of the page header offset", () => {
    expect(
      readTableHeaderPin({
        tableTop: 100,
        tableBottom: 420,
        tableLeft: 520,
        tableWidth: 240,
        stickyOffset: 80,
        headerHeight: 40,
        scrollLeft: 0,
        scrollParentTop: 128,
      }),
    ).toEqual({
      pinned: true,
      left: 520,
      width: 240,
      scrollLeft: 0,
      stickyTop: 0,
    });
  });

  it("releases the header after the table data ends", () => {
    expect(
      readTableHeaderPin({
        tableTop: -200,
        tableBottom: 110,
        tableLeft: 360,
        tableWidth: 577,
        stickyOffset: 80,
        headerHeight: 40,
        scrollLeft: 0,
      }).pinned,
    ).toBe(false);
  });
});
