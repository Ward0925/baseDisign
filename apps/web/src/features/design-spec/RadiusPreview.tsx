import { Plus } from "lucide-react";
import {
  GlassButton,
  GlassCard,
  GlassCardDescription,
  GlassCardHeader,
  GlassCardTitle,
  GlassSurface,
  TextField,
} from "@/components/ui";
import { readEditorValue } from "@/features/theme/shareLogic/tokens";
import { useTokens } from "@/features/theme/TokenProvider";
import { SpecPreviewCard, SpecPreviewLayout } from "./shareLogic/SpecPreviewCard";

export function RadiusPreview() {
  useTokens();
  const panel = readEditorValue("--radius-panel");
  const input = readEditorValue("--radius-input");
  const max = readEditorValue("--radius-max");

  return (
    <SpecPreviewLayout columns={1}>
      <SpecPreviewCard
        title="區塊圓角"
        description={`區塊圓角 ${panel}、輸入圓角 ${input}、圓角上限 ${max}。實際圓角隨短邊與面積縮放。`}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <GlassSurface
            tint={0.4}
            radius={24}
            panel
            className="min-h-32"
            contentClassName="grid min-h-32 place-items-center px-[var(--space-card-px)] py-[var(--space-card-py)]"
          >
            <p className="text-base leading-6">較小區塊</p>
          </GlassSurface>
          <GlassSurface
            tint={0.4}
            radius={24}
            panel
            className="min-h-48"
            contentClassName="grid min-h-48 place-items-center px-[var(--space-card-px)] py-[var(--space-card-py)]"
          >
            <p className="text-base leading-6">較大區塊</p>
          </GlassSurface>
        </div>
      </SpecPreviewCard>
      <GlassCard>
        <GlassCardHeader>
          <GlassCardTitle>卡片圓角</GlassCardTitle>
          <GlassCardDescription>卡片使用區塊圓角，並隨尺寸縮放。</GlassCardDescription>
        </GlassCardHeader>
        <TextField label="輸入圓角" placeholder="預設高度下使用輸入圓角" />
      </GlassCard>
      <SpecPreviewCard title="膠囊與圖示">
        <div className="flex flex-wrap gap-4">
          <GlassButton variant="capsule">膠囊按鈕</GlassButton>
          <GlassButton variant="icon" aria-label="圖示按鈕">
            <Plus className="size-4" />
          </GlassButton>
        </div>
      </SpecPreviewCard>
    </SpecPreviewLayout>
  );
}
