import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SpecDoc } from "@/features/design-spec/SpecDoc";
import type { DesignSpec } from "@/features/design-spec/shareLogic/types";
import { ThemeProvider } from "@/features/theme/ThemeProvider";
import { TokenProvider } from "@/features/theme/TokenProvider";

const spec: DesignSpec = {
  id: "design-time",
  path: "/design-spec/time",
  title: "時間",
  eyebrow: "Design",
  description: "日期與時間。",
  usage: ["一律以台北時間為準。"],
  imports: ['import { DateField } from "@/components/ui";'],
  example: "<DateField label=\"日期\" />",
  usageParams: [
    {
      name: "era",
      type: '"gregorian" | "roc"',
      defaultValue: '"gregorian"',
      description: "西元或民國。",
    },
    {
      name: "mode",
      type: '"single" | "range"',
      defaultValue: '"single"',
      description: "單值或區間。",
    },
  ],
  designParams: [
    {
      name: "--time-cell-size",
      type: "number",
      defaultValue: "40",
      description: "日期格子尺寸。",
    },
  ],
  preview: <p>預覽內容</p>,
};

describe("SpecDoc", () => {
  it("renders usage and design parameter tables", () => {
    render(
      <ThemeProvider>
        <TokenProvider>
          <SpecDoc spec={spec} />
        </TokenProvider>
      </ThemeProvider>,
    );

    expect(screen.queryByRole("heading", { name: "參數一覽" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "詳細說明" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "使用參數" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "設計參數" })).toBeInTheDocument();
    expect(screen.getAllByRole("table")).toHaveLength(2);
    expect(screen.getByText("era")).toBeInTheDocument();
    expect(screen.getByText("mode")).toBeInTheDocument();
    expect(screen.getByText("西元或民國。")).toBeInTheDocument();
    expect(screen.getByText("--time-cell-size")).toBeInTheDocument();
  });

  it("shows empty usage params for specs without reference props", () => {
    render(
      <ThemeProvider>
        <TokenProvider>
          <SpecDoc spec={{ ...spec, usageParams: [], designParams: spec.designParams }} />
        </TokenProvider>
      </ThemeProvider>,
    );

    expect(screen.getByText("此規範沒有引用參數。")).toBeInTheDocument();
    expect(screen.getByRole("table").textContent).toContain("--time-cell-size");
  });
});
