import { describe, expect, it } from "vitest";
import { applyGlassTableWheel } from "./table-wheel";

function createViewport({
  scrollWidth,
  clientWidth,
  scrollHeight,
  clientHeight,
}: {
  scrollWidth: number;
  clientWidth: number;
  scrollHeight: number;
  clientHeight: number;
}) {
  const viewport = document.createElement("div");
  Object.defineProperties(viewport, {
    scrollWidth: { value: scrollWidth },
    clientWidth: { value: clientWidth },
    scrollHeight: { value: scrollHeight },
    clientHeight: { value: clientHeight },
  });
  viewport.scrollLeft = 0;
  viewport.scrollTop = 0;
  return viewport;
}

describe("applyGlassTableWheel", () => {
  it("scrolls the table instead of leaving wheel deltas unused", () => {
    const viewport = createViewport({
      scrollWidth: 800,
      clientWidth: 400,
      scrollHeight: 800,
      clientHeight: 400,
    });

    applyGlassTableWheel(viewport, { deltaX: 0, deltaY: 40, shiftKey: false }, true);
    expect(viewport.scrollTop).toBe(40);
    expect(viewport.scrollLeft).toBe(0);
  });

  it("maps vertical wheel to horizontal scroll when the Y axis is hidden", () => {
    const viewport = createViewport({
      scrollWidth: 800,
      clientWidth: 400,
      scrollHeight: 400,
      clientHeight: 400,
    });

    applyGlassTableWheel(viewport, { deltaX: 0, deltaY: 40, shiftKey: false }, false);
    expect(viewport.scrollLeft).toBe(40);
    expect(viewport.scrollTop).toBe(0);
  });
});
