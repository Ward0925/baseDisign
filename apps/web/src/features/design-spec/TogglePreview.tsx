import { useState } from "react";
import { GlassToggleGroup, GlassToggleItem } from "@/components/ui";
import { SpecPreviewCard, SpecPreviewLayout } from "./shareLogic/SpecPreviewCard";

export function TogglePreview() {
  const [value, setValue] = useState("list");
  const [range, setRange] = useState("day");
  const [status, setStatus] = useState("all");

  return (
    <SpecPreviewLayout>
      <SpecPreviewCard title="檢視方式">
        <GlassToggleGroup value={value} onValueChange={setValue} aria-label="檢視方式">
          <GlassToggleItem value="list">列表</GlassToggleItem>
          <GlassToggleItem value="grid">卡片</GlassToggleItem>
        </GlassToggleGroup>
      </SpecPreviewCard>
      <SpecPreviewCard title="時間範圍">
        <GlassToggleGroup value={range} onValueChange={setRange} aria-label="時間範圍">
          <GlassToggleItem value="day">日</GlassToggleItem>
          <GlassToggleItem value="week">週</GlassToggleItem>
          <GlassToggleItem value="month">月</GlassToggleItem>
        </GlassToggleGroup>
      </SpecPreviewCard>
      <SpecPreviewCard title="資料狀態">
        <GlassToggleGroup value={status} onValueChange={setStatus} aria-label="資料狀態">
          <GlassToggleItem value="all">全部</GlassToggleItem>
          <GlassToggleItem value="active">啟用</GlassToggleItem>
          <GlassToggleItem value="draft">草稿</GlassToggleItem>
        </GlassToggleGroup>
      </SpecPreviewCard>
    </SpecPreviewLayout>
  );
}
