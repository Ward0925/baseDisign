import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { applyThemeDefaults } from "./features/theme/shareLogic/theme-defaults";
import "./index.css";

applyThemeDefaults();

const root = document.getElementById("root");

if (!root) {
  throw new Error("找不到 #root");
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
