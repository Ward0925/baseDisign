import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { clearAppliedTokens, getStoredTokens, TABLE_SPACE_FIELDS } from "../shareLogic/tokens";
import { ThemeProvider } from "../ThemeProvider";
import { TokenProvider } from "../TokenProvider";
import { ThemeEditor } from "./ThemeEditor";

describe("ThemeEditor", () => {
  beforeEach(() => {
    localStorage.clear();
    clearAppliedTokens();
  });

  it("opens the drawer and restores a single parameter", () => {
    render(
      <ThemeProvider>
        <TokenProvider>
          <ThemeEditor
            title="表格調適"
            spaceFields={TABLE_SPACE_FIELDS.filter((field) =>
              ["--table-row-height", "--table-cell-px"].includes(field.key),
            )}
          />
        </TokenProvider>
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "調適" }));
    expect(screen.getByRole("dialog", { name: "表格調適" })).toBeInTheDocument();

    const rowHeight = screen.getByLabelText("列高");
    fireEvent.change(rowHeight, { target: { value: "48" } });
    fireEvent.change(screen.getByLabelText("儲存格左右內距"), { target: { value: "12" } });
    expect(getStoredTokens().light["--table-row-height"]).toBe("48px");
    expect(screen.getByLabelText("元件參數").textContent).toContain("--table-row-height: 48px;");

    fireEvent.click(screen.getByRole("button", { name: "還原列高" }));
    expect(getStoredTokens().light["--table-row-height"]).toBeUndefined();
    expect(getStoredTokens().dark["--table-row-height"]).toBeUndefined();
    expect(getStoredTokens().light["--table-cell-px"]).toBe("12px");
    expect(rowHeight).toHaveValue(40);
  });
});
