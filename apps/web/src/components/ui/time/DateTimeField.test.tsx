import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { DateTimeField } from "./DateTimeField";

describe("DateTimeField", () => {
  it("renders the provided single datetime", () => {
    render(<DateTimeField label="單日期時間" value="2026-12-27 12:30:00" />);
    expect(screen.getByLabelText("單日期時間")).toHaveValue("2026-12-27 12:30:00");
  });

  it("renders a datetime range joined by ~", () => {
    render(
      <DateTimeField
        label="區間日期時間"
        mode="range"
        value={{ start: "2026-12-01 00:00:00", end: "2026-12-31 23:59:59" }}
      />,
    );
    expect(screen.getByLabelText("區間日期時間")).toHaveValue(
      "2026-12-01 00:00:00 ~ 2026-12-31 23:59:59",
    );
  });

  it("opens the datetime picker when the field is clicked", async () => {
    const user = userEvent.setup();
    render(<DateTimeField label="單日期時間" value="2026-12-27 12:30:00" />);
    await user.click(screen.getByLabelText("單日期時間"));
    expect(screen.getByRole("button", { name: "今天" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "確定" })).toBeInTheDocument();
  });
});
