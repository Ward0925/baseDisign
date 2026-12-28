import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { TimeField } from "./TimeField";

describe("TimeField", () => {
  it("renders the provided single time", () => {
    render(<TimeField label="單時間" value="12:30:00" />);
    expect(screen.getByLabelText("單時間")).toHaveValue("12:30:00");
  });

  it("renders a time range joined by ~", () => {
    render(
      <TimeField
        label="區間時間"
        mode="range"
        value={{ start: "00:00:00", end: "23:59:59" }}
      />,
    );
    expect(screen.getByLabelText("區間時間")).toHaveValue("00:00:00 ~ 23:59:59");
  });

  it("opens the time picker when the field is clicked", async () => {
    const user = userEvent.setup();
    render(<TimeField label="單時間" value="12:30:00" />);
    await user.click(screen.getByLabelText("單時間"));
    expect(screen.getByRole("button", { name: "確定" })).toBeInTheDocument();
  });
});
