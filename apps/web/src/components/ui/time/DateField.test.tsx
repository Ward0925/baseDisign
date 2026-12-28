import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { DateField } from "./DateField";

describe("DateField", () => {
  it("renders the provided single date", () => {
    render(<DateField label="單日期" value="2026-12-27" />);
    expect(screen.getByLabelText("單日期")).toHaveValue("2026-12-27");
  });

  it("renders a range joined by ~", () => {
    render(
      <DateField
        label="區間日期"
        mode="range"
        value={{ start: "2026-12-01", end: "2026-12-31" }}
      />,
    );
    expect(screen.getByLabelText("區間日期")).toHaveValue("2026-12-01 ~ 2026-12-31");
  });

  it("opens the picker when the field is clicked", async () => {
    const user = userEvent.setup();
    render(<DateField label="單日期" value="2026-12-27" />);
    await user.click(screen.getByLabelText("單日期"));
    expect(screen.getByRole("button", { name: "今天" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "選擇年份" })).toBeInTheDocument();
  });

  it("commits a typed date", async () => {
    const user = userEvent.setup();
    render(<DateField label="單日期" defaultValue="2026-12-27" />);
    const input = screen.getByLabelText("單日期");
    await user.clear(input);
    await user.type(input, "2026-01-15");
    await user.tab();
    expect(input).toHaveValue("2026-01-15");
  });

  it("reverts an invalid typed date", async () => {
    const user = userEvent.setup();
    render(<DateField label="單日期" defaultValue="2026-12-27" />);
    const input = screen.getByLabelText("單日期");
    await user.clear(input);
    await user.type(input, "not-a-date");
    await user.tab();
    expect(input).toHaveValue("2026-12-27");
  });
});
