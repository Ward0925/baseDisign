import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { GlassDrawer } from "./glass-drawer";

function DrawerHarness({ closeOnOutside }: { closeOnOutside?: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        打開主題
      </button>
      <button type="button">頁面按鈕</button>
      <GlassDrawer open={open} onOpenChange={setOpen} title="主題" overlay={false} closeOnOutside={closeOnOutside}>
        <p>抽屜內容</p>
      </GlassDrawer>
    </div>
  );
}

describe("GlassDrawer", () => {
  it("does not mount content while closed", () => {
    render(
      <GlassDrawer open={false} onOpenChange={() => undefined} title="關閉">
        <p>隱藏內容</p>
      </GlassDrawer>,
    );
    expect(screen.queryByText("隱藏內容")).not.toBeInTheDocument();
    expect(screen.queryByRole("dialog", { name: "關閉" })).not.toBeInTheDocument();
  });

  it("stays open on outside click by default without an overlay", async () => {
    const user = userEvent.setup();
    render(<DrawerHarness />);

    await user.click(screen.getByRole("button", { name: "打開主題" }));
    await user.click(screen.getByRole("button", { name: "頁面按鈕" }));
    expect(screen.getByRole("dialog", { name: "主題" })).toBeInTheDocument();
  });

  it("closes on outside click by default with an overlay", async () => {
    const user = userEvent.setup();
    const changes: boolean[] = [];
    render(
      <GlassDrawer open onOpenChange={(next) => changes.push(next)} title="遮罩抽屜">
        <p>內容</p>
      </GlassDrawer>,
    );

    await user.click(screen.getByRole("button", { name: "關閉抽屜" }));
    expect(changes[0]).toBe(false);
  });

  it("closes when clicking outside the drawer panel", async () => {
    const user = userEvent.setup();
    render(<DrawerHarness closeOnOutside />);

    await user.click(screen.getByRole("button", { name: "打開主題" }));
    expect(screen.getByRole("dialog", { name: "主題" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "頁面按鈕" }));
    expect(screen.queryByRole("dialog", { name: "主題" })).not.toBeInTheDocument();
  });

  it("stays open when clicking inside the drawer panel", async () => {
    const user = userEvent.setup();
    render(<DrawerHarness />);

    await user.click(screen.getByRole("button", { name: "打開主題" }));
    await user.click(screen.getByText("抽屜內容"));
    expect(screen.getByRole("dialog", { name: "主題" })).toBeInTheDocument();
  });

  it.each([false, true])("stays open on outside click when closeOnOutside is false (overlay %s)", async (overlay) => {
    const user = userEvent.setup();
    const changes: boolean[] = [];
    render(
      <div>
        <button type="button">頁面按鈕</button>
        <GlassDrawer
          open
          onOpenChange={(next) => changes.push(next)}
          title="固定"
          overlay={overlay}
          closeOnOutside={false}
        >
          <p>內容</p>
        </GlassDrawer>
      </div>,
    );

    const outside = overlay
      ? (document.querySelector("[data-drawer-layer] > div") as HTMLElement)
      : screen.getByRole("button", { name: "頁面按鈕" });
    await user.click(outside);
    expect(changes).toEqual([]);

    await user.keyboard("{Escape}");
    expect(changes).toEqual([false]);
  });

  it("stacks the later-opened drawer on top", async () => {
    const user = userEvent.setup();
    const closed: string[] = [];
    const drawers = (second: boolean) => (
      <>
        <GlassDrawer open={second} onOpenChange={() => closed.push("後開")} title="後開" overlay={false}>
          <p>後開內容</p>
        </GlassDrawer>
        <GlassDrawer open onOpenChange={() => closed.push("先開")} title="先開" overlay={false}>
          <p>先開內容</p>
        </GlassDrawer>
      </>
    );
    const { rerender } = render(drawers(false));
    rerender(drawers(true));

    const layers = [...document.querySelectorAll("[data-drawer-layer='open']")];
    expect(layers.at(-1)).toContainElement(screen.getByRole("dialog", { name: "後開" }));

    await user.keyboard("{Escape}");
    expect(closed).toEqual(["後開"]);
  });

  it("raises a covered drawer when its trigger is clicked again", async () => {
    const user = userEvent.setup();
    function Harness() {
      const [first, setFirst] = useState(false);
      const [second, setSecond] = useState(false);
      return (
        <div>
          <button type="button" data-drawer-trigger="first" onClick={() => setFirst((value) => !value)}>
            調適
          </button>
          <button type="button" onClick={() => setSecond(true)}>
            由右向左
          </button>
          <GlassDrawer open={first} onOpenChange={setFirst} title="調適抽屜" overlay={false} triggerId="first">
            <p>調適內容</p>
          </GlassDrawer>
          <GlassDrawer open={second} onOpenChange={setSecond} title="右側抽屜" overlay={false}>
            <p>右側內容</p>
          </GlassDrawer>
        </div>
      );
    }
    const top = () =>
      [...document.querySelectorAll("[data-drawer-layer='open'] aside")].at(-1)?.getAttribute("aria-label");
    render(<Harness />);

    await user.click(screen.getByRole("button", { name: "調適" }));
    await user.click(screen.getByRole("button", { name: "由右向左" }));
    expect(top()).toBe("右側抽屜");

    await user.click(screen.getByRole("button", { name: "調適" }));
    expect(top()).toBe("調適抽屜");

    await user.click(screen.getByRole("button", { name: "調適" }));
    expect(screen.queryByRole("dialog", { name: "調適抽屜" })).not.toBeInTheDocument();
  });

  it("pushes content only when push is enabled", () => {
    const drawer = (open: boolean, push?: boolean) => (
      <GlassDrawer open={open} onOpenChange={() => undefined} title="推擠" push={push}>
        <p>內容</p>
      </GlassDrawer>
    );
    const { rerender } = render(drawer(true));
    expect(document.body.style.getPropertyValue("--drawer-push-right")).toBe("");

    rerender(drawer(true, true));
    expect(document.body.style.getPropertyValue("--drawer-push-right")).toBe("400px");

    rerender(drawer(false, true));
    expect(document.body.style.getPropertyValue("--drawer-push-right")).toBe("");
  });
});
