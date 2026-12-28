import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { TimePreview } from "@/features/design-spec/TimePreview";
import {
  convertDateEra,
  convertRangeEra,
  defaultDateRange,
  defaultSingleDate,
} from "@/components/ui/shareLogic/taipei-time";

describe("TimePreview", () => {
  it("renders the six time fields", () => {
    render(<TimePreview />);
    expect(screen.getByLabelText("單日期")).toBeInTheDocument();
    expect(screen.getByLabelText("區間日期")).toBeInTheDocument();
    expect(screen.getByLabelText("單時間")).toBeInTheDocument();
    expect(screen.getByLabelText("區間時間")).toBeInTheDocument();
    expect(screen.getByLabelText("單日期時間")).toBeInTheDocument();
    expect(screen.getByLabelText("區間日期時間")).toBeInTheDocument();
  });

  it("converts date fields when switching to ROC", async () => {
    const user = userEvent.setup();
    const date = defaultSingleDate();
    const range = convertRangeEra(defaultDateRange(), (item) =>
      convertDateEra(item, "gregorian", "roc"),
    );
    render(<TimePreview />);
    await user.click(screen.getByRole("button", { name: "民國" }));
    expect(screen.getByLabelText("單日期")).toHaveValue(convertDateEra(date, "gregorian", "roc"));
    expect(screen.getByLabelText("區間日期")).toHaveValue(`${range.start} ~ ${range.end}`);
  });
});
