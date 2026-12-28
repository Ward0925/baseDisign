import { describe, expect, it } from "vitest";
import { visibleTablePages } from "./table-pagination";

describe("visibleTablePages", () => {
  it("lists every page when there are few pages", () => {
    expect(visibleTablePages(1, 3)).toEqual([1, 2, 3]);
  });

  it("keeps nearby pages and ends when there are many pages", () => {
    expect(visibleTablePages(1, 30)).toEqual([1, 2, "ellipsis", 30]);
    expect(visibleTablePages(8, 30)).toEqual([1, "ellipsis", 7, 8, 9, "ellipsis", 30]);
    expect(visibleTablePages(30, 30)).toEqual([1, "ellipsis", 29, 30]);
  });
});
