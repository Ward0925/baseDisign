import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { GlassTable, type GlassTableColumn } from "./GlassTable";

type Row = { id: string; name: string };

const columns: GlassTableColumn<Row>[] = [
  { id: "name", header: "名稱", text: (row) => row.name },
];

const rows: Row[] = Array.from({ length: 12 }, (_, index) => ({
  id: String(index + 1),
  name: `資料 ${index + 1}`,
}));

describe("GlassTable", () => {
  it("caps data cells at the table cell max width", () => {
    render(
      <GlassTable
        title="資料列表"
        columns={[{ id: "path", header: "路徑", text: (row) => row.name }]}
        rows={[{ id: "1", name: "/ops/records/very/long/path" }]}
        rowKey={(row) => row.id}
      />,
    );

    const text = screen.getByText("/ops/records/very/long/path");
    expect(text.closest("td")).toHaveAttribute("style", expect.stringContaining("max-width: var(--table-cell-max-width)"));
    expect(text).toHaveAttribute("style", expect.stringContaining("max-width: var(--table-cell-max-width)"));
  });

  it("renders header, search, export actions, count, and pagination", () => {
    render(
      <GlassTable
        title="資料列表"
        headerExtra={<button type="button">新增</button>}
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
      />,
    );

    expect(screen.getByRole("heading", { name: "資料列表" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "新增" })).toBeInTheDocument();
    expect(screen.getByLabelText("查詢")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "複製" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "匯出 CSV" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "匯出 Excel" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "欄位" })).toBeInTheDocument();
    expect(screen.getByLabelText("表格操作")).toBeInTheDocument();
    expect(screen.getByText("共 12 筆")).toBeInTheDocument();
    expect(screen.getByLabelText("顯示筆數")).toBeInTheDocument();
    expect(screen.getByLabelText("頁碼")).toBeInTheDocument();
    const footer = screen.getByText("共 12 筆").parentElement;
    const pageSize = screen.getByLabelText("顯示筆數");
    const pager = screen.getByLabelText("頁碼");
    expect(footer?.contains(pager)).toBe(true);
    expect(
      Boolean(pager.compareDocumentPosition(pageSize) & Node.DOCUMENT_POSITION_FOLLOWING),
    ).toBe(true);
    expect(screen.getByText("資料 1")).toBeInTheDocument();
    expect(screen.queryByText("資料 11")).not.toBeInTheDocument();
  });

  it("filters rows and paginates", async () => {
    const user = userEvent.setup();
    render(
      <GlassTable
        title="資料列表"
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
      />,
    );

    await user.click(screen.getByRole("button", { name: "第 2 頁" }));
    expect(screen.getByText("資料 11")).toBeInTheDocument();
    expect(screen.queryByText("資料 1")).not.toBeInTheDocument();

    await user.type(screen.getByLabelText("查詢"), "資料 12");
    expect(screen.getByText("共 1 筆")).toBeInTheDocument();
    expect(screen.getByText("資料 12")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "清除" }));
    expect(screen.getByLabelText("查詢")).toHaveValue("");
    expect(screen.getByText("共 12 筆")).toBeInTheDocument();
    expect(screen.getByText("資料 1")).toBeInTheDocument();
  });

  it("searches visible columns only", async () => {
    const user = userEvent.setup();
    type SearchRow = Row & { code: string };
    const searchRows: SearchRow[] = rows.map((row) => ({
      ...row,
      code: `SKU-${row.id}`,
    }));
    const twoColumns: GlassTableColumn<SearchRow>[] = [
      { id: "name", header: "名稱", text: (row) => row.name },
      { id: "code", header: "代碼", text: (row) => row.code },
    ];

    render(
      <GlassTable
        title="資料列表"
        columns={twoColumns}
        rows={searchRows}
        rowKey={(row) => row.id}
      />,
    );

    await user.type(screen.getByLabelText("查詢"), "SKU-12");
    expect(screen.getByText("共 1 筆")).toBeInTheDocument();
    expect(screen.getByText("資料 12")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "欄位" }));
    await user.click(screen.getByRole("checkbox", { name: "代碼" }));
    expect(screen.getByText("沒有符合的資料")).toBeInTheDocument();
    expect(screen.getByText("共 0 筆")).toBeInTheDocument();

    await user.click(screen.getByRole("checkbox", { name: "代碼" }));
    expect(screen.getByText("資料 12")).toBeInTheDocument();
    expect(screen.getByText("共 1 筆")).toBeInTheDocument();
  });

  it("copies filtered rows", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    render(
      <GlassTable
        title="資料列表"
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
      />,
    );

    await user.click(screen.getByRole("button", { name: "複製" }));
    expect(writeText).toHaveBeenCalled();
    expect(writeText.mock.calls[0]?.[0]).toContain("名稱");
    expect(writeText.mock.calls[0]?.[0]).toContain("資料 1");
  });

  it("keeps vertical scrolling by default and can hide the Y axis", () => {
    const { container, rerender } = render(
      <GlassTable
        title="資料列表"
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        defaultPageSize={20}
      />,
    );

    const shown = container.querySelector(".scroll-area-viewport");
    expect(shown).toHaveClass("overflow-auto");

    rerender(
      <GlassTable
        title="資料列表"
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        defaultPageSize={20}
        showYAxis={false}
      />,
    );

    const hidden = container.querySelector(".scroll-area-viewport");
    expect(hidden).toHaveClass("overflow-x-auto");
    expect(hidden).toHaveClass("overflow-y-hidden");
  });

  it("keeps column names in the same table as the data", () => {
    render(
      <GlassTable
        title="資料列表"
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
      />,
    );

    const header = screen.getByRole("columnheader", { name: "名稱" });
    const cell = screen.getByText("資料 1");
    expect(header.closest("table")).toBe(cell.closest("table"));
    expect(header.closest(".scroll-area-viewport")).not.toBeNull();
  });

  it("cycles column sorting through ascending, descending, and restore", async () => {
    const user = userEvent.setup();
    const sortRows: Row[] = [
      { id: "1", name: "資料 10" },
      { id: "2", name: "資料 2" },
      { id: "3", name: "資料 1" },
    ];

    render(
      <GlassTable
        title="資料列表"
        columns={columns}
        rows={sortRows}
        rowKey={(row) => row.id}
      />,
    );

    const header = screen.getByRole("columnheader", { name: "名稱" });
    const names = () =>
      screen.getAllByRole("cell").map((cell) => cell.textContent);

    expect(header).toHaveAttribute("aria-sort", "none");
    expect(names()).toEqual(["資料 10", "資料 2", "資料 1"]);
    const sortButton = screen.getByRole("button", { name: "名稱" });
    expect(sortButton.querySelector("span")).toHaveClass("flex-1", "text-center");
    expect(sortButton.lastElementChild?.tagName.toLowerCase()).toBe("svg");

    await user.click(sortButton);
    expect(header).toHaveAttribute("aria-sort", "ascending");
    expect(names()).toEqual(["資料 1", "資料 2", "資料 10"]);

    await user.click(screen.getByRole("button", { name: "名稱" }));
    expect(header).toHaveAttribute("aria-sort", "descending");
    expect(names()).toEqual(["資料 10", "資料 2", "資料 1"]);

    await user.click(screen.getByRole("button", { name: "名稱" }));
    expect(header).toHaveAttribute("aria-sort", "none");
    expect(names()).toEqual(["資料 10", "資料 2", "資料 1"]);
  });

  it("downloads Excel as xlsx", async () => {
    const user = userEvent.setup();
    const downloads: string[] = [];
    const createObjectURL = vi.fn(() => "blob:table");
    const revokeObjectURL = vi.fn();
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: createObjectURL,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: revokeObjectURL,
    });
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(function mockClick(this: HTMLAnchorElement) {
        downloads.push(this.download);
      });

    render(
      <GlassTable
        title="資料列表"
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
      />,
    );

    await user.click(screen.getByRole("button", { name: "匯出 Excel" }));
    expect(downloads).toEqual(["資料列表.xlsx"]);
    click.mockRestore();
  });

  it("hides and shows columns from the column picker", async () => {
    const user = userEvent.setup();
    const twoColumns: GlassTableColumn<Row>[] = [
      { id: "name", header: "名稱", text: (row) => row.name },
      { id: "code", header: "代碼", text: (row) => row.id },
    ];

    render(
      <GlassTable
        title="資料列表"
        columns={twoColumns}
        rows={rows}
        rowKey={(row) => row.id}
      />,
    );

    expect(screen.getByRole("columnheader", { name: "代碼" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "欄位" }));
    await user.click(screen.getByRole("checkbox", { name: "代碼" }));
    expect(screen.queryByRole("columnheader", { name: "代碼" })).not.toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "名稱" })).toBeInTheDocument();

    await user.click(screen.getByRole("checkbox", { name: "代碼" }));
    expect(screen.getByRole("columnheader", { name: "代碼" })).toBeInTheDocument();
  });

  it("selects and hides all columns from the fixed select-all row", async () => {
    const user = userEvent.setup();
    const twoColumns: GlassTableColumn<Row>[] = [
      { id: "name", header: "名稱", text: (row) => row.name },
      { id: "code", header: "代碼", text: (row) => row.id },
    ];

    render(
      <GlassTable
        title="資料列表"
        columns={twoColumns}
        rows={rows}
        rowKey={(row) => row.id}
      />,
    );

    await user.click(screen.getByRole("button", { name: "欄位" }));
    expect(screen.getByRole("checkbox", { name: "全選" })).toHaveAttribute("aria-checked", "true");

    await user.click(screen.getByRole("checkbox", { name: "代碼" }));
    expect(screen.getByRole("checkbox", { name: "全選" })).toHaveAttribute("aria-checked", "mixed");

    await user.click(screen.getByRole("checkbox", { name: "全選" }));
    expect(screen.getByRole("columnheader", { name: "名稱" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "代碼" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "全選" })).toHaveAttribute("aria-checked", "true");

    await user.click(screen.getByRole("checkbox", { name: "全選" }));
    expect(screen.queryByRole("columnheader", { name: "名稱" })).not.toBeInTheDocument();
    expect(screen.queryByRole("columnheader", { name: "代碼" })).not.toBeInTheDocument();
    expect(screen.getByText("沒有顯示的欄位")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "全選" })).toHaveAttribute("aria-checked", "false");

    await user.click(screen.getByRole("checkbox", { name: "全選" }));
    expect(screen.getByRole("columnheader", { name: "名稱" })).toBeInTheDocument();
    expect(screen.getByText("資料 1")).toBeInTheDocument();
  });

  it("reorders columns after a long press drag", async () => {
    vi.useFakeTimers();
    const twoColumns: GlassTableColumn<Row>[] = [
      { id: "name", header: "名稱", text: (row) => row.name },
      { id: "code", header: "代碼", text: (row) => row.id },
    ];

    render(
      <GlassTable
        title="資料列表"
        columns={twoColumns}
        rows={rows}
        rowKey={(row) => row.id}
      />,
    );

    const rectFor = (left: number): DOMRect =>
      ({
        left,
        right: left + 120,
        top: 0,
        bottom: 40,
        width: 120,
        height: 40,
        x: left,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
      this: HTMLElement,
    ) {
      if (this.dataset.columnId === "name") return rectFor(0);
      if (this.dataset.columnId === "code") return rectFor(120);
      return rectFor(0);
    });

    screen.getByRole("columnheader", { name: "名稱" }).dispatchEvent(
      new PointerEvent("pointerdown", {
        bubbles: true,
        button: 0,
        pointerId: 1,
        clientX: 40,
        clientY: 20,
      }),
    );
    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });
    expect(document.querySelector("[data-table-column-snapshot]")).toBeInTheDocument();
    await act(async () => {
      window.dispatchEvent(
        new PointerEvent("pointermove", {
          bubbles: true,
          pointerId: 1,
          clientX: 180,
          clientY: 20,
        }),
      );
    });
    expect(
      screen.getAllByRole("columnheader").map((header) => header.textContent),
    ).toEqual(["代碼", "名稱"]);
    await act(async () => {
      window.dispatchEvent(
        new PointerEvent("pointerup", {
          bubbles: true,
          pointerId: 1,
          clientX: 180,
          clientY: 20,
        }),
      );
    });

    expect(
      screen.getAllByRole("columnheader").map((header) => header.textContent),
    ).toEqual(["代碼", "名稱"]);
    expect(document.querySelector("[data-table-column-snapshot]")).not.toBeInTheDocument();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("adds multi-column sorting in click order", async () => {
    const user = userEvent.setup();
    type SortRow = Row & { status: string };
    const sortColumns: GlassTableColumn<SortRow>[] = [
      { id: "name", header: "名稱", text: (row) => row.name },
      { id: "status", header: "狀態", text: (row) => row.status },
    ];
    const sortRows: SortRow[] = [
      { id: "1", name: "B", status: "啟用" },
      { id: "2", name: "A", status: "停用" },
      { id: "3", name: "A", status: "啟用" },
    ];

    render(
      <GlassTable
        title="資料列表"
        columns={sortColumns}
        rows={sortRows}
        rowKey={(row) => row.id}
      />,
    );

    await user.click(screen.getByRole("button", { name: "狀態" }));
    await user.click(screen.getByRole("button", { name: "名稱" }));

    expect(screen.getByRole("columnheader", { name: "狀態" })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
    expect(screen.getByRole("columnheader", { name: "名稱" })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
    expect(screen.getByRole("button", { name: "狀態" })).toHaveTextContent("1");
    expect(screen.getByRole("button", { name: "名稱" })).toHaveTextContent("2");
    expect(
      screen.getByRole("button", { name: "名稱" }).querySelector("[data-table-sort-index]"),
    ).toHaveClass("rounded-full");
    expect(
      screen.getByRole("button", { name: "名稱" }).querySelector("[data-table-sort-index]"),
    ).toHaveAttribute("style", expect.stringContaining("--table-sort-index-size"));
    expect(screen.getAllByRole("cell").map((cell) => cell.textContent)).toEqual([
      "A",
      "停用",
      "A",
      "啟用",
      "B",
      "啟用",
    ]);

    await user.click(screen.getByRole("button", { name: "狀態" }));
    expect(screen.getByRole("columnheader", { name: "狀態" })).toHaveAttribute(
      "aria-sort",
      "descending",
    );
    expect(screen.getByRole("button", { name: "狀態" })).toHaveTextContent("1");
    expect(screen.getByRole("columnheader", { name: "名稱" })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );

    await user.click(screen.getByRole("button", { name: "狀態" }));
    expect(screen.getByRole("columnheader", { name: "狀態" })).toHaveAttribute("aria-sort", "none");
    expect(screen.getByRole("columnheader", { name: "名稱" })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
    expect(screen.getByRole("button", { name: "名稱" })).toHaveTextContent(/^名稱$/);
  });

  it("pins specified columns and keeps their header names", () => {
    type PinRow = Row & { status: string; path: string };
    const pinColumns: GlassTableColumn<PinRow>[] = [
      { id: "status", header: "狀態", text: (row) => row.status },
      { id: "name", header: "名稱", text: (row) => row.name, pinned: true },
      { id: "path", header: "路徑", text: (row) => row.path, pinned: "end" },
    ];
    const pinRows: PinRow[] = [
      { id: "1", name: "資料 1", status: "啟用", path: "/ops/1" },
    ];

    render(
      <GlassTable
        title="資料列表"
        columns={pinColumns}
        rows={pinRows}
        rowKey={(row) => row.id}
      />,
    );

    expect(
      screen.getAllByRole("columnheader").map((header) => header.getAttribute("data-column-id")),
    ).toEqual(["status", "name", "path"]);
    const nameHeader = screen.getByRole("columnheader", { name: "名稱" });
    const nameCell = screen.getByText("資料 1").closest("td");
    expect(nameHeader).toHaveStyle({ position: "sticky" });
    expect(nameHeader.style.background).toBe("rgba(0, 0, 0, 0)");
    expect(nameCell?.style.background).toBe("rgba(0, 0, 0, 0)");
    expect(nameHeader.querySelector("[data-table-pin-frost]")).not.toBeNull();
    expect(nameCell?.querySelector("[data-table-pin-frost]")).not.toBeNull();
    expect(screen.getByRole("columnheader", { name: "路徑" })).toHaveTextContent("路徑");
    expect(screen.getByText("/ops/1")).toBeInTheDocument();
  });

  it("cycles pin side in place with the header checkbox", async () => {
    const user = userEvent.setup();
    const pinColumns: GlassTableColumn<Row>[] = [
      ...columns,
      { id: "code", header: "代碼", text: (row) => row.id },
      { id: "end", header: "尾欄", text: (row) => row.id },
    ];
    render(
      <GlassTable title="資料列表" columns={pinColumns} rows={rows} rowKey={(row) => row.id} />,
    );
    const order = () =>
      screen.getAllByRole("columnheader").map((header) => header.getAttribute("data-column-id"));
    const toggle = () => screen.getByRole("button", { name: /^固定代碼/ });
    const header = () => screen.getByRole("columnheader", { name: "代碼" });

    expect(toggle()).toHaveAttribute("data-table-pin-toggle", "none");
    await user.click(toggle());
    expect(toggle()).toHaveAttribute("data-table-pin-toggle", "start");
    expect(header().style.left).toBe("0px");
    expect(header()).toHaveAttribute("aria-sort", "none");
    expect(order()).toEqual(["name", "code", "end"]);

    await user.click(toggle());
    expect(toggle()).toHaveAttribute("data-table-pin-toggle", "end");
    expect(header().style.right).toBe("0px");
    expect(header().style.left).toBe("");
    expect(order()).toEqual(["name", "code", "end"]);

    await user.click(toggle());
    expect(toggle()).toHaveAttribute("data-table-pin-toggle", "none");
    expect(header().style.position).toBe("");
  });

  it("shows an optional column selector and only renders selected columns", async () => {
    const user = userEvent.setup();
    const selectorColumns: GlassTableColumn<Row>[] = [
      ...columns,
      { id: "code", header: "代碼", text: (row) => `C${row.id}` },
    ];
    const { rerender } = render(
      <GlassTable title="資料列表" columns={selectorColumns} rows={rows} rowKey={(row) => row.id} />,
    );
    expect(screen.queryByRole("group", { name: "欄位選擇" })).not.toBeInTheDocument();

    rerender(
      <GlassTable
        title="資料列表"
        columns={selectorColumns}
        rows={rows}
        rowKey={(row) => row.id}
        showColumnSelector
      />,
    );
    const selector = within(screen.getByRole("group", { name: "欄位選擇" }));
    expect(selector.getAllByRole("button").map((button) => button.textContent)).toEqual([
      "名稱",
      "代碼",
    ]);
    const code = selector.getByRole("button", { name: "代碼" });
    expect(code).toHaveAttribute("aria-pressed", "true");

    await user.click(code);
    expect(code).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByRole("columnheader", { name: "代碼" })).not.toBeInTheDocument();

    await user.click(code);
    expect(code).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("columnheader", { name: "代碼" })).toBeInTheDocument();
  });

  it("resets, selects all, and clears columns from the column selector", async () => {
    const user = userEvent.setup();
    const selectorColumns: GlassTableColumn<Row>[] = [
      ...columns,
      { id: "code", header: "代碼", text: (row) => `C${row.id}`, defaultHidden: true },
    ];
    render(
      <GlassTable
        title="資料列表"
        columns={selectorColumns}
        rows={rows}
        rowKey={(row) => row.id}
        showColumnSelector
      />,
    );
    const selector = within(screen.getByRole("group", { name: "欄位選擇" }));
    const actions = within(screen.getByRole("group", { name: "欄位選擇操作" }));
    const name = selector.getByRole("button", { name: "名稱" });
    const code = selector.getByRole("button", { name: "代碼" });
    expect(code).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByRole("columnheader", { name: "代碼" })).not.toBeInTheDocument();

    await user.click(actions.getByRole("button", { name: "全選" }));
    expect(code).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByRole("columnheader")).toHaveLength(2);

    await user.click(actions.getByRole("button", { name: "恢復" }));
    expect(name).toHaveAttribute("aria-pressed", "true");
    expect(code).toHaveAttribute("aria-pressed", "false");

    await user.click(actions.getByRole("button", { name: "取消" }));
    expect(name).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("沒有顯示的欄位")).toBeInTheDocument();

    await user.click(actions.getByRole("button", { name: "恢復" }));
    expect(name).toHaveAttribute("aria-pressed", "true");
    expect(code).toHaveAttribute("aria-pressed", "false");
  });

  it("reorders columns by dragging buttons in the column selector", async () => {
    const selectorColumns: GlassTableColumn<Row>[] = [
      { id: "pin", header: "固定", text: (row) => row.id, pinned: true },
      ...columns,
      { id: "code", header: "代碼", text: (row) => row.id },
    ];
    render(
      <GlassTable
        title="資料列表"
        columns={selectorColumns}
        rows={rows}
        rowKey={(row) => row.id}
        showColumnSelector
      />,
    );
    const list = screen.getByRole("group", { name: "欄位選擇" });
    const selector = within(list);
    const order = () => selector.getAllByRole("button").map((button) => button.textContent);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
      this: HTMLElement,
    ) {
      const index = this.dataset.selectorColumnId
        ? [...list.children].indexOf(this)
        : 0;
      const left = index * 100;
      const width = this === list ? 300 : 100;
      return {
        left,
        right: left + width,
        top: 0,
        bottom: 32,
        width,
        height: 32,
        x: left,
        y: 0,
        toJSON: () => ({}),
      } as DOMRect;
    });
    const pointer = (type: string, clientX: number) =>
      new PointerEvent(type, { bubbles: true, button: 0, pointerId: 1, clientX, clientY: 16 });

    const name = selector.getByRole("button", { name: "名稱" });
    act(() => {
      name.dispatchEvent(pointer("pointerdown", 150));
    });
    act(() => {
      window.dispatchEvent(pointer("pointermove", 170));
    });
    expect(document.querySelector("[data-table-selector-ghost]")).toBeInTheDocument();
    expect(order()).toEqual(["固定", "名稱", "代碼"]);

    act(() => {
      window.dispatchEvent(pointer("pointermove", 250));
    });
    expect(order()).toEqual(["固定", "代碼", "名稱"]);
    act(() => {
      window.dispatchEvent(pointer("pointerup", 250));
      name.click();
    });

    expect(
      screen.getAllByRole("columnheader").map((header) => header.getAttribute("data-column-id")),
    ).toEqual(["pin", "code", "name"]);
    expect(name).toHaveAttribute("aria-pressed", "true");
    expect(document.querySelector("[data-table-selector-ghost]")).not.toBeInTheDocument();
    vi.restoreAllMocks();
  });

  it("keeps wheel events inside the table from moving the page", () => {
    const { container } = render(
      <GlassTable
        title="資料列表"
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
      />,
    );

    const viewport = container.querySelector(".scroll-area-viewport");
    expect(viewport).not.toBeNull();
    const event = new WheelEvent("wheel", {
      deltaY: 80,
      bubbles: true,
      cancelable: true,
    });
    viewport?.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });
});
