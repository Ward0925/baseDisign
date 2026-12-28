import { Moon, Sun } from "lucide-react";
import { GlassToggleGroup, GlassToggleItem } from "@/components/ui";
import { useTheme } from "./ThemeProvider";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <GlassToggleGroup
      value={theme}
      onValueChange={(value) => {
        if (value === "light" || value === "dark") {
          setTheme(value);
        }
      }}
      aria-label="外觀主題"
    >
      <GlassToggleItem value="light" aria-label="淺色" title="淺色">
        <Sun className="size-4" />
        淺色
      </GlassToggleItem>
      <GlassToggleItem value="dark" aria-label="深色" title="深色">
        <Moon className="size-4" />
        深色
      </GlassToggleItem>
    </GlassToggleGroup>
  );
}
