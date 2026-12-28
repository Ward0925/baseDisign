import { BrowserRouter } from "react-router-dom";
import { NavProvider } from "@/features/nav/NavProvider";
import { BackgroundProvider } from "@/features/theme/BackgroundProvider";
import { ThemeProvider } from "@/features/theme/ThemeProvider";
import { TokenProvider } from "@/features/theme/TokenProvider";
import { AppRouter } from "./router";

export function AppProviders() {
  return (
    <ThemeProvider>
      <TokenProvider>
        <BackgroundProvider>
          <NavProvider>
            <BrowserRouter>
              <AppRouter />
            </BrowserRouter>
          </NavProvider>
        </BackgroundProvider>
      </TokenProvider>
    </ThemeProvider>
  );
}
