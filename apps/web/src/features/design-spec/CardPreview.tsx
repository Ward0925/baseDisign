import {
  GlassCard,
  GlassCardContent,
  GlassCardDescription,
  GlassCardFooter,
  GlassCardHeader,
  GlassCardTitle,
  GlassButton,
  StatCard,
  StatCardGrid,
} from "@/components/ui";
import { useTokens } from "@/features/theme/TokenProvider";
import { SpecPreviewCard, SpecPreviewLayout } from "./shareLogic/SpecPreviewCard";

export function CardPreview() {
  useTokens();

  return (
    <SpecPreviewLayout columns={1}>
      <GlassCard>
        <GlassCardHeader>
          <GlassCardTitle>卡片標題</GlassCardTitle>
          <GlassCardDescription>卡片用來承載一段完整內容，保持色玻璃。圓角隨區塊尺寸縮放。</GlassCardDescription>
        </GlassCardHeader>
        <GlassCardContent>內容區左右滿版排列，不自備捲軸。</GlassCardContent>
        <GlassCardFooter>
          <GlassButton variant="capsule">確認</GlassButton>
        </GlassCardFooter>
      </GlassCard>
      <SpecPreviewCard title="統計小卡">
        <StatCardGrid>
          <StatCard label="系統狀態" value="正常" hint="API 已連線" />
          <StatCard label="Rust 核心" value="0.1.0" hint="核心已回報" />
          <StatCard label="資料筆數" value="12" hint="記憶體骨架資料" />
          <StatCard label="待處理" value="4" />
          <StatCard label="執行中" value="8" hint="正在處理" />
          <StatCard label="已完成" value="24" />
        </StatCardGrid>
      </SpecPreviewCard>
    </SpecPreviewLayout>
  );
}
