import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TablePreview } from "@/features/design-spec/TablePreview";

describe("TablePreview", () => {
  it("renders the table prototype with header and footer", () => {
    render(<TablePreview />);
    expect(screen.getByRole("heading", { name: "資料列表" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "新增" })).toBeInTheDocument();
    expect(screen.getByLabelText("查詢")).toBeInTheDocument();
    expect(screen.getByText("共 300 筆")).toBeInTheDocument();
    expect(screen.getByLabelText("顯示筆數")).toBeInTheDocument();
    const wrapToggle = within(screen.getByLabelText("文字換行"));
    expect(wrapToggle.getByRole("button", { name: "換行" })).toHaveAttribute("aria-pressed", "false");
    expect(wrapToggle.getByRole("button", { name: "不換行" })).toHaveAttribute("aria-pressed", "true");
    for (const label of ["Y 軸", "欄位選擇區塊"]) {
      const toggle = within(screen.getByLabelText(label));
      expect(toggle.getByRole("button", { name: "顯示" })).toBeInTheDocument();
      expect(toggle.getByRole("button", { name: "不顯示" })).toBeInTheDocument();
    }
    expect(
      within(screen.getByRole("group", { name: "欄位選擇" })).getAllByRole("button"),
    ).toHaveLength(20);
    expect(screen.getByRole("button", { name: "下一頁" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "上一頁" })).toBeInTheDocument();
    expect(screen.getAllByRole("columnheader")).toHaveLength(19);
    expect(screen.getByRole("columnheader", { name: "操作" })).toBeInTheDocument();
    expect(screen.queryByRole("columnheader", { name: "信箱" })).not.toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "異動數量" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "損益" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "備註" })).toBeInTheDocument();
    expect(screen.getByText("資料 001")).toBeInTheDocument();
    expect(screen.queryByText("資料 011")).not.toBeInTheDocument();
    expect(screen.getByText("24")).toBeInTheDocument();
    expect(screen.getByText("-16")).toBeInTheDocument();
    expect(screen.getByText("192.5")).toBeInTheDocument();
    expect(screen.getByText("-96.25")).toBeInTheDocument();
    expect(screen.queryByText("+8")).not.toBeInTheDocument();
    expect(screen.queryByText("+24")).not.toBeInTheDocument();
    expect(screen.queryByText("+192.5")).not.toBeInTheDocument();
  });
});
