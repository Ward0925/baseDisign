import { useId, useState } from "react";
import { GlassButton, GlassDrawer, type GlassDrawerSide } from "@/components/ui";
import { PanelSample } from "./shareLogic/PanelSample";
import { SpecPreviewCard, SpecPreviewLayout } from "./shareLogic/SpecPreviewCard";

const SIDES: { side: GlassDrawerSide; label: string; title: string }[] = [
  { side: "right", label: "由右向左", title: "右側抽屜" },
  { side: "left", label: "由左向右", title: "左側抽屜" },
  { side: "top", label: "由上向下", title: "上方抽屜" },
  { side: "bottom", label: "由下向上", title: "下方抽屜" },
];

export function DrawerPreview() {
  const [open, setOpen] = useState(false);
  const triggerId = useId();
  const stackTriggerId = useId();
  const [side, setSide] = useState<GlassDrawerSide>("right");
  const [showLeft, setShowLeft] = useState(true);
  const [showRight, setShowRight] = useState(true);
  const [push, setPush] = useState(false);
  const [overlay, setOverlay] = useState(true);
  const [stack, setStack] = useState(0);
  const [outsideChoice, setOutsideChoice] = useState<boolean | undefined>();
  const closeOnOutside = outsideChoice ?? overlay;
  const current = SIDES.find((item) => item.side === side) ?? SIDES[0];

  return (
    <SpecPreviewLayout columns={1}>
      <SpecPreviewCard
        title="展開方向"
        description="抽屜可用 side 指定展開與收合方向，預設由右向左。左側貼齊內容區塊，上緣從 Header 下方開始。上方在 Header 下方展開收合，寬度與內容區塊相同。下方寬度與內容區塊相同。外圈間距 16。圓角隨區塊尺寸縮放。"
      >
        <div className="flex flex-wrap gap-2">
          {SIDES.map((item) => (
            <GlassButton
              key={item.side}
              variant="capsule"
              data-drawer-trigger={item.side === side ? triggerId : undefined}
              onClick={() => {
                setSide(item.side);
                setOpen(true);
              }}
            >
              {item.label}
            </GlassButton>
          ))}
          <GlassButton
            variant="capsule"
            data-drawer-trigger={stackTriggerId}
            onClick={() => setStack(1)}
          >
            多層抽屜
          </GlassButton>
        </div>
      </SpecPreviewCard>
      <SpecPreviewCard
        title="抽屜選項"
        description="footer 可自訂。push 可推擠頁面內容。closeOnOutside 可設定點擊抽屜以外是否收合。多個抽屜同時展開時，最後點擊的抽屜會顯示在最上層。"
      >
        <div className="flex flex-wrap gap-2">
          <GlassButton
            variant="capsule"
            selected={showLeft}
            onClick={() => setShowLeft((value) => !value)}
          >
            左側元件
          </GlassButton>
          <GlassButton
            variant="capsule"
            selected={showRight}
            onClick={() => setShowRight((value) => !value)}
          >
            右側元件
          </GlassButton>
          <GlassButton variant="capsule" selected={push} onClick={() => setPush((value) => !value)}>
            推擠內容
          </GlassButton>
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
        </div>
      </SpecPreviewCard>
      <SpecPreviewCard title="抽屜玻璃與內距">
        <PanelSample panel="drawer" label="抽屜玻璃與內距" />
      </SpecPreviewCard>
      <GlassDrawer
        open={open}
        onOpenChange={setOpen}
        title={current.title}
        side={side}
        triggerId={triggerId}
        push={push}
        overlay={overlay}
        closeOnOutside={outsideChoice}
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
          這是目前實作的 GlassDrawer。內容過長時由抽屜內的 ScrollArea 捲動，捲軸貼近抽屜右緣。底部 footer 固定顯示，不跟著內容捲走。
        </p>
        {Array.from({ length: 16 }, (_, index) => (
          <p key={index} className="text-base leading-6 text-muted-foreground">
            抽屜內容列 {index + 1}
          </p>
        ))}
      </GlassDrawer>
      {/* Declared in reverse so the demo proves stacking follows open order. */}
      {[3, 2, 1].map((level) => (
        <GlassDrawer
          key={level}
          open={stack >= level}
          onOpenChange={(next) => {
            if (!next) setStack(level - 1);
          }}
          title={`第 ${level} 層抽屜`}
          triggerId={level === stack ? stackTriggerId : undefined}
          overlay={false}
          footer={
            level < 3 ? (
              <GlassButton variant="capsule" onClick={() => setStack(level + 1)}>
                開啟第 {level + 1} 層
              </GlassButton>
            ) : undefined
          }
        >
          <p className="text-base leading-6">
            這是第 {level} 層抽屜。後開啟的抽屜會顯示在前面的抽屜上方，關閉後回到上一層。
          </p>
        </GlassDrawer>
      ))}
    </SpecPreviewLayout>
  );
}
