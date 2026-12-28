import { useState } from "react";
import { GlassButton, GlassSurface, GlassToggleGroup, GlassToggleItem, TextField } from "@/components/ui";
import { SpecPreviewCard, SpecPreviewLayout } from "./shareLogic/SpecPreviewCard";

const SURFACES = [
  { key: "--glass-opacity-shell", label: "殼層" },
  { key: "--glass-opacity-card", label: "卡片" },
  { key: "--glass-opacity-drawer", label: "抽屜" },
  { key: "--glass-opacity-dialog", label: "彈窗" },
  { key: "--glass-opacity-flyout", label: "氣泡列表" },
];

export function GlassPreview() {
  const [view, setView] = useState("list");

  return (
    <SpecPreviewLayout columns={1}>
      <SpecPreviewCard title="標準玻璃">
        <div className="grid gap-4 md:grid-cols-2">
          <GlassSurface tint={0.4} radius={24} panel opacityVar="--glass-opacity-card" contentClassName="px-[var(--space-card-px)] py-[var(--space-card-py)]">
            <p className="text-base leading-6 font-semibold">標準玻璃</p>
            <p className="mt-2 text-base leading-6 text-muted-foreground">
              tint 0.4、blur 32。圓角隨區塊尺寸縮放。背景圖要看得到。深色主題的區塊玻璃較濃。
            </p>
          </GlassSurface>
          <GlassSurface tint={0.4} radius={24} panel opacityVar="--glass-opacity-card" blur={32} contentClassName="px-[var(--space-card-px)] py-[var(--space-card-py)]">
            <p className="text-base leading-6 font-semibold">聚焦仍透明</p>
            <p className="mt-2 text-base leading-6 text-muted-foreground">
              色玻璃保持可透視，不要改成實心白面板。
            </p>
          </GlassSurface>
        </div>
      </SpecPreviewCard>
      <SpecPreviewCard title="區塊玻璃">
        <div className="grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-4">
          {SURFACES.map((surface) => (
            <GlassSurface
              key={surface.key}
              tint={0.4}
              radius={24}
              panel
              opacityVar={surface.key}
              className="min-h-24"
              contentClassName="grid min-h-24 place-items-center p-4"
            >
              <p className="text-base leading-6">{surface.label}</p>
            </GlassSurface>
          ))}
        </div>
      </SpecPreviewCard>
      <SpecPreviewCard title="元件玻璃">
        <div className="flex flex-wrap items-center gap-4">
          <GlassButton variant="capsule">按鈕玻璃</GlassButton>
          <GlassButton variant="capsule" tone="create">
            按鈕色玻璃
          </GlassButton>
          <GlassButton variant="capsule" tone="create" selected>
            選中按鈕
          </GlassButton>
          <GlassToggleGroup value={view} onValueChange={setView} aria-label="檢視方式">
            <GlassToggleItem value="list">列表</GlassToggleItem>
            <GlassToggleItem value="grid">卡片</GlassToggleItem>
          </GlassToggleGroup>
        </div>
        <TextField label="輸入" name="glass-preview-input" placeholder="例如：第一筆資料" />
      </SpecPreviewCard>
    </SpecPreviewLayout>
  );
}
