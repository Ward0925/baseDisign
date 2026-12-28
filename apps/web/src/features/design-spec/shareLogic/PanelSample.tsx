import { GlassSurface } from "@/components/ui";

export function PanelSample({ panel, label }: { panel: "drawer" | "dialog"; label: string }) {
  return (
    <GlassSurface
      tint={0.4}
      radius={24}
      panel
      opacityVar={`--glass-opacity-${panel}`}
      className="max-w-sm"
    >
      <div
        className="grid gap-2"
        style={{
          paddingTop: `var(--${panel}-padding-top)`,
          paddingRight: `var(--${panel}-padding-right)`,
          paddingBottom: `var(--${panel}-padding-bottom)`,
          paddingLeft: `var(--${panel}-padding-left)`,
        }}
      >
        <p className="text-base leading-6 font-semibold">{label}</p>
        <p className="text-base leading-6 text-muted-foreground">
          上、右、下、左內距可分開調整。右側預設 8，讓捲軸貼近邊緣。
        </p>
      </div>
    </GlassSurface>
  );
}
