import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TextField } from "./TextField";

describe("TextField", () => {
  it("renders the label and input", () => {
    render(<TextField label="名稱" defaultValue="測試" />);
    expect(screen.getByLabelText("名稱")).toHaveValue("測試");
  });
});
