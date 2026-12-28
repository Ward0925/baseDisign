import { useState } from "react";
import {
  GlassButton,
  dialogSizePx,
  GlassDialog,
  snapDialogPx,
  type GlassDialogHeight,
  type GlassDialogPosition,
  type GlassDialogSize,
  TextField,
} from "@/components/ui";
import { PanelSample } from "./shareLogic/PanelSample";
import { SpecPreviewCard, SpecPreviewLayout } from "./shareLogic/SpecPreviewCard";

const SIZES: { size: SizeChoice; label: string }[] = [
  { size: "sm", label: "小" },
  { size: "md", label: "中" },
  { size: "lg", label: "大" },
  { size: "auto", label: "自適應" },
  { size: "custom", label: "自訂" },
];

const POSITIONS: { position: GlassDialogPosition; label: string }[] = [
  { position: "top-left", label: "左上" },
  { position: "top", label: "上" },
  { position: "top-right", label: "右上" },
  { position: "left", label: "左" },
  { position: "center", label: "中" },
  { position: "right", label: "右" },
  { position: "bottom-left", label: "左下" },
  { position: "bottom", label: "下" },
  { position: "bottom-right", label: "右下" },
];

type SizeChoice = "sm" | "md" | "lg" | "auto" | "custom";

export function DialogPreview() {
  const [open, setOpen] = useState(false);
  const [sizeChoice, setSizeChoice] = useState<SizeChoice>("md");
  const [customWidth, setCustomWidth] = useState("512");
  const [customHeight, setCustomHeight] = useState("");
  const [overlay, setOverlay] = useState(true);
  const [outsideChoice, setOutsideChoice] = useState<boolean | undefined>();
  const closeOnOutside = outsideChoice ?? overlay;
  const [closeOnEscape, setCloseOnEscape] = useState(true);
  const [showClose, setShowClose] = useState(true);
  const [customHeader, setCustomHeader] = useState(false);
  const [showLeft, setShowLeft] = useState(true);
  const [showRight, setShowRight] = useState(true);
  const [position, setPosition] = useState<GlassDialogPosition>("center");

  const size: GlassDialogSize =
    sizeChoice === "custom" ? snapDialogPx(Number.parseFloat(customWidth) || dialogSizePx("md")) : sizeChoice;
  const height: GlassDialogHeight =
    sizeChoice === "custom" && customHeight.trim()
      ? snapDialogPx(Number.parseFloat(customHeight) || 320, 160, "y")
      : "auto";

  return (
    <SpecPreviewLayout>
      <SpecPreviewCard
        title="尺寸"
        description="大小可選小、中、大，也可自行輸入 px，或依內容自適應。自訂尺寸會對齊 8 的倍數。"
        wide
      >
        <div className="flex flex-wrap gap-2">
          {SIZES.map((item) => (
            <GlassButton
              key={item.size}
              variant="capsule"
              selected={sizeChoice === item.size}
              onClick={() => setSizeChoice(item.size)}
            >
              {item.label}
            </GlassButton>
          ))}
        </div>
        {sizeChoice === "custom" ? (
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              label="寬度"
              hint="輸入 px，會對齊 8 的倍數。"
              placeholder="512"
              inputMode="numeric"
              value={customWidth}
              onChange={(event) => setCustomWidth(event.target.value)}
            />
            <TextField
              label="高度"
              hint="留空則依內容自適應。輸入 px 會對齊 8 的倍數。"
              placeholder="320"
              inputMode="numeric"
              value={customHeight}
              onChange={(event) => setCustomHeight(event.target.value)}
            />
          </div>
        ) : null}
      </SpecPreviewCard>
      <SpecPreviewCard title="彈窗選項" description="遮罩、關閉方式、header 與 footer 都可開關。closeOnOutside 可設定點擊彈窗以外是否收合。">
        <div className="flex flex-wrap gap-2">
          <GlassButton variant="capsule" selected={overlay} onClick={() => setOverlay((value) => !value)}>
            遮罩
          </GlassButton>
          <GlassButton
            variant="capsule"
            selected={closeOnOutside}
            onClick={() => setOutsideChoice(!closeOnOutside)}
          >
            點擊外部收合
          </GlassButton>
          <GlassButton
            variant="capsule"
            selected={closeOnEscape}
            onClick={() => setCloseOnEscape((value) => !value)}
          >
            Escape 關閉
          </GlassButton>
          <GlassButton variant="capsule" selected={showClose} onClick={() => setShowClose((value) => !value)}>
            關閉按鈕
          </GlassButton>
          <GlassButton
            variant="capsule"
            selected={customHeader}
            onClick={() => setCustomHeader((value) => !value)}
          >
            自訂 header
          </GlassButton>
          <GlassButton variant="capsule" selected={showLeft} onClick={() => setShowLeft((value) => !value)}>
            左側元件
          </GlassButton>
          <GlassButton variant="capsule" selected={showRight} onClick={() => setShowRight((value) => !value)}>
            右側元件
          </GlassButton>
        </div>
      </SpecPreviewCard>
      <SpecPreviewCard title="位置" description="位置可放在九宮格任一格，預設置中。">
        <div className="grid w-fit grid-cols-3 gap-2">
          {POSITIONS.map((item) => (
            <GlassButton
              key={item.position}
              variant="capsule"
              selected={position === item.position}
              onClick={() => setPosition(item.position)}
            >
              {item.label}
            </GlassButton>
          ))}
        </div>
        <div>
          <GlassButton variant="capsule" onClick={() => setOpen(true)}>
            開啟彈窗
          </GlassButton>
        </div>
      </SpecPreviewCard>
      <SpecPreviewCard title="彈窗玻璃與內距" wide>
        <PanelSample panel="dialog" label="彈窗玻璃與內距" />
      </SpecPreviewCard>
      <GlassDialog
        open={open}
        onOpenChange={setOpen}
        title="彈窗預覽"
        description={customHeader ? undefined : "這是目前實作的 GlassDialog。"}
        size={size}
        height={height}
        position={position}
        overlay={overlay}
        closeOnOutside={outsideChoice}
        closeOnEscape={closeOnEscape}
        showClose={showClose}
        header={
          customHeader ? (
            <div className="grid gap-2">
              <p className="text-base leading-6 font-semibold">自訂 header</p>
              <p className="text-base leading-6 text-muted-foreground">
                標題列可換成任意內容，關閉按鈕仍可保留。
              </p>
            </div>
          ) : undefined
        }
        footerLeft={
          showLeft ? (
            <GlassButton variant="capsule" onClick={() => setOpen(false)}>
              取消
            </GlassButton>
          ) : undefined
        }
        footerRight={
          showRight ? (
            <GlassButton variant="capsule" onClick={() => setOpen(false)}>
              完成
            </GlassButton>
          ) : undefined
        }
      >
        <p className="text-base leading-6">
          內容過長時由彈窗內的 ScrollArea 捲動。header 與 footer 固定顯示，不跟著內容捲走。
        </p>
        {Array.from({ length: sizeChoice === "auto" ? 4 : 12 }, (_, index) => (
          <p key={index} className="text-base leading-6 text-muted-foreground">
            彈窗內容列 {index + 1}
          </p>
        ))}
      </GlassDialog>
    </SpecPreviewLayout>
  );
}
