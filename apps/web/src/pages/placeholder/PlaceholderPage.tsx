import { useLocation } from "react-router-dom";
import { PageHeader } from "@/pages/shareLogic/PageHeader";
import { GlassCard, GlassCardDescription, GlassCardHeader, GlassCardTitle } from "@/components/ui";
import { findNavPage, findNavTrail } from "@/features/nav/shareLogic/menu";

export function PlaceholderPage() {
  const { pathname } = useLocation();
  const page = findNavPage(pathname);
  const trail = findNavTrail(pathname)
    .map((node) => node.label)
    .join(" / ");

  return (
    <>
      <PageHeader
        eyebrow="Preview"
        title={page?.label ?? "未命名頁面"}
        description="這是導航假資料頁，用來調整分類、子分類與頁面結構。之後可換成真實作業畫面。"
      />

      <div className="grid gap-6">
        <GlassCard>
          <GlassCardHeader>
            <GlassCardTitle>目前位置</GlassCardTitle>
            <GlassCardDescription>{trail || pathname}</GlassCardDescription>
          </GlassCardHeader>
        </GlassCard>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {["區塊 A", "區塊 B", "區塊 C", "區塊 D"].map((label) => (
            <GlassCard key={label}>
              <GlassCardHeader>
                <GlassCardTitle>{label}</GlassCardTitle>
                <GlassCardDescription>
                  這列在內容區塊內左右滿版排列。
                </GlassCardDescription>
              </GlassCardHeader>
            </GlassCard>
          ))}
        </div>

        <div className="grid gap-4">
          {Array.from({ length: 8 }, (_, index) => (
            <GlassCard key={index}>
              <GlassCardHeader>
                <GlassCardTitle>調整列 {index + 1}</GlassCardTitle>
                <GlassCardDescription>
                  這些列讓內容高於畫面，可用來確認上下捲動。
                </GlassCardDescription>
              </GlassCardHeader>
            </GlassCard>
          ))}
        </div>
      </div>
    </>
  );
}
