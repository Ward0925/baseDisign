import { GlassSurface } from "@/components/ui";

export function PanelSample({ panel, label }: { panel: "drawer" | "dialog"; label: string }) {
  const padding = `var(--${panel}-padding)`;
  return (
    <GlassSurface
      tint={0.4}
      radius={24}
      panel
      opacityVar={`--glass-opacity-${panel}`}
      className="max-w-sm"
    >
      <div
        className="grid gap-2 pr-2"
        style={{ paddingTop: padding, paddingBottom: padding, paddingLeft: padding }}
      >
        <p className="text-base leading-6 font-semibold">{label}</p>
        <p className="text-base leading-6 text-muted-foreground">
          上、下、左使用區塊內距，右側維持 8。
        </p>
      </div>
    </GlassSurface>
  );
}
