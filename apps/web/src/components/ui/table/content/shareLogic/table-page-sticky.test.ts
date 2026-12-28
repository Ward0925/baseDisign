import { describe, expect, it } from "vitest";
import { readPageStickyOffset } from "./table-page-sticky";

describe("readPageStickyOffset", () => {
  it("returns 0 when the page header is missing", () => {
    expect(readPageStickyOffset()).toBe(0);
  });

  it("adds the sticky header top and height", () => {
    const sticky = document.createElement("div");
    sticky.className = "sticky";
    sticky.style.top = "16px";
    sticky.getBoundingClientRect = () =>
      ({
        height: 80,
        width: 320,
        top: 16,
        bottom: 96,
        left: 0,
        right: 320,
        x: 0,
        y: 16,
        toJSON: () => ({}),
      }) as DOMRect;

    const header = document.createElement("div");
    header.setAttribute("data-shell-header", "");
    sticky.append(header);
    document.body.append(sticky);

    expect(readPageStickyOffset()).toBe(96);

    sticky.remove();
  });
});
