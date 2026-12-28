import {
  BASE_COLOR_FIELDS,
  BUTTON_COLOR_FIELDS,
  BUTTON_LAYOUT_FIELDS,
  CARD_LAYOUT_FIELDS,
  DIALOG_LAYOUT_FIELDS,
  DIALOG_PADDING_FIELDS,
  DRAWER_LAYOUT_FIELDS,
  DRAWER_PADDING_FIELDS,
  FORM_COLUMN_FIELDS,
  FORM_LAYOUT_FIELDS,
  GLASS_LAYOUT_FIELDS,
  GLASS_OPACITY_FIELDS,
  GLASS_SATURATION_FIELDS,
  GLASS_TINT_FIELDS,
  NAV_COLOR_FIELDS,
  RADIUS_SIZE_FIELDS,
  SCROLL_COLOR_FIELDS,
  SCROLL_LAYOUT_FIELDS,
  SEMANTIC_TONES,
  SHELL_LAYOUT_FIELDS,
  SPACE_SIZE_FIELDS,
  STAT_CARD_COLUMN_FIELDS,
  STAT_CARD_PADDING_FIELDS,
  STATE_LAYOUT_FIELDS,
  TOOLTIP_LAYOUT_FIELDS,
  TABLE_SPACE_FIELDS,
  TABLE_VIEWPORT_FIELDS,
  TIME_LAYOUT_FIELDS,
  TOGGLE_LAYOUT_FIELDS,
  TYPE_SIZE_FIELDS,
} from "@/features/theme/shareLogic/tokens";
import { themeDefault } from "@/features/theme/shareLogic/theme-defaults";
import type { SpecParam } from "./types";

function tokenParam(key: string, type: string, description: string): SpecParam {
  const light = themeDefault("light", key, "依主題");
  const dark = themeDefault("dark", key, light);
  return {
    name: key,
    type,
    defaultValue: light === dark ? light : `淺色 ${light} / 深色 ${dark}`,
    description,
  };
}

function layoutParams(
  fields: readonly { key: string; label: string; fallback: number }[],
  unit: string,
): SpecParam[] {
  return fields.map((field) =>
    tokenParam(field.key, unit, `${field.label}。可在本頁調適，預設值由 theme-defaults.json 管理。`),
  );
}

function colorParams(
  fields: readonly { key: string; label: string }[],
  description: (label: string) => string,
): SpecParam[] {
  return fields.map((field) => tokenParam(field.key, "color", description(field.label)));
}

export const COLOR_TOKEN_PARAMS: SpecParam[] = [
  ...colorParams(BASE_COLOR_FIELDS, (label) => `${label}。`),
  ...colorParams(BUTTON_COLOR_FIELDS, (label) => `${label}語意色。`),
  ...SEMANTIC_TONES.flatMap((tone) => [
    tokenParam(`--${tone}-glass`, "color", `${tone} 的透明玻璃底。`),
    tokenParam(`--${tone}-glass-selected`, "color", `${tone} 選中時的色玻璃底，比 --${tone}-glass 更濃。`),
  ]),
  tokenParam("--primary-glass", "color", "主色透明玻璃底。"),
  tokenParam("--primary-glass-selected", "color", "主色選中玻璃底。"),
  ...colorParams(NAV_COLOR_FIELDS, (label) => `導航${label}色。`),
  ...GLASS_OPACITY_FIELDS.map((field) =>
    tokenParam(field.key, "number", `${field.label}玻璃透明度，範圍 0 到 1。`),
  ),
];

export const BUTTON_TOKEN_PARAMS: SpecParam[] = [
  ...colorParams(BUTTON_COLOR_FIELDS, (label) => `${label}按鈕語意色。`),
  tokenParam("--glass-opacity-button", "number", "按鈕玻璃透明度。"),
  tokenParam("--glass-opacity-tone", "number", "按鈕色玻璃透明度。"),
  tokenParam("--glass-opacity-selected", "number", "選中按鈕玻璃透明度。"),
  ...layoutParams(BUTTON_LAYOUT_FIELDS, "px"),
];

export const FORM_TOKEN_PARAMS: SpecParam[] = [
  tokenParam("--glass-focus", "color", "輸入聚焦外框。"),
  tokenParam("--glass-opacity-input", "number", "輸入玻璃透明度。"),
  ...FORM_COLUMN_FIELDS.map((field) =>
    tokenParam(field.key, "number", `${field.label}。可直接輸入正整數。`),
  ),
  ...layoutParams(FORM_LAYOUT_FIELDS, "px"),
];

