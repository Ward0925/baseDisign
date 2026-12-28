import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { GlassTable, type GlassTableColumn } from "./GlassTable";

type Row = {
  id: string;
  name: string;
  status: string;
  day: string;
  at: string;
  time: string;
  code: string;
};

const rows: Row[] = Array.from({ length: 12 }, (_, index) => ({
  id: String(index + 1),
  name: `資料 ${index + 1}`,
  status: "on",
  day: "2026-12-01",
  at: "2026-12-01 08:00:00",
  time: "08:16:00",
  code: `C${index + 1}`,
}));

const columns: GlassTableColumn<Row>[] = [
  { id: "name", header: "名稱", text: (row) => row.name },
  { id: "status", header: "狀態", text: (row) => row.status },
  { id: "day", header: "日期", text: (row) => row.day },
  { id: "at", header: "更新", text: (row) => row.at },
  { id: "time", header: "時間", text: (row) => row.time },
  { id: "code", header: "代碼", text: (row) => row.code },
];

describe("GlassTable config", () => {
  it("applies the config defaults", () => {
    render(<GlassTable columns={columns} config={{ data: rows, header: { title: "列表" } }} />);
    expect(screen.getByRole("heading", { name: "列表" })).toBeInTheDocument();
    expect(screen.getByLabelText("查詢")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "複製" })).toBeInTheDocument();
    expect(screen.getByText("共 12 筆")).toBeInTheDocument();
    expect(screen.getByLabelText("顯示筆數")).toHaveTextContent("10");
    expect(screen.queryByRole("group", { name: "欄位選擇" })).not.toBeInTheDocument();
    expect(document.querySelector("[data-table-pin-toggle]")).toBeNull();
    expect(screen.queryByRole("columnheader", { name: "操作" })).not.toBeInTheDocument();
  });

  it("configures header, columns and footer", () => {
    function Extra() {
      return <span>自訂</span>;
    }
    render(
      <GlassTable
        columns={columns}
        config={{
          data: rows,
          card: { fieldSelection: true },
          header: {
            title: "列表",
            component: Extra,
            default: { searchBox: false, copy: false, csv: false, xlsx: false, fieldSelection: false },
          },
          content: {
            hideField: "time, 更新",
            fixedColumn: { left: "name", right: "代碼", checkBox: true },
            yScroll: { display: true, columns: 5 },
          },
          footer: { recordCount: false, recordCountMenu: { default: 5, menu: [5, 15] } },
        }}
      />,
    );
    expect(screen.getByText("自訂")).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "欄位選擇" })).toBeInTheDocument();
    expect(screen.queryByLabelText("查詢")).not.toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "表格操作" })).not.toBeInTheDocument();
    expect(screen.queryByRole("columnheader", { name: "時間" })).not.toBeInTheDocument();
    expect(screen.queryByRole("columnheader", { name: "更新" })).not.toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "名稱" })).toHaveStyle({ position: "sticky", left: "0px" });
    expect(screen.getByRole("columnheader", { name: "代碼" })).toHaveStyle({ position: "sticky", right: "0px" });
    expect(document.querySelector("[data-table-pin-toggle]")).not.toBeNull();
    expect(screen.queryByText("共 12 筆")).not.toBeInTheDocument();
    expect(screen.getByLabelText("顯示筆數")).toHaveTextContent("5");
    expect(screen.queryByText("資料 6")).not.toBeInTheDocument();
  });

  it("shows every row without page switching and infers columns", () => {
    render(<GlassTable config={{ data: rows, footer: { pageSwitch: false } }} />);
    expect(screen.getByRole("columnheader", { name: "name" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "下一頁" })).not.toBeInTheDocument();
    expect(screen.getByText("資料 12")).toBeInTheDocument();
  });

  it("renders the configured editors and keeps stored date formats", async () => {
    const user = userEvent.setup();
    const onRowUpdate = vi.fn();
    render(
      <GlassTable
        columns={columns}
        onRowUpdate={onRowUpdate}
        config={{
          data: rows,
          content: {
            edit: {
              mode: "Single",
              execution: {
                名稱: { type: "input" },
                status: {
                  type: "select",
                  option: [
                    { label: "啟用", value: "on" },
                    { label: "停用", value: "off" },
                  ],
                  search: true,
                },
                day: { type: "date", mode: "民國" },
                at: { type: "datetime" },
                time: { type: "time" },
              },
            },
          },
        }}
      />,
    );
    await user.click(screen.getAllByRole("button", { name: "編輯" })[0]);
    expect(screen.getByRole("textbox", { name: "編輯名稱" })).toHaveValue("資料 1");
    expect(screen.getByLabelText("編輯日期")).toHaveValue("115-12-01");
    expect(screen.getByLabelText("編輯更新")).toHaveValue("2026-12-01 08:00:00");
    expect(screen.getByLabelText("編輯時間")).toHaveValue("08:16:00");
    expect(screen.queryByLabelText("編輯代碼")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "編輯狀態" }));
    expect(screen.getByPlaceholderText("查詢選項")).toBeInTheDocument();
    await user.click(screen.getByRole("option", { name: "停用" }));

    fireEvent.change(screen.getByLabelText("編輯日期"), { target: { value: "115-12-05" } });
    await user.click(screen.getByRole("button", { name: "儲存" }));
    expect(onRowUpdate.mock.calls[0][0].after).toMatchObject({ status: "off", day: "2026-12-05" });
  });

  it("clips overflowing text unless content.wrap is enabled", () => {
    const { rerender } = render(
      <GlassTable
        columns={[{ id: "name", header: "名稱", text: (row: Row) => row.name }]}
        config={{ data: rows }}
      />,
    );
    expect(screen.getByText("資料 1")).toHaveClass("truncate");

    rerender(
      <GlassTable
        columns={[{ id: "name", header: "名稱", text: (row: Row) => row.name }]}
        config={{ data: rows, content: { wrap: true } }}
      />,
    );
    const text = screen.getByText("資料 1");
    expect(text).toHaveClass("break-words");
    expect(text).not.toHaveClass("truncate");
    expect(text.closest("td")).toHaveClass("whitespace-normal");
  });

  it("enables batch editing", () => {
    render(
      <GlassTable
        columns={columns}
        config={{
          data: rows,
          content: { edit: { mode: "batch", execution: { name: { type: "input" } } } },
        }}
      />,
    );
    expect(screen.getByRole("button", { name: "送出" })).toBeInTheDocument();
    expect(screen.getAllByRole("textbox", { name: "編輯名稱" })).toHaveLength(10);
  });
});
