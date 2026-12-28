import { GlassButton, GlassTooltip, StatusBanner, type StatusBannerTone } from "@/components/ui";
import { FEEDBACK_TOKENS, PROCESS_TOKENS } from "./shareLogic/semantic-tokens";
import { SpecPreviewCard, SpecPreviewLayout } from "./shareLogic/SpecPreviewCard";

const STATUS_COPY: Record<StatusBannerTone, string> = {
  info: "這段提示可以換成這次操作要告訴使用者的內容。",
  warning: "這項變更還沒送出，離開前請再確認一次。",
  error: "資料沒有通過檢查，請修正標示的欄位後再送出。",
  success: "變更已經儲存，列表會顯示最新內容。",
  failure: "這次操作沒有完成，原本的資料仍保持不變。",
  running: "正在處理，完成前請留在這個畫面。",
  pending: "這筆資料已建立，還沒開始處理。",
  active: "這項設定目前有效，會套用到之後的作業。",
  disabled: "這項設定目前無效，不會影響現有作業。",
  draft: "內容還是草稿，發布後才會出現在正式列表。",
  cancelled: "這次操作已經取消，不會再繼續執行。",
};

export function TooltipPreview() {
  return (
    <SpecPreviewLayout>
      <SpecPreviewCard title="聚焦提示" description="滑過或聚焦後顯示說明，使用 GlassTooltip。">
        <div className="flex flex-wrap items-center gap-4">
          <GlassTooltip content="儲存 (Ctrl+Enter)">
            <GlassButton tone="update">儲存</GlassButton>
          </GlassTooltip>
          <GlassTooltip content="這段說明會在聚焦後出現。">
            <GlassButton variant="icon" aria-label="說明">
              ?
            </GlassButton>
          </GlassTooltip>
        </div>
      </SpecPreviewCard>
      <SpecPreviewCard title="長條提示" wide>
        <div className="grid gap-4">
          {[...FEEDBACK_TOKENS, ...PROCESS_TOKENS].map((token) => (
            <StatusBanner
              key={token.tone}
              tone={token.tone}
              title={token.label}
              action={
                token.tone === "info" ? (
                  <GlassButton variant="capsule" size="sm" tone="info">
                    了解
                  </GlassButton>
                ) : undefined
              }
            >
              {STATUS_COPY[token.tone]}
            </StatusBanner>
          ))}
        </div>
      </SpecPreviewCard>
    </SpecPreviewLayout>
  );
}
