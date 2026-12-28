import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { GlassTable, type GlassTableColumn } from "./GlassTable";

type Row = { id: string; name: string; status: string };

const columns: GlassTableColumn<Row>[] = [
  { id: "name", header: "名稱", text: (row) => row.name },
  {
    id: "status",
    header: "狀態",
    text: (row) => row.status,
    edit: {
      type: "select",
      options: [
        { value: "啟用", label: "啟用" },
        { value: "停用", label: "停用" },
      ],
    },
  },
];

const rows: Row[] = [
  { id: "1", name: "資料 1", status: "啟用" },
  { id: "2", name: "資料 2", status: "啟用" },
];

describe("GlassTable editing", () => {
  it("edits a row with the action icons and keyboard shortcuts", async () => {
    const user = userEvent.setup();
    const onRowUpdate = vi.fn();
    const onRowDelete = vi.fn();
    render(
      <GlassTable
        title="資料列表"
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        editable
        onRowUpdate={onRowUpdate}
        onRowDelete={onRowDelete}
      />,
    );

    const actions = screen.getByRole("columnheader", { name: "操作" });
    expect(actions).toHaveStyle({ position: "sticky", right: "0px" });

    await user.click(screen.getAllByRole("button", { name: "編輯" })[0]);
    const input = screen.getByRole("textbox", { name: "編輯名稱" });
    expect(screen.getByRole("button", { name: "儲存" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "刪除" })).toBeInTheDocument();
    await user.clear(input);
    await user.type(input, "新名稱");
    await user.keyboard("{Control>}{Enter}{/Control}");
    expect(onRowUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ id: "1", after: { id: "1", name: "新名稱", status: "啟用" } }),
    );
    expect(screen.getByText("新名稱")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "儲存" })).not.toBeInTheDocument();

    await user.dblClick(screen.getByText("資料 2"));
    await user.type(screen.getByRole("textbox", { name: "編輯名稱" }), "X");
    await user.keyboard("{Escape}");
    expect(screen.getByText("資料 2")).toBeInTheDocument();

    await user.dblClick(screen.getByText("資料 2"));
    await user.click(screen.getByRole("button", { name: "刪除" }));
    expect(onRowDelete).toHaveBeenCalledWith(rows[1]);
    expect(screen.queryByText("資料 2")).not.toBeInTheDocument();
  });

  it("keeps editing while using a dropdown and cancels on outside clicks", async () => {
    const user = userEvent.setup();
    render(
      <GlassTable title="資料列表" columns={columns} rows={rows} rowKey={(row) => row.id} editable />,
    );

    await user.click(screen.getAllByRole("button", { name: "編輯" })[0]);
    await user.click(screen.getByRole("button", { name: "編輯狀態" }));
    await user.click(screen.getByRole("option", { name: "停用" }));
    expect(screen.getByRole("button", { name: "編輯狀態" })).toHaveTextContent("停用");

    const viewport = screen.getByRole("table").closest(".scroll-area-viewport");
    const track = document.createElement("div");
    track.className = "scroll-area-track scroll-area-track-x";
    viewport?.parentElement?.parentElement?.append(track);
    await user.click(track);
    expect(screen.getByRole("button", { name: "儲存" })).toBeInTheDocument();

    await user.click(screen.getByText("資料 2"));
    expect(screen.queryByRole("button", { name: "儲存" })).not.toBeInTheDocument();
    expect(screen.queryByText("停用")).not.toBeInTheDocument();
  });

  it("confirms batch changes in a dialog before updating", async () => {
    const user = userEvent.setup();
    const onBatchUpdate = vi.fn();
    render(
      <GlassTable
        title="資料列表"
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        batchEditable
        onBatchUpdate={onBatchUpdate}
      />,
    );

    const submit = screen.getByRole("button", { name: "送出" });
    await user.hover(submit);
    expect(submit.style.boxShadow).toContain("--glass-focus");
    await user.unhover(submit);
    expect(submit.style.boxShadow).toBe("");
    const [first, second] = screen.getAllByRole("textbox", { name: "編輯名稱" });
    await user.type(first, "A");
    await user.type(second, "B");
    await user.click(submit);

    const dialog = within(screen.getByRole("dialog", { name: "確認變更" }));
    expect(dialog.getByText("資料 1A")).toBeInTheDocument();
    expect(dialog.getByText("資料 2B")).toBeInTheDocument();
    expect(onBatchUpdate).not.toHaveBeenCalled();

    await user.click(dialog.getByRole("button", { name: "確認" }));
    expect(onBatchUpdate).toHaveBeenCalledTimes(1);
    expect(onBatchUpdate.mock.calls[0][0].updates).toHaveLength(2);
    expect(submit.parentElement?.textContent).toBe("");
  });
});