export const CARD_TOKEN_PARAMS: SpecParam[] = [
  tokenParam("--glass-opacity-card", "number", "卡片玻璃透明度。"),
  ...STAT_CARD_COLUMN_FIELDS.map((field) =>
    tokenParam(field.key, "1 | 2 | 3 | 4 | 5 | 6", `${field.label}。`),
  ),
  ...STAT_CARD_PADDING_FIELDS.map((field) =>
    tokenParam(field.key, "8 | 16 | 24 | 32 | 40", `${field.label}。`),
  ),
  ...layoutParams(CARD_LAYOUT_FIELDS, "px"),
];

export const TOGGLE_TOKEN_PARAMS: SpecParam[] = [
  tokenParam("--glass-indicator", "color", "切換選中指示色。"),
  tokenParam("--glass-opacity-toggle", "number", "切換玻璃透明度。"),
  ...layoutParams(TOGGLE_LAYOUT_FIELDS, "px"),
];

export const TOOLTIP_TOKEN_PARAMS: SpecParam[] = [
  ...colorParams(
    BUTTON_COLOR_FIELDS.filter((field) =>
      ["--info", "--warning", "--error", "--success", "--failure", "--running", "--pending", "--active", "--disabled", "--draft", "--cancelled"].includes(
        field.key,
      ),
    ),
    (label) => `${label}狀態色。`,
  ),
  ...layoutParams(TOOLTIP_LAYOUT_FIELDS, "px"),
  ...layoutParams(STATE_LAYOUT_FIELDS, "px"),
];

export const SPACING_TOKEN_PARAMS: SpecParam[] = [
  ...SPACE_SIZE_FIELDS.map((field) =>
    tokenParam(field.key, "8 | 16 | 24 | 32 | 40", `${field.label}。`),
  ),
  ...TYPE_SIZE_FIELDS.flatMap((field) => [
    tokenParam(field.key, "16 | 24 | 32 | 40", `${field.label}字級。`),
    tokenParam(field.leading, "px", `${field.label}行高，等於字級加 8。`),
  ]),
  ...layoutParams(SHELL_LAYOUT_FIELDS, "px"),
];

export const RADIUS_TOKEN_PARAMS: SpecParam[] = RADIUS_SIZE_FIELDS.map((field) =>
  tokenParam(field.key, "8 | 16 | 24 | 32 | 40", `${field.label}。`),
);

export const GLASS_TOKEN_PARAMS: SpecParam[] = [
  tokenParam("--glass-rgb", "color", "玻璃色。"),
  ...GLASS_TINT_FIELDS.map((field) => tokenParam(field.key, "number", `${field.label}，範圍 0 到 1。`)),
  ...layoutParams(GLASS_LAYOUT_FIELDS, "px"),
  ...GLASS_SATURATION_FIELDS.map((field) => tokenParam(field.key, "number", `${field.label}。`)),
  ...GLASS_OPACITY_FIELDS.map((field) =>
    tokenParam(field.key, "number", `${field.label}玻璃透明度，範圍 0 到 1。`),
  ),
];

export const HEADER_TOKEN_PARAMS: SpecParam[] = [
  ...colorParams(NAV_COLOR_FIELDS, (label) => `導航${label}色。`),
  ...layoutParams(SHELL_LAYOUT_FIELDS, "px"),
];

export const SCROLL_TOKEN_PARAMS: SpecParam[] = [
  ...colorParams(SCROLL_COLOR_FIELDS, (label) => `${label}。`),
  ...layoutParams(SCROLL_LAYOUT_FIELDS, "px"),
];

export const DRAWER_TOKEN_PARAMS: SpecParam[] = [
  tokenParam("--glass-opacity-drawer", "number", "抽屜玻璃透明度。"),
  ...DRAWER_PADDING_FIELDS.map((field) =>
    tokenParam(field.key, "8 | 16 | 24 | 32 | 40", `${field.label}。`),
  ),
  ...layoutParams(DRAWER_LAYOUT_FIELDS, "px"),
];

export const DIALOG_TOKEN_PARAMS: SpecParam[] = [
  tokenParam("--glass-opacity-dialog", "number", "彈窗玻璃透明度。"),
  ...DIALOG_PADDING_FIELDS.map((field) =>
    tokenParam(field.key, "8 | 16 | 24 | 32 | 40", `${field.label}。`),
  ),
  ...layoutParams(DIALOG_LAYOUT_FIELDS, "px"),
];

export const TIME_TOKEN_PARAMS: SpecParam[] = layoutParams(TIME_LAYOUT_FIELDS, "px");

export const TABLE_TOKEN_PARAMS: SpecParam[] = [
  ...TABLE_SPACE_FIELDS.map((field) =>
    tokenParam(field.key, "number", `${field.label}。可在本頁調適，可輸入任意非負整數。`),
  ),
  ...TABLE_VIEWPORT_FIELDS.map((field) =>
    tokenParam(field.key, "number", `${field.label}。可在本頁調適。`),
  ),
];
