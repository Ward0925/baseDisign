import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { GlassDialog } from "./glass-dialog";

function DialogHarness({
  overlay = false,
  closeOnOutside,
}: {
  overlay?: boolean;
  closeOnOutside?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        打開彈窗
      </button>
      <button type="button">頁面按鈕</button>
      <GlassDialog
        open={open}
        onOpenChange={setOpen}
        title="預覽"
        overlay={overlay}
        closeOnOutside={closeOnOutside}
      >
        <p>彈窗內容</p>
      </GlassDialog>
    </div>
  );
}

describe("GlassDialog", () => {
  it("stays open on outside click by default without an overlay", async () => {
    const user = userEvent.setup();
    render(<DialogHarness />);

    await user.click(screen.getByRole("button", { name: "打開彈窗" }));
    await user.click(screen.getByRole("button", { name: "頁面按鈕" }));
    expect(screen.getByRole("dialog", { name: "預覽" })).toBeInTheDocument();
  });

  it("closes on overlay click by default with an overlay", async () => {
    const user = userEvent.setup();
    const changes: boolean[] = [];
    render(
      <GlassDialog open onOpenChange={(next) => changes.push(next)} title="遮罩彈窗">
        <p>內容</p>
      </GlassDialog>,
    );

    await user.click(screen.getByRole("button", { name: "關閉彈窗" }));
    expect(changes[0]).toBe(false);
  });

  it("closes when clicking outside the dialog panel", async () => {
    const user = userEvent.setup();
    render(<DialogHarness closeOnOutside />);

    await user.click(screen.getByRole("button", { name: "打開彈窗" }));
    expect(screen.getByRole("dialog", { name: "預覽" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "頁面按鈕" }));
    expect(screen.queryByRole("dialog", { name: "預覽" })).not.toBeInTheDocument();
  });

  it("stays open when clicking inside the dialog panel", async () => {
    const user = userEvent.setup();
    render(<DialogHarness />);

    await user.click(screen.getByRole("button", { name: "打開彈窗" }));
    await user.click(screen.getByText("彈窗內容"));
    expect(screen.getByRole("dialog", { name: "預覽" })).toBeInTheDocument();
  });

  it.each([false, true])("stays open on outside click when closeOnOutside is false (overlay %s)", async (overlay) => {
    const user = userEvent.setup();
    const changes: boolean[] = [];
    render(
      <div>
        <button type="button">頁面按鈕</button>
        <GlassDialog
          open
          onOpenChange={(next) => changes.push(next)}
          title="固定"
          overlay={overlay}
          closeOnOutside={false}
        >
          <p>內容</p>
        </GlassDialog>
      </div>,
    );

    const outside = overlay
      ? (document.querySelector("[aria-hidden='true'].absolute") as HTMLElement)
      : screen.getByRole("button", { name: "頁面按鈕" });
    await user.click(outside);
    expect(changes).toEqual([]);

    await user.keyboard("{Escape}");
    expect(changes).toEqual([false]);
  });
});
