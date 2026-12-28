import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { NavProvider } from "@/features/nav/NavProvider";
import { BackgroundProvider } from "@/features/theme/BackgroundProvider";
import { ThemeProvider } from "@/features/theme/ThemeProvider";
import { TokenProvider } from "@/features/theme/TokenProvider";
import { AppShell } from "./AppShell";

function StatefulPage() {
  const [value, setValue] = useState("keep");

  return (
    <label>
      狀態
      <input value={value} onChange={(event) => setValue(event.target.value)} />
    </label>
  );
}

function renderShell() {
  return render(
    <ThemeProvider>
      <TokenProvider>
        <BackgroundProvider>
          <NavProvider>
            <MemoryRouter>
              <Routes>
                <Route element={<AppShell />}>
                  <Route index element={<StatefulPage />} />
                </Route>
              </Routes>
            </MemoryRouter>
          </NavProvider>
        </BackgroundProvider>
      </TokenProvider>
    </ThemeProvider>,
  );
}

describe("AppShell", () => {
  beforeEach(() => {
    localStorage.setItem("basedesign-nav", "expanded");
  });

  it("keeps page state when cycling nav modes", async () => {
    const user = userEvent.setup();
    renderShell();

    const input = screen.getByLabelText("狀態");
    await user.clear(input);
    await user.type(input, "still-here");

    await user.click(screen.getAllByRole("button", { name: /目前為左側導航/ })[0]);
    expect(screen.getByLabelText("狀態")).toHaveValue("still-here");

    await user.click(screen.getByRole("button", { name: /目前為收窄導航/ }));
    expect(screen.getByLabelText("狀態")).toHaveValue("still-here");

    await user.click(screen.getByRole("button", { name: /目前為頂部導航/ }));
    expect(screen.getByLabelText("狀態")).toHaveValue("still-here");
  });
});
