import { useId } from "react";
import {
  isFormColumnKey,
  isGlassSaturationKey,
  isLayoutPxKey,
  isOpacityKey,
  isRadiusKey,
  isSizeKey,
  isStatCardColumnKey,
  isTableViewportKey,
  RADIUS_SIZE_OPTIONS,
  readEditorValue,
  SPACE_SIZE_OPTIONS,
  STAT_CARD_COLUMN_OPTIONS,
  TABLE_SPACE_FIELDS,
  TYPE_SIZE_OPTIONS,
} from "../shareLogic/tokens";
import { useTokens } from "../TokenProvider";
import { EditorNumberInput } from "./shareLogic/EditorNumberInput";
import { EditorRow, type EditorRowProps } from "./shareLogic/EditorRow";

function fixedOptions(key: string): readonly number[] | undefined {
  if (isSizeKey(key)) return TYPE_SIZE_OPTIONS;
  if (isRadiusKey(key)) return RADIUS_SIZE_OPTIONS;
  if (isStatCardColumnKey(key)) return STAT_CARD_COLUMN_OPTIONS;
  if (isFormColumnKey(key) || isTableViewportKey(key) || isLayoutPxKey(key) || isGlassSaturationKey(key)) {
    return undefined;
  }
  if (TABLE_SPACE_FIELDS.some((field) => field.key === key)) return undefined;
  return SPACE_SIZE_OPTIONS;
}

export function ThemeNumberRow({ tokenKey, label }: EditorRowProps) {
  const id = useId();
  const { setToken } = useTokens();
  const value = readEditorValue(tokenKey);

  if (isOpacityKey(tokenKey)) {
    const opacity = Number.parseFloat(value);
    return (
      <EditorRow
        tokenKey={tokenKey}
        label={tokenKey === "--glass-tint" ? label : `${label}透明度`}
        htmlFor={id}
      >
        <EditorNumberInput
          id={id}
          min={0}
          max={100}
          unit="%"
          value={String(Math.round((Number.isNaN(opacity) ? 0.256 : opacity) * 100))}
          onValueChange={(next) => setToken(tokenKey, String(Math.round(next) / 100))}
        />
      </EditorRow>
    );
  }

  const options = fixedOptions(tokenKey);
  const min = options ? options[0] : isFormColumnKey(tokenKey) || isTableViewportKey(tokenKey) ? 1 : 0;
  const saturation = isGlassSaturationKey(tokenKey);

  return (
    <EditorRow tokenKey={tokenKey} label={label} htmlFor={id}>
      <EditorNumberInput
        id={id}
        min={min}
        max={options ? options[options.length - 1] : undefined}
        step={saturation ? 0.1 : isLayoutPxKey(tokenKey) && Number.parseFloat(value) % 8 === 0 ? 8 : options ? options[1] - options[0] : 1}
        options={options}
        value={value}
        onValueChange={(next) => setToken(tokenKey, String(saturation ? next : Math.round(next)))}
      />
    </EditorRow>
  );
}
