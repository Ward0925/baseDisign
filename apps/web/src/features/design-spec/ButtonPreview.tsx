import { useMemo, useState, type ReactNode } from "react";
import { Plus } from "lucide-react";
import { GlassButton } from "@/components/ui";
import {
  ACTION_TOKENS,
  FEEDBACK_TOKENS,
  PROCESS_TOKENS,
  type SemanticTone,
} from "./shareLogic/semantic-tokens";
import { SpecPreviewCard, SpecPreviewLayout } from "./shareLogic/SpecPreviewCard";

const STYLE_ITEMS = [
  { id: "capsule", label: "文字按鈕" },
  { id: "icon", label: "圖示按鈕" },
  { id: "disabled", label: "停用" },
  { id: "selected", label: "選中" },
] as const;

export function ButtonPreview() {
  const [clicked, setClicked] = useState(false);
  const [selected, setSelected] = useState<string[]>(["query"]);

  const allSelected = selected.length === ACTION_TOKENS.length;
  const selectedLabel = useMemo(() => {
    if (selected.length === 0) return "尚未選取";
    return ACTION_TOKENS.filter((token) => selected.includes(token.tone))
      .map((token) => token.label)
      .join("、");
  }, [selected]);

  const toggleOption = (tone: string) => {
    setSelected((current) =>
      current.includes(tone)
        ? current.filter((item) => item !== tone)
        : [...current, tone],
    );
  };

  return (
    <SpecPreviewLayout>
      <SpecPreviewCard
        title="尺寸"
        description="小 32、中 48、大 56。未指定時使用中。按鈕內文字不換行。"
      >
        <div className="flex flex-wrap items-end gap-4">
          <StyleSample label="小">
            <GlassButton variant="capsule" size="sm">
              小型
            </GlassButton>
          </StyleSample>
          <StyleSample label="中">
            <GlassButton variant="capsule" size="md">
              中型
            </GlassButton>
          </StyleSample>
          <StyleSample label="大">
            <GlassButton variant="capsule" size="lg">
              大型
            </GlassButton>
          </StyleSample>
          <StyleSample label="小圖示">
            <GlassButton size="sm" aria-label="小型新增">
              <Plus className="size-4" />
            </GlassButton>
          </StyleSample>
          <StyleSample label="中圖示">
            <GlassButton size="md" aria-label="中型新增">
              <Plus className="size-4" />
            </GlassButton>
          </StyleSample>
          <StyleSample label="大圖示">
            <GlassButton size="lg" aria-label="大型新增">
              <Plus className="size-4" />
            </GlassButton>
          </StyleSample>
        </div>
      </SpecPreviewCard>

      <SpecPreviewCard title="樣式">
        <div className="flex flex-wrap items-end gap-4">
          <StyleSample label={STYLE_ITEMS[0].label}>
            <GlassButton variant="capsule">主要操作</GlassButton>
          </StyleSample>
          <StyleSample label={STYLE_ITEMS[1].label}>
            <GlassButton aria-label="新增">
              <Plus className="size-4" />
            </GlassButton>
          </StyleSample>
          <StyleSample label={STYLE_ITEMS[2].label}>
            <GlassButton variant="capsule" disabled>
              停用
            </GlassButton>
          </StyleSample>
          <StyleSample label="未選中">
            <GlassButton variant="capsule">未選中</GlassButton>
          </StyleSample>
          <StyleSample label={STYLE_ITEMS[3].label}>
            <GlassButton variant="capsule" selected>
              已選中
            </GlassButton>
          </StyleSample>
          <StyleSample label="選中圖示">
            <GlassButton aria-label="已選中新增" selected>
              <Plus className="size-4" />
            </GlassButton>
          </StyleSample>
        </div>
      </SpecPreviewCard>

      <SpecPreviewCard
        title="配色"
        description="文字、圖示與玻璃底用語意色，保持透明。選中後仍是色玻璃，底色改用較濃的語意玻璃。深色主題的選中玻璃更濃。"
        wide
      >
        <ToneGroup title="操作語意" tokens={ACTION_TOKENS} />
        <ToneGroup title="回饋狀態" tokens={FEEDBACK_TOKENS} />
        <ToneGroup title="流程狀態" tokens={PROCESS_TOKENS} />
        <div className="flex flex-wrap items-end gap-4">
          <StyleSample label="選中配色">
            <GlassButton variant="capsule" tone="query" selected>
              查詢
            </GlassButton>
          </StyleSample>
          <StyleSample label="選中圖示配色">
            <GlassButton aria-label="已選中新增" tone="create" selected>
              <Plus className="size-4" />
            </GlassButton>
          </StyleSample>
        </div>
      </SpecPreviewCard>

      <SpecPreviewCard title="點擊 / 選中" description="點一下切換選中，再點一次取消。">
        <div className="flex flex-wrap items-center gap-4">
          <GlassButton
            variant="capsule"
            tone="query"
            selected={clicked}
            onClick={() => setClicked((value) => !value)}
          >
            {clicked ? "已選中" : "點擊選取"}
          </GlassButton>
        </div>
      </SpecPreviewCard>

      <SpecPreviewCard title="多選、全選、取消" description={`可同時選取多個按鈕。目前：${selectedLabel}`}>
        <div className="flex flex-wrap items-center gap-4">
          <GlassButton
            variant="capsule"
            tone="query"
            selected={allSelected}
            onClick={() => setSelected(ACTION_TOKENS.map((token) => token.tone))}
          >
            全選
          </GlassButton>
          <GlassButton
            variant="capsule"
            tone="cancelled"
            disabled={selected.length === 0}
            onClick={() => setSelected([])}
          >
            取消
          </GlassButton>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          {ACTION_TOKENS.map((token) => (
            <GlassButton
              key={token.tone}
              variant="capsule"
              tone={token.tone}
              selected={selected.includes(token.tone)}
              onClick={() => toggleOption(token.tone)}
            >
              {token.label}
            </GlassButton>
          ))}
        </div>
      </SpecPreviewCard>
    </SpecPreviewLayout>
  );
}

function ToneGroup({
  title,
  tokens,
}: {
  title: string;
  tokens: readonly { tone: SemanticTone; label: string }[];
}) {
  return (
    <div className="grid gap-4">
      <p className="text-base leading-6 text-muted-foreground">{title}</p>
      <div className="flex flex-wrap items-center gap-4">
        {tokens.map((token) => (
          <GlassButton key={token.tone} variant="capsule" tone={token.tone}>
            {token.label}
          </GlassButton>
        ))}
      </div>
    </div>
  );
}

function StyleSample({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid justify-items-start gap-2">
      {children}
      <p className="text-base leading-6 text-muted-foreground">{label}</p>
    </div>
  );
}
