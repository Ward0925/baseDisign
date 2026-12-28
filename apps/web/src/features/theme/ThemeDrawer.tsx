import { useRef, useState } from "react";
import { ColorPicker, GlassButton, GlassDrawer, GlassToggleGroup, GlassToggleItem } from "@/components/ui";
import { useBackground } from "./BackgroundProvider";
import { readImageFile } from "./shareLogic/background";
import { ThemeToggle } from "./ThemeToggle";

type ThemeDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  triggerId?: string;
};

export function ThemeDrawer({ open, onOpenChange, triggerId }: ThemeDrawerProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const { background, setMode, setColor, setImage, resetBackground } = useBackground();
  const [error, setError] = useState<string | null>(null);

  const onModeChange = (value: string) => {
    if (value === "default" || value === "image" || value === "color") {
      setError(null);
      if (value === "image" && !background.image) {
        fileRef.current?.click();
        return;
      }
      setMode(value);
    }
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const image = await readImageFile(file);
      setImage(image);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "無法讀取圖片");
    }
  };

  return (
    <GlassDrawer open={open} onOpenChange={onOpenChange} title="主題" overlay={false} triggerId={triggerId}>
      <section className="grid gap-4">
        <p className="text-base leading-6 font-semibold">外觀</p>
        <ThemeToggle />
      </section>

      <section className="grid gap-4">
        <p className="text-base leading-6 font-semibold">背景</p>
        <GlassToggleGroup
          value={background.mode}
          onValueChange={onModeChange}
          aria-label="背景模式"
        >
          <GlassToggleItem value="default">預設</GlassToggleItem>
          <GlassToggleItem value="image">圖片</GlassToggleItem>
          <GlassToggleItem value="color">純色</GlassToggleItem>
        </GlassToggleGroup>

        {background.mode === "image" || background.image ? (
          <div className="grid gap-4">
            {background.image ? (
              <div
                className="h-32 rounded-2xl bg-cover bg-center"
                style={{ backgroundImage: `url("${background.image}")` }}
                aria-hidden
              />
            ) : null}
            <GlassButton
              variant="capsule"
              tone="update"
              onClick={() => fileRef.current?.click()}
            >
              上傳圖片
            </GlassButton>
          </div>
        ) : null}

        {background.mode === "color" ? (
          <ColorPicker value={background.color} onChange={setColor} />
        ) : null}

        {error ? <p className="text-base leading-6 text-error">{error}</p> : null}

        <GlassButton variant="capsule" onClick={resetBackground}>
          恢復預設背景
        </GlassButton>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            void onFile(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </section>
    </GlassDrawer>
  );
}
