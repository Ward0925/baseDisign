import { ThemeEditor, type ThemeEditorProps } from "@/features/theme/ThemeEditor";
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

const opacity = (...keys: string[]) =>
  GLASS_OPACITY_FIELDS.filter((field) => keys.includes(field.key));
const baseColor = (key: string, withAlpha = false) =>
  BASE_COLOR_FIELDS.filter((field) => field.key === key).map((field) => ({ ...field, withAlpha }));
const withAlpha = <T extends { key: string; label: string }>(fields: readonly T[]) =>
  fields.map((field) => ({ ...field, withAlpha: true }));

const STATE_COLORS = [
  "--info",
  "--warning",
  "--error",
  "--success",
  "--failure",
  "--running",
  "--pending",
  "--active",
  "--disabled",
  "--draft",
  "--cancelled",
];

const SPEC_EDITORS: Record<string, ThemeEditorProps> = {
  "design-colors": {
    title: "配色調適",
    description: "調整整套 Liquid Glass 主題色。變更會立即套用。",
    colorFields: [
      ...BASE_COLOR_FIELDS.map((field) => ({
        ...field,
        withAlpha: field.key === "--glass-focus" || field.key === "--glass-indicator",
      })),
      ...BUTTON_COLOR_FIELDS,
      ...withAlpha(NAV_COLOR_FIELDS),
    ],
  },
  "design-buttons": {
    title: "按鈕調適",
    description: "調整按鈕語意色、按鈕玻璃透明度與尺寸。",
    colorFields: BUTTON_COLOR_FIELDS,
    opacityFields: opacity("--glass-opacity-button", "--glass-opacity-tone", "--glass-opacity-selected"),
    layoutFields: BUTTON_LAYOUT_FIELDS,
  },
  "design-forms": {
    title: "表單調適",
    description: "調整輸入聚焦色、輸入玻璃透明度、欄位尺寸、下拉選項長條、選項內選中色塊高度、已選色塊高度，以及新增區塊每列欄位數。",
    colorFields: baseColor("--glass-focus", true),
    opacityFields: opacity("--glass-opacity-input"),
    countFields: FORM_COLUMN_FIELDS,
    layoutFields: FORM_LAYOUT_FIELDS,
  },
  "design-cards": {
    title: "卡片調適",
    description: "調整卡片玻璃透明度、卡片內距，以及統計小卡每列張數與內距。",
    opacityFields: opacity("--glass-opacity-card"),
    spaceFields: STAT_CARD_PADDING_FIELDS,
    countFields: STAT_CARD_COLUMN_FIELDS,
    layoutFields: CARD_LAYOUT_FIELDS,
  },
  "design-toggles": {
    title: "切換調適",
    description: "調整切換指示色、切換玻璃透明度與切換尺寸。",
    colorFields: baseColor("--glass-indicator", true),
    opacityFields: opacity("--glass-opacity-toggle"),
    layoutFields: TOGGLE_LAYOUT_FIELDS,
  },
  "design-tooltip": {
    title: "提示調適",
    description: "調整聚焦提示的內距、間距、最大寬度，以及長條提示的狀態色、內距與間距。",
    colorFields: BUTTON_COLOR_FIELDS.filter((field) => STATE_COLORS.includes(field.key)),
    layoutFields: [...TOOLTIP_LAYOUT_FIELDS, ...STATE_LAYOUT_FIELDS],
  },
  "design-spacing": {
    title: "間距與字級調適",
    description: "間距與字級只使用 8 的倍數。行高等於字級加 8。",
    spaceFields: SPACE_SIZE_FIELDS,
    typeFields: TYPE_SIZE_FIELDS,
    layoutFields: SHELL_LAYOUT_FIELDS,
  },
  "design-radius": {
    title: "圓角調適",
    description: "區塊圓角只使用 8 的倍數。實際圓角仍隨短邊與面積縮放。",
    radiusFields: RADIUS_SIZE_FIELDS,
  },
  "design-glass": {
    title: "玻璃調適",
    description: "調整玻璃色、濃度、模糊、飽和度與各區塊透明度。",
    colorFields: baseColor("--glass-rgb"),
    opacityFields: [...GLASS_OPACITY_FIELDS, ...GLASS_TINT_FIELDS],
    layoutFields: [...GLASS_LAYOUT_FIELDS, ...GLASS_SATURATION_FIELDS],
  },
  "design-header": {
    title: "導航調適",
    description: "調整導航目前頁面、分類與經過色，以及 Header 與導航尺寸。",
    colorFields: withAlpha(NAV_COLOR_FIELDS),
    layoutFields: SHELL_LAYOUT_FIELDS,
  },
  "design-scroll": {
    title: "捲軸調適",
    description: "調整捲軸滑塊與軌道色，以及捲軸尺寸。",
    colorFields: withAlpha(SCROLL_COLOR_FIELDS),
    layoutFields: SCROLL_LAYOUT_FIELDS,
  },
  "design-drawer": {
    title: "抽屜調適",
    description: "調整抽屜玻璃透明度、區塊內距與抽屜尺寸。",
    opacityFields: opacity("--glass-opacity-drawer"),
    spaceFields: DRAWER_PADDING_FIELDS,
    layoutFields: DRAWER_LAYOUT_FIELDS,
  },
  "design-dialog": {
    title: "彈窗調適",
    description: "調整彈窗玻璃透明度、區塊內距與彈窗尺寸。",
    opacityFields: opacity("--glass-opacity-dialog"),
    spaceFields: DIALOG_PADDING_FIELDS,
    layoutFields: DIALOG_LAYOUT_FIELDS,
  },
  "design-time": {
    title: "時間調適",
    description: "調整日期與時間選擇器的尺寸與間距。",
    layoutFields: TIME_LAYOUT_FIELDS,
  },
  "design-table": {
    title: "表格調適",
    description: "調整表格排版參數與可見列數。確認後可複製元件參數回傳。",
    spaceFields: TABLE_SPACE_FIELDS,
    countFields: TABLE_VIEWPORT_FIELDS,
  },
};

export function SpecEditor({ specId }: { specId: string }) {
  const editor = SPEC_EDITORS[specId];
  return editor ? <ThemeEditor key={specId} {...editor} /> : null;
}
