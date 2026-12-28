import { useId } from "react";
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerContent,
  ColorPickerEyeDropper,
  ColorPickerInput,
  ColorPickerPopover,
  ColorPickerSlider,
  ColorPickerTrigger,
  OpacitySlider,
} from "@/components/ui";
import { readEditorAlpha, readEditorValue } from "../shareLogic/tokens";
import { useTokens } from "../TokenProvider";
import { EditorRow, type EditorRowProps } from "./shareLogic/EditorRow";

export function ThemeColorRow({ tokenKey, label, withAlpha = false }: EditorRowProps & { withAlpha?: boolean }) {
  const id = useId();
  const { setToken, setTokenAlpha } = useTokens();
  const value = readEditorValue(tokenKey);
  const alpha = readEditorAlpha(tokenKey);

  return (
    <EditorRow tokenKey={tokenKey} label={label} htmlFor={id}>
      <ColorPicker
        value={value}
        onChange={(next) => {
          if (next.toLowerCase() !== value.toLowerCase()) setToken(tokenKey, next);
        }}
        className="min-w-0"
      >
        <ColorPickerInput
          id={id}
          size="sm"
          label={`${label}色碼`}
          icon={
            <ColorPickerPopover>
              <ColorPickerTrigger label={`選擇${label}色彩`} className="block size-4 rounded-full" />
              <ColorPickerContent>
                <ColorPickerArea />
                <div className="flex items-center gap-4">
                  <ColorPickerEyeDropper />
                  <div className="grid min-w-0 flex-1 gap-2">
                    <ColorPickerSlider channel="hue" />
                  </div>
                </div>
                {withAlpha ? (
                  <div className="grid gap-2">
                    <span className="text-base leading-6 text-muted-foreground">
                      透明度 {Math.round(alpha * 100)}%
                    </span>
                    <OpacitySlider
                      value={alpha}
                      label={`${label}透明度`}
                      onChange={(next) => setTokenAlpha(tokenKey, next)}
                    />
                  </div>
                ) : null}
              </ColorPickerContent>
            </ColorPickerPopover>
          }
        />
      </ColorPicker>
    </EditorRow>
  );
}
