import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

function themeDefaultsPlugin(): Plugin {
  const file = path.resolve(rootDir, "theme-defaults.json");
  const cssFromFile = () => {
    const defaults = JSON.parse(readFileSync(file, "utf8")) as {
      light: Record<string, string>;
      dark: Record<string, string>;
    };
    const block = (selector: string, tokens: Record<string, string>) => {
      const lines = Object.entries(tokens).map(([key, value]) => `  ${key}: ${value};`);
      return `${selector} {\n${lines.join("\n")}\n}`;
    };
    return `${block(":root", defaults.light)}\n${block(".dark", defaults.dark)}`;
  };

  return {
    name: "theme-defaults",
    transformIndexHtml() {
      return [
        {
          tag: "style",
          attrs: { id: "theme-defaults" },
          children: cssFromFile(),
          injectTo: "head",
        },
      ];
    },
    configureServer(server) {
      server.watcher.add(file);
      server.watcher.on("change", (changed) => {
        if (path.resolve(changed) === file) server.ws.send({ type: "full-reload" });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), themeDefaultsPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(rootDir, "./src"),
    },
  },
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:3000",
      "/health": "http://localhost:3000",
    },
  },
});
