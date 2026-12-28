import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GlassTooltip, pickTooltipAlign, pickTooltipSide } from "./glass-tooltip";

afterEach(() => {
  vi.restoreAllMocks();
  window.innerHeight = 768;
  window.innerWidth = 1024;
});

describe("GlassTooltip", () => {
  it("shows the hint when the control is focused and hides it on blur", async () => {
    const user = userEvent.setup();
    render(
      <GlassTooltip content="儲存 (Ctrl+Enter)">
        <button type="button">儲存</button>
      </GlassTooltip>,
    );

    await user.tab();
    expect(await screen.findByRole("tooltip")).toHaveTextContent("儲存 (Ctrl+Enter)");

    await user.tab();
    await waitFor(() => {
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    });
  });

  it("stays open so the pointer can enter and select the text", async () => {
    const user = userEvent.setup();
    render(
      <GlassTooltip content="儲存 (Ctrl+Enter)">
        <button type="button">儲存</button>
      </GlassTooltip>,
    );

    await user.tab();
    const tip = await screen.findByRole("tooltip");
    await user.hover(tip);
    tip.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    (screen.getByRole("button", { name: "儲存" }) as HTMLButtonElement).blur();
    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(screen.getByRole("tooltip")).toHaveTextContent("儲存 (Ctrl+Enter)");
    expect(tip.className).toContain("select-text");
  });

  it("uses the opposite theme so the hint stays readable", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <GlassTooltip content="儲存 (Ctrl+Enter)">
        <button type="button">儲存</button>
      </GlassTooltip>,
    );

    await user.tab();
    const lightPage = (await screen.findByRole("tooltip")).firstElementChild as HTMLElement;
    expect(lightPage.style.color).toBe("oklch(0.96 0.006 250)");
    unmount();

    document.documentElement.classList.add("dark");
    try {
      render(
        <GlassTooltip content="儲存 (Ctrl+Enter)">
          <button type="button">儲存</button>
        </GlassTooltip>,
      );
      await user.tab();
      const darkPage = (await screen.findByRole("tooltip")).firstElementChild as HTMLElement;
      expect(darkPage.style.color).toBe("rgb(20, 28, 40)");
    } finally {
      document.documentElement.classList.remove("dark");
    }
  });

  it("prefers a vertical side and uses the side that still has room", () => {
    const anchor = document.createElement("div");
    const bubble = document.createElement("div");
    vi.spyOn(anchor, "getBoundingClientRect").mockReturnValue({
      x: 40,
      y: 4,
      top: 4,
      left: 40,
      bottom: 44,
      right: 80,
      width: 40,
      height: 40,
      toJSON() {
        return {};
      },
    });
    vi.spyOn(bubble, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      bottom: 56,
      right: 120,
      width: 120,
      height: 56,
      toJSON() {
        return {};
      },
    });

    expect(pickTooltipSide(anchor, bubble, "top", 8)).toBe("bottom");

    window.innerHeight = 80;
    expect(pickTooltipSide(anchor, bubble, "top", 8)).toBe("right");
  });

  it("aligns the hint inward when the control sits against the viewport edge", () => {
    const anchor = document.createElement("div");
    const bubble = document.createElement("div");
    vi.spyOn(anchor, "getBoundingClientRect").mockReturnValue({
      x: 900,
      y: 40,
      top: 40,
      left: 900,
      bottom: 72,
      right: 980,
      width: 80,
      height: 32,
      toJSON() {
        return {};
      },
    });
    vi.spyOn(bubble, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      bottom: 40,
      right: 220,
      width: 220,
      height: 40,
      toJSON() {
        return {};
      },
    });

    window.innerWidth = 1024;
    expect(pickTooltipAlign(anchor, bubble, "top")).toBe("end");
  });

  it("shows only the latest hint when moving between controls", async () => {
    const user = userEvent.setup();
    render(
      <>
        <GlassTooltip content="可用值：8、16、24、32、40">
          <button type="button">小卡上下內距</button>
        </GlassTooltip>
        <GlassTooltip content="可用值：1、2、3、4、5、6">
          <button type="button">每列張數</button>
        </GlassTooltip>
      </>,
    );

    await user.tab();
    expect(await screen.findByRole("tooltip")).toHaveTextContent("可用值：8、16、24、32、40");

    await user.hover(screen.getByRole("button", { name: "每列張數" }));
    await waitFor(() => {
      const tips = screen.getAllByRole("tooltip");
      expect(tips).toHaveLength(1);
      expect(tips[0]).toHaveTextContent("可用值：1、2、3、4、5、6");
    });
  });

  it("keeps the hint visible after the focused control is clicked", async () => {
    const user = userEvent.setup();
    render(
      <GlassTooltip content="儲存 (Ctrl+Enter)">
        <button type="button">儲存</button>
      </GlassTooltip>,
    );

    await user.click(screen.getByRole("button", { name: "儲存" }));
    expect(await screen.findByRole("tooltip")).toHaveTextContent("儲存 (Ctrl+Enter)");
  });
});
