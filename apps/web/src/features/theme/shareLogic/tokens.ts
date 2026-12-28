import {
  clamp01,
  contrastForeground,
  cssColorAlpha,
  cssColorToHex,
  hexToRgbTriplet,
  rgbTripletToHex,
  withAlpha,
} from "./color";

export const TOKEN_STORAGE_KEY = "basedesign-tokens";

export type ThemeName = "light" | "dark";

export type TokenMap = Record<string, string>;

export type StoredTokens = {
  light: TokenMap;
  dark: TokenMap;
};

export const SEMANTIC_TONES = [
  "primary",
  "create",
  "edit",
  "update",
  "delete",
  "query",
  "filter",
  "info",
  "warning",
  "error",
  "success",
  "failure",
  "running",
  "pending",
  "active",
  "disabled",
  "draft",
  "cancelled",
] as const;

export type SemanticTone = (typeof SEMANTIC_TONES)[number];

export const BASE_COLOR_FIELDS = [
  { key: "--foreground", label: "文字" },
  { key: "--muted-foreground", label: "次要文字" },
  { key: "--primary", label: "主色" },
  { key: "--destructive", label: "危險" },
  { key: "--glass-rgb", label: "玻璃色" },
  { key: "--glass-focus", label: "輸入聚焦" },
  { key: "--glass-indicator", label: "切換指示" },
] as const;

export const BUTTON_COLOR_FIELDS = [
  { key: "--create", label: "新增" },
  { key: "--edit", label: "編輯" },
  { key: "--update", label: "更新" },
  { key: "--delete", label: "刪除" },
  { key: "--query", label: "查詢" },
  { key: "--filter", label: "篩選" },
  { key: "--info", label: "提示" },
  { key: "--warning", label: "警告" },
  { key: "--error", label: "錯誤" },
  { key: "--success", label: "成功" },
  { key: "--failure", label: "失敗" },
  { key: "--running", label: "執行中" },
  { key: "--pending", label: "待處理" },
  { key: "--active", label: "啟用" },
  { key: "--disabled", label: "停用" },
  { key: "--draft", label: "草稿" },
  { key: "--cancelled", label: "取消" },
] as const;

export const GLASS_OPACITY_FIELDS = [
  { key: "--glass-opacity-shell", label: "殼層" },
  { key: "--glass-opacity-card", label: "卡片" },
  { key: "--glass-opacity-drawer", label: "抽屜" },
  { key: "--glass-opacity-dialog", label: "彈窗" },
  { key: "--glass-opacity-flyout", label: "氣泡列表" },
  { key: "--glass-opacity-button", label: "按鈕玻璃" },
  { key: "--glass-opacity-input", label: "輸入" },
  { key: "--glass-opacity-toggle", label: "切換" },
  { key: "--glass-opacity-tone", label: "按鈕色玻璃" },
  { key: "--glass-opacity-selected", label: "選中按鈕" },
] as const;

export const NAV_COLOR_FIELDS = [
  { key: "--nav-active", label: "目前頁面" },
  { key: "--nav-group", label: "目前分類" },
  { key: "--nav-hover", label: "經過" },
] as const;

export const SCROLL_COLOR_FIELDS = [
  { key: "--scroll-thumb", label: "捲軸滑塊" },
  { key: "--scroll-track", label: "捲軸軌道" },
] as const;

export const TYPE_SIZE_OPTIONS = [16, 24, 32, 40] as const;

export const TYPE_SIZE_FIELDS = [
  { key: "--type-title", leading: "--type-title-leading", label: "頁標題", fallback: 32 },
  { key: "--type-body", leading: "--type-body-leading", label: "內文", fallback: 16 },
  { key: "--type-metric", leading: "--type-metric-leading", label: "指標數字", fallback: 24 },
] as const;

export const SPACE_SIZE_OPTIONS = [8, 16, 24, 32, 40] as const;

export const SPACE_SIZE_FIELDS = [
  { key: "--space-min", label: "最小間距", fallback: 8 },
  { key: "--space", label: "一般間距", fallback: 16 },
  { key: "--space-card-py", label: "區塊上下內距", fallback: 24 },
  { key: "--space-card-px", label: "區塊左右內距", fallback: 24 },
] as const;

export const RADIUS_SIZE_OPTIONS = [8, 16, 24, 32, 40] as const;

export const RADIUS_SIZE_FIELDS = [
  { key: "--radius-panel", label: "區塊圓角", fallback: 24 },
  { key: "--radius-input", label: "輸入圓角", fallback: 16 },
  { key: "--radius-max", label: "圓角上限", fallback: 24 },
] as const;

export const STAT_CARD_COLUMN_OPTIONS = [1, 2, 3, 4, 5, 6] as const;

export const STAT_CARD_COLUMN_FIELDS = [
  { key: "--stat-card-columns", label: "每列張數", fallback: 3 },
] as const;

export const FORM_COLUMN_FIELDS = [
  { key: "--form-columns", label: "每列欄位數", fallback: 2 },
] as const;

export const STAT_CARD_PADDING_FIELDS = [
  { key: "--stat-card-padding-py", label: "小卡上下內距", fallback: 8 },
  { key: "--stat-card-padding-px", label: "小卡左右內距", fallback: 16 },
] as const;

export const DRAWER_PADDING_FIELDS = [
  { key: "--drawer-padding-top", label: "抽屜上內距", fallback: 16 },
  { key: "--drawer-padding-right", label: "抽屜右內距", fallback: 8 },
  { key: "--drawer-padding-bottom", label: "抽屜下內距", fallback: 16 },
  { key: "--drawer-padding-left", label: "抽屜左內距", fallback: 16 },
] as const;

export const DIALOG_PADDING_FIELDS = [
  { key: "--dialog-padding-top", label: "彈窗上內距", fallback: 16 },
  { key: "--dialog-padding-right", label: "彈窗右內距", fallback: 8 },
  { key: "--dialog-padding-bottom", label: "彈窗下內距", fallback: 16 },
  { key: "--dialog-padding-left", label: "彈窗左內距", fallback: 16 },
] as const;

export const BUTTON_LAYOUT_FIELDS = [
  { key: "--button-size-sm", label: "小按鈕高度", fallback: 32 },
  { key: "--button-size-md", label: "中按鈕高度", fallback: 48 },
  { key: "--button-size-lg", label: "大按鈕高度", fallback: 56 },
  { key: "--button-px-sm", label: "小按鈕左右內距", fallback: 16 },
  { key: "--button-px-md", label: "中按鈕左右內距", fallback: 24 },
  { key: "--button-px-lg", label: "大按鈕左右內距", fallback: 32 },
  { key: "--icon-size", label: "圖示尺寸", fallback: 16 },
] as const;

export const FORM_LAYOUT_FIELDS = [
  { key: "--input-height", label: "輸入高度", fallback: 48 },
  { key: "--input-height-sm", label: "精簡輸入高度", fallback: 32 },
  { key: "--input-px", label: "輸入左右內距", fallback: 16 },
  { key: "--input-px-sm", label: "精簡輸入左右內距", fallback: 8 },
  { key: "--textarea-min-height", label: "備註最小高度", fallback: 96 },
  { key: "--form-gap", label: "欄位間距", fallback: 16 },
  { key: "--select-menu-min-width", label: "下拉選單最小寬度", fallback: 256 },
  { key: "--select-option-gap", label: "下拉選項間距", fallback: 0 },
  { key: "--select-option-height", label: "下拉選項高度", fallback: 40 },
  { key: "--select-option-selected-height", label: "下拉選項選中色塊高度", fallback: 32 },
  { key: "--select-option-px", label: "下拉選項左右內距", fallback: 16 },
  { key: "--select-option-radius", label: "下拉選項圓角", fallback: 24 },
  { key: "--select-option-icon-gap", label: "下拉選項圖示間距", fallback: 0 },
  { key: "--select-option-icon-size", label: "下拉選項圖示尺寸", fallback: 16 },
  { key: "--select-chip-height", label: "下拉已選色塊高度", fallback: 32 },
] as const;

export const CARD_LAYOUT_FIELDS = [
  { key: "--card-padding-py", label: "卡片上下內距", fallback: 16 },
  { key: "--card-padding-px", label: "卡片左右內距", fallback: 16 },
  { key: "--card-header-gap", label: "標題間距", fallback: 8 },
  { key: "--card-header-margin", label: "標題與內容間距", fallback: 16 },
  { key: "--stat-card-gap", label: "統計小卡間距", fallback: 8 },
  { key: "--stat-card-min-width", label: "統計小卡最小寬度", fallback: 192 },
] as const;

export const TOGGLE_LAYOUT_FIELDS = [
  { key: "--toggle-padding-py", label: "切換上下內距", fallback: 8 },
  { key: "--toggle-padding-px", label: "切換左右內距", fallback: 8 },
  { key: "--toggle-item-height", label: "選項高度", fallback: 24 },
  { key: "--toggle-item-px", label: "選項左右內距", fallback: 8 },
  { key: "--toggle-gap", label: "選項間距", fallback: 8 },
  { key: "--toggle-compact-height", label: "精簡切換高度", fallback: 32 },
  { key: "--toggle-compact-inset", label: "精簡指示內縮", fallback: 4 },
] as const;

export const STATE_LAYOUT_FIELDS = [
  { key: "--state-padding-py", label: "長條提示上下內距", fallback: 8 },
  { key: "--state-padding-px", label: "長條提示左右內距", fallback: 16 },
  { key: "--state-gap", label: "長條提示間距", fallback: 16 },
] as const;

export const TOOLTIP_LAYOUT_FIELDS = [
  { key: "--tooltip-padding-py", label: "提示上下內距", fallback: 8 },
  { key: "--tooltip-padding-px", label: "提示左右內距", fallback: 16 },
  { key: "--tooltip-offset", label: "提示間距", fallback: 8 },
  { key: "--tooltip-max-width", label: "提示最大寬度", fallback: 256 },
] as const;

export const SHELL_LAYOUT_FIELDS = [
  { key: "--control-height", label: "控制項高度", fallback: 48 },
  { key: "--header-height", label: "Header 高度", fallback: 64 },
  { key: "--nav-width", label: "導航寬度", fallback: 256 },
  { key: "--nav-collapsed-width", label: "收合導航寬度", fallback: 64 },
  { key: "--logo-size", label: "標誌尺寸", fallback: 40 },
  { key: "--shell-gap", label: "殼層間距", fallback: 16 },
] as const;

export const GLASS_LAYOUT_FIELDS = [
  { key: "--glass-blur", label: "模糊", fallback: 32 },
] as const;

export const GLASS_TINT_FIELDS = [
  { key: "--glass-tint", label: "玻璃濃度", fallback: 0.4 },
] as const;

export const GLASS_SATURATION_FIELDS = [
  { key: "--glass-saturation", label: "飽和度", fallback: 2 },
] as const;

export const SCROLL_LAYOUT_FIELDS = [
  { key: "--scroll-size", label: "捲軸寬度", fallback: 8 },
  { key: "--scroll-inset", label: "捲軸內縮", fallback: 8 },
  { key: "--scroll-thumb-min", label: "滑塊最小長度", fallback: 32 },
  { key: "--scroll-drag-threshold", label: "拖曳門檻", fallback: 8 },
] as const;

export const DRAWER_LAYOUT_FIELDS = [
  { key: "--drawer-size", label: "抽屜尺寸", fallback: 384 },
  { key: "--drawer-gap", label: "抽屜外圈間距", fallback: 16 },
  { key: "--drawer-min-content", label: "推擠後最小內容寬", fallback: 320 },
] as const;

export const DIALOG_LAYOUT_FIELDS = [
  { key: "--dialog-size-sm", label: "小彈窗寬度", fallback: 384 },
  { key: "--dialog-size-md", label: "中彈窗寬度", fallback: 512 },
  { key: "--dialog-size-lg", label: "大彈窗寬度", fallback: 768 },
  { key: "--dialog-min-width", label: "彈窗最小寬度", fallback: 256 },
  { key: "--dialog-min-height", label: "彈窗最小高度", fallback: 160 },
  { key: "--dialog-gap", label: "彈窗外圈間距", fallback: 16 },
] as const;

export const TIME_LAYOUT_FIELDS = [
  { key: "--time-cell-size", label: "日期格尺寸", fallback: 32 },
  { key: "--time-panel-size", label: "日期面板尺寸", fallback: 272 },
  { key: "--time-padding-py", label: "選擇器上下內距", fallback: 16 },
  { key: "--time-padding-px", label: "選擇器左右內距", fallback: 16 },
  { key: "--time-gap", label: "選擇器間距", fallback: 16 },
  { key: "--time-quick-min-width", label: "快速選擇最小寬度", fallback: 64 },
  { key: "--time-panel-width", label: "時間面板寬度", fallback: 320 },
] as const;

export const LAYOUT_SIZE_FIELDS = [
  ...BUTTON_LAYOUT_FIELDS,
  ...FORM_LAYOUT_FIELDS,
  ...CARD_LAYOUT_FIELDS,
  ...TOGGLE_LAYOUT_FIELDS,
  ...STATE_LAYOUT_FIELDS,
  ...TOOLTIP_LAYOUT_FIELDS,
  ...SHELL_LAYOUT_FIELDS,
  ...GLASS_LAYOUT_FIELDS,
  ...SCROLL_LAYOUT_FIELDS,
  ...DRAWER_LAYOUT_FIELDS,
  ...DIALOG_LAYOUT_FIELDS,
  ...TIME_LAYOUT_FIELDS,
] as const;

export const TABLE_SPACE_FIELDS = [
  { key: "--table-card-padding-py", label: "表格區塊上下內距", fallback: 24 },
  { key: "--table-card-padding-px", label: "表格區塊左右內距", fallback: 24 },
  { key: "--table-radius", label: "表格內圓角", fallback: 24 },
  { key: "--table-row-height", label: "列高", fallback: 40 },
  { key: "--table-cell-px", label: "儲存格左右內距", fallback: 8 },
  { key: "--table-cell-max-width", label: "資料最大寬度", fallback: 256 },
  { key: "--table-header-gap", label: "Header 與表格間距", fallback: 4 },
  { key: "--table-footer-gap", label: "表格與 Footer 間距", fallback: 4 },
  { key: "--table-scroll-gap", label: "橫向捲軸與資料間距", fallback: 8 },
  { key: "--table-x-bar-space", label: "橫向捲軸佔位", fallback: 16 },
  { key: "--table-toolbar-gap", label: "Header 內元件間距", fallback: 16 },
  { key: "--table-search-width", label: "查詢框寬度", fallback: 160 },
  { key: "--table-search-gap", label: "查詢框與操作列間距", fallback: 8 },
  { key: "--table-control-height", label: "操作列高度", fallback: 32 },
  { key: "--table-column-menu-width", label: "欄位選單寬度", fallback: 160 },
  { key: "--table-column-menu-row-height", label: "欄位選單列高", fallback: 32 },
  { key: "--table-column-menu-padding-py", label: "欄位選單上下內距", fallback: 8 },
  { key: "--table-column-menu-padding-px", label: "欄位選單左右內距", fallback: 8 },
  { key: "--table-column-menu-max-height", label: "欄位選單最大高度", fallback: 256 },
  { key: "--table-selector-gap", label: "欄位選擇與表格間距", fallback: 16 },
  { key: "--table-selector-header-gap", label: "欄位選擇標題列間距", fallback: 16 },
  { key: "--table-selector-item-gap", label: "欄位選擇按鈕間距", fallback: 8 },
  { key: "--table-header-inner-gap", label: "欄位名稱內元件間距", fallback: 8 },
  { key: "--table-pin-size", label: "固定勾選框尺寸", fallback: 16 },
  { key: "--table-sort-index-size", label: "排序順序圓圈尺寸", fallback: 24 },
  { key: "--table-footer-inner-gap", label: "Footer 內元件間距", fallback: 16 },
  { key: "--table-page-gap", label: "頁碼列間距", fallback: 8 },
  { key: "--table-page-inset", label: "選定頁左右間距", fallback: 4 },
  { key: "--table-page-min-width", label: "頁碼最小寬度", fallback: 32 },
  { key: "--table-page-size-width", label: "筆數選單寬度", fallback: 96 },
  { key: "--table-page-size-gap", label: "筆數選單與單位間距", fallback: 8 },
  { key: "--table-action-width", label: "操作欄寬度", fallback: 88 },
  { key: "--table-action-gap", label: "操作圖示間距", fallback: 8 },
  { key: "--table-batch-right", label: "批量送出右側距離", fallback: 16 },
  { key: "--table-batch-bottom", label: "批量送出底部距離", fallback: 32 },
  { key: "--table-edit-input-min", label: "輸入編輯最小寬度", fallback: 96 },
  { key: "--table-edit-time-min", label: "時間編輯最小寬度", fallback: 128 },
  { key: "--table-edit-date-min", label: "日期編輯最小寬度", fallback: 144 },
  { key: "--table-edit-datetime-min", label: "日期時間編輯最小寬度", fallback: 224 },
] as const;

export const TABLE_VIEWPORT_FIELDS = [
  { key: "--table-viewport-rows", label: "可見列數", fallback: 10 },
] as const;

const OPACITY_KEYS = new Set<string>(GLASS_OPACITY_FIELDS.map((field) => field.key));
const SIZE_KEYS = new Set<string>(TYPE_SIZE_FIELDS.map((field) => field.key));
const SPACE_KEYS = new Set<string>(SPACE_SIZE_FIELDS.map((field) => field.key));
const RADIUS_KEYS = new Set<string>(RADIUS_SIZE_FIELDS.map((field) => field.key));
const STAT_CARD_COLUMN_KEYS = new Set<string>(STAT_CARD_COLUMN_FIELDS.map((field) => field.key));
const FORM_COLUMN_KEYS = new Set<string>(FORM_COLUMN_FIELDS.map((field) => field.key));
const STAT_CARD_PADDING_KEYS = new Set<string>(STAT_CARD_PADDING_FIELDS.map((field) => field.key));
const DRAWER_PADDING_KEYS = new Set<string>(DRAWER_PADDING_FIELDS.map((field) => field.key));
const DIALOG_PADDING_KEYS = new Set<string>(DIALOG_PADDING_FIELDS.map((field) => field.key));
const TABLE_SPACE_KEYS = new Set<string>(TABLE_SPACE_FIELDS.map((field) => field.key));
const TABLE_VIEWPORT_KEYS = new Set<string>(TABLE_VIEWPORT_FIELDS.map((field) => field.key));
const LAYOUT_SIZE_KEYS = new Set<string>(LAYOUT_SIZE_FIELDS.map((field) => field.key));
const GLASS_TINT_KEYS = new Set<string>(GLASS_TINT_FIELDS.map((field) => field.key));
const GLASS_SATURATION_KEYS = new Set<string>(GLASS_SATURATION_FIELDS.map((field) => field.key));
const SIZE_LEADING = Object.fromEntries(
  TYPE_SIZE_FIELDS.map((field) => [field.key, field.leading]),
) as Record<string, string>;

const COLOR_KEYS = [
  ...BASE_COLOR_FIELDS.map((field) => field.key),
  ...BUTTON_COLOR_FIELDS.map((field) => field.key),
  ...NAV_COLOR_FIELDS.map((field) => field.key),
  ...SCROLL_COLOR_FIELDS.map((field) => field.key),
];

export const MANAGED_TOKEN_KEYS = [
  ...COLOR_KEYS,
  ...GLASS_OPACITY_FIELDS.map((field) => field.key),
  ...TYPE_SIZE_FIELDS.flatMap((field) => [field.key, field.leading]),
  ...SPACE_SIZE_FIELDS.map((field) => field.key),
  ...RADIUS_SIZE_FIELDS.map((field) => field.key),
  ...STAT_CARD_COLUMN_FIELDS.map((field) => field.key),
  ...FORM_COLUMN_FIELDS.map((field) => field.key),
  ...STAT_CARD_PADDING_FIELDS.map((field) => field.key),
  ...DRAWER_PADDING_FIELDS.map((field) => field.key),
  ...DIALOG_PADDING_FIELDS.map((field) => field.key),
  ...TABLE_SPACE_FIELDS.map((field) => field.key),
  ...TABLE_VIEWPORT_FIELDS.map((field) => field.key),
  ...LAYOUT_SIZE_FIELDS.map((field) => field.key),
  ...GLASS_TINT_FIELDS.map((field) => field.key),
  ...GLASS_SATURATION_FIELDS.map((field) => field.key),
  ...SEMANTIC_TONES.flatMap((tone) => [
    `--${tone}-foreground`,
    `--${tone}-glass`,
    `--${tone}-glass-selected`,
  ]),
  "--ring",
  "--sidebar-primary",
  "--sidebar-ring",
  "--glass-bg",
  "--glass-bg-strong",
];

export function emptyStoredTokens(): StoredTokens {
  return { light: {}, dark: {} };
}

export function isOpacityKey(key: string): boolean {
  return OPACITY_KEYS.has(key) || GLASS_TINT_KEYS.has(key);
}

export function isLayoutPxKey(key: string): boolean {
  return LAYOUT_SIZE_KEYS.has(key);
}

export function isGlassSaturationKey(key: string): boolean {
  return GLASS_SATURATION_KEYS.has(key);
}

export function isSizeKey(key: string): boolean {
  return SIZE_KEYS.has(key);
}

export function isSpaceKey(key: string): boolean {
  return (
    SPACE_KEYS.has(key) ||
    STAT_CARD_PADDING_KEYS.has(key) ||
    DRAWER_PADDING_KEYS.has(key) ||
    DIALOG_PADDING_KEYS.has(key) ||
    TABLE_SPACE_KEYS.has(key)
  );
}

export function isTableViewportKey(key: string): boolean {
  return TABLE_VIEWPORT_KEYS.has(key);
}

export function isRadiusKey(key: string): boolean {
  return RADIUS_KEYS.has(key);
}

export function isStatCardColumnKey(key: string): boolean {
  return STAT_CARD_COLUMN_KEYS.has(key);
}

export function isFormColumnKey(key: string): boolean {
  return FORM_COLUMN_KEYS.has(key);
}

export function isLayoutSizeKey(key: string): boolean {
  return (
    isSizeKey(key) ||
    isSpaceKey(key) ||
    isRadiusKey(key) ||
    isStatCardColumnKey(key) ||
    isFormColumnKey(key) ||
    isTableViewportKey(key) ||
    isLayoutPxKey(key) ||
    isGlassSaturationKey(key)
  );
}

export function snapLayoutPx(value: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  if (fallback % 8 !== 0) return Math.max(0, Math.round(value));
  return Math.max(0, Math.round(value / 8) * 8);
}

export function snapGlassSaturation(value: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.max(0, Math.round(value * 10) / 10);
}

export function snapTableSpace(value: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.max(0, Math.round(value));
}

export function snapTableViewportRows(value: number): number {
  if (!Number.isFinite(value)) return TABLE_VIEWPORT_FIELDS[0].fallback;
  return Math.max(1, Math.round(value));
}

export function snapTypeSize(value: number): number {
  return TYPE_SIZE_OPTIONS.reduce((best, option) =>
    Math.abs(option - value) < Math.abs(best - value) ? option : best,
  );
}

export function snapSpaceSize(value: number): number {
  return SPACE_SIZE_OPTIONS.reduce((best, option) =>
    Math.abs(option - value) < Math.abs(best - value) ? option : best,
  );
}

export function snapRadiusSize(value: number): number {
  return RADIUS_SIZE_OPTIONS.reduce((best, option) =>
    Math.abs(option - value) < Math.abs(best - value) ? option : best,
  );
}

export function snapStatCardColumns(value: number): number {
  return STAT_CARD_COLUMN_OPTIONS.reduce((best, option) =>
    Math.abs(option - value) < Math.abs(best - value) ? option : best,
  );
}

export function snapFormColumns(value: number): number {
  if (!Number.isFinite(value)) return FORM_COLUMN_FIELDS[0].fallback;
  return Math.max(1, Math.round(value));
}

export function readStatCardColumns(): number {
  const value = Number.parseFloat(readCssValue("--stat-card-columns"));
  const fallback = STAT_CARD_COLUMN_FIELDS[0].fallback;
  return Number.isNaN(value) ? fallback : snapStatCardColumns(value);
}

export function readCssValue(key: string): string {
  if (typeof document === "undefined") return "";
  return getComputedStyle(document.documentElement).getPropertyValue(key).trim();
}

export function readEditorValue(key: string): string {
  const raw = readCssValue(key);
  if (isOpacityKey(key)) {
    const value = Number.parseFloat(raw);
    return Number.isNaN(value) ? (key === "--glass-tint" ? "0.4" : "0.256") : String(clamp01(value));
  }
  if (isSizeKey(key)) {
    const value = Number.parseFloat(raw);
    const fallback = TYPE_SIZE_FIELDS.find((field) => field.key === key)?.fallback ?? 16;
    return String(Number.isNaN(value) ? fallback : snapTypeSize(value));
  }
  if (isSpaceKey(key)) {
    const value = Number.parseFloat(raw);
    const fallback =
      SPACE_SIZE_FIELDS.find((field) => field.key === key)?.fallback ??
      STAT_CARD_PADDING_FIELDS.find((field) => field.key === key)?.fallback ??
      DRAWER_PADDING_FIELDS.find((field) => field.key === key)?.fallback ??
      DIALOG_PADDING_FIELDS.find((field) => field.key === key)?.fallback ??
      TABLE_SPACE_FIELDS.find((field) => field.key === key)?.fallback ??
      16;
    if (TABLE_SPACE_KEYS.has(key)) {
      return String(Number.isNaN(value) ? fallback : snapTableSpace(value, fallback));
    }
    return String(Number.isNaN(value) ? fallback : snapSpaceSize(value));
  }
  if (isRadiusKey(key)) {
    const value = Number.parseFloat(raw);
    const fallback = RADIUS_SIZE_FIELDS.find((field) => field.key === key)?.fallback ?? 24;
    return String(Number.isNaN(value) ? fallback : snapRadiusSize(value));
  }
  if (isStatCardColumnKey(key)) {
    const value = Number.parseFloat(raw);
    const fallback = STAT_CARD_COLUMN_FIELDS.find((field) => field.key === key)?.fallback ?? 3;
    return String(Number.isNaN(value) ? fallback : snapStatCardColumns(value));
  }
  if (isFormColumnKey(key)) {
    const value = Number.parseFloat(raw);
    const fallback = FORM_COLUMN_FIELDS.find((field) => field.key === key)?.fallback ?? 2;
    return String(Number.isNaN(value) ? fallback : snapFormColumns(value));
  }
  if (isTableViewportKey(key)) {
    const value = Number.parseFloat(raw);
    const fallback = TABLE_VIEWPORT_FIELDS.find((field) => field.key === key)?.fallback ?? 10;
    return String(Number.isNaN(value) ? fallback : snapTableViewportRows(value));
  }
  if (isLayoutPxKey(key)) {
    const value = Number.parseFloat(raw);
    const fallback = LAYOUT_SIZE_FIELDS.find((field) => field.key === key)?.fallback ?? 16;
    return String(Number.isNaN(value) ? fallback : snapLayoutPx(value, fallback));
  }
  if (isGlassSaturationKey(key)) {
    const value = Number.parseFloat(raw);
    const fallback = GLASS_SATURATION_FIELDS.find((field) => field.key === key)?.fallback ?? 2;
    return String(Number.isNaN(value) ? fallback : snapGlassSaturation(value, fallback));
  }
  if (key === "--glass-rgb") {
    return rgbTripletToHex(raw);
  }
  return cssColorToHex(raw);
}

export function readEditorAlpha(key: string): number {
  return cssColorAlpha(readCssValue(key), 1);
}

function glassOpacity(tokens: TokenMap, key: string, fallback: number): number {
  const value = Number.parseFloat(tokens[key] ?? readCssValue(key));
  return Number.isNaN(value) ? fallback : clamp01(value);
}

function colorHex(tokens: TokenMap, key: string): string {
  const raw = tokens[key] ?? readCssValue(key);
  if (key === "--glass-rgb") return rgbTripletToHex(raw, cssColorToHex(raw));
  return cssColorToHex(raw);
}

export function deriveTokens(
  tokens: TokenMap,
  theme: ThemeName,
  complete = false,
): TokenMap {
  const source = complete ? { ...snapshotThemeTokens(), ...tokens } : tokens;
  const next: TokenMap = { ...source };
  const toneOpacity = glassOpacity(source, "--glass-opacity-tone", theme === "dark" ? 0.32 : 0.48);
  const selectedOpacity = glassOpacity(
    source,
    "--glass-opacity-selected",
    theme === "dark" ? 0.72 : 0.56,
  );
  const shellOpacity = glassOpacity(
    source,
    "--glass-opacity-shell",
    theme === "dark" ? 0.56 : 0.256,
  );
  const toneGlassChanged =
    complete || "--glass-opacity-tone" in tokens || "--glass-opacity-selected" in tokens;

  for (const tone of SEMANTIC_TONES) {
    const colorKey = `--${tone}`;
    if (!complete && !(colorKey in tokens) && !toneGlassChanged) continue;
    const hex = colorHex(source, colorKey);
    next[colorKey] = hex;
    if (colorKey in tokens && !complete) {
      next[`--${tone}-foreground`] = contrastForeground(hex);
    } else if (complete) {
      next[`--${tone}-foreground`] =
        source[`--${tone}-foreground`] || readCssValue(`--${tone}-foreground`) || contrastForeground(hex);
    }
    next[`--${tone}-glass`] = withAlpha(hex, toneOpacity);
    next[`--${tone}-glass-selected`] = withAlpha(hex, selectedOpacity);
  }

  if (complete || "--primary" in tokens) {
    const primary = colorHex(source, "--primary");
    next["--primary"] = primary;
    next["--ring"] = primary;
    next["--sidebar-primary"] = primary;
    next["--sidebar-ring"] = primary;
  }

  if (complete || "--glass-rgb" in tokens || "--glass-opacity-shell" in tokens) {
    const glassHex = colorHex(source, "--glass-rgb");
    next["--glass-rgb"] = hexToRgbTriplet(glassHex);
    next["--glass-bg"] = withAlpha(glassHex, shellOpacity);
    next["--glass-bg-strong"] = withAlpha(glassHex, clamp01(shellOpacity + 0.08));
  }

  for (const field of [...NAV_COLOR_FIELDS, ...SCROLL_COLOR_FIELDS]) {
    if (!complete && !(field.key in tokens)) continue;
    const raw = source[field.key] ?? readCssValue(field.key);
    next[field.key] = withAlpha(cssColorToHex(raw), cssColorAlpha(raw, 1));
  }

  for (const field of BASE_COLOR_FIELDS) {
    if (!complete && !(field.key in tokens)) continue;
    if (field.key === "--glass-rgb") continue;
    if (field.key === "--glass-focus" || field.key === "--glass-indicator") {
      const raw = source[field.key] ?? readCssValue(field.key);
      next[field.key] = withAlpha(cssColorToHex(raw), cssColorAlpha(raw, 0.8));
      continue;
    }
    next[field.key] = colorHex(source, field.key);
  }

  if (complete || "--destructive" in tokens) {
    next["--destructive"] = colorHex(source, "--destructive");
  }

  for (const field of TYPE_SIZE_FIELDS) {
    if (!complete && !(field.key in tokens)) continue;
    const size = snapTypeSize(
      Number.parseFloat(source[field.key] ?? readCssValue(field.key)) || field.fallback,
    );
    next[field.key] = `${size}px`;
    next[field.leading] = `${size + 8}px`;
  }

  for (const field of SPACE_SIZE_FIELDS) {
    if (!complete && !(field.key in tokens)) continue;
    const size = snapSpaceSize(
      Number.parseFloat(source[field.key] ?? readCssValue(field.key)) || field.fallback,
    );
    next[field.key] = `${size}px`;
  }

  for (const field of RADIUS_SIZE_FIELDS) {
    if (!complete && !(field.key in tokens)) continue;
    const size = snapRadiusSize(
      Number.parseFloat(source[field.key] ?? readCssValue(field.key)) || field.fallback,
    );
    next[field.key] = `${size}px`;
  }

  for (const field of STAT_CARD_COLUMN_FIELDS) {
    if (!complete && !(field.key in tokens)) continue;
    const columns = snapStatCardColumns(
      Number.parseFloat(source[field.key] ?? readCssValue(field.key)) || field.fallback,
    );
    next[field.key] = String(columns);
  }

  for (const field of FORM_COLUMN_FIELDS) {
    if (!complete && !(field.key in tokens)) continue;
    const columns = snapFormColumns(
      Number.parseFloat(source[field.key] ?? readCssValue(field.key)) || field.fallback,
    );
    next[field.key] = String(columns);
  }

  for (const field of STAT_CARD_PADDING_FIELDS) {
    if (!complete && !(field.key in tokens)) continue;
    const size = snapSpaceSize(
      Number.parseFloat(source[field.key] ?? readCssValue(field.key)) || field.fallback,
    );
    next[field.key] = `${size}px`;
  }

  for (const field of DRAWER_PADDING_FIELDS) {
    if (!complete && !(field.key in tokens)) continue;
    const size = snapSpaceSize(
      Number.parseFloat(source[field.key] ?? readCssValue(field.key)) || field.fallback,
    );
    next[field.key] = `${size}px`;
  }

  for (const field of DIALOG_PADDING_FIELDS) {
    if (!complete && !(field.key in tokens)) continue;
    const size = snapSpaceSize(
      Number.parseFloat(source[field.key] ?? readCssValue(field.key)) || field.fallback,
    );
    next[field.key] = `${size}px`;
  }

  for (const field of TABLE_SPACE_FIELDS) {
    if (!complete && !(field.key in tokens)) continue;
    const size = snapTableSpace(
      Number.parseFloat(source[field.key] ?? readCssValue(field.key)),
      field.fallback,
    );
    next[field.key] = `${size}px`;
  }

  for (const field of TABLE_VIEWPORT_FIELDS) {
    if (!complete && !(field.key in tokens)) continue;
    const rows = snapTableViewportRows(
      Number.parseFloat(source[field.key] ?? readCssValue(field.key)) || field.fallback,
    );
    next[field.key] = String(rows);
  }

  for (const field of LAYOUT_SIZE_FIELDS) {
    if (!complete && !(field.key in tokens)) continue;
    const size = snapLayoutPx(
      Number.parseFloat(source[field.key] ?? readCssValue(field.key)),
      field.fallback,
    );
    next[field.key] = `${size}px`;
  }

  for (const field of GLASS_TINT_FIELDS) {
    if (!complete && !(field.key in tokens)) continue;
    const value = Number.parseFloat(source[field.key] ?? readCssValue(field.key));
    next[field.key] = String(Number.isNaN(value) ? field.fallback : clamp01(value));
  }

  for (const field of GLASS_SATURATION_FIELDS) {
    if (!complete && !(field.key in tokens)) continue;
    const value = snapGlassSaturation(
      Number.parseFloat(source[field.key] ?? readCssValue(field.key)),
      field.fallback,
    );
    next[field.key] = String(value);
  }

  return next;
}

export function applyTokenMap(tokens: TokenMap) {
  const root = document.documentElement;
  for (const [key, value] of Object.entries(tokens)) {
    root.style.setProperty(key, value);
  }
}

export function clearAppliedTokens() {
  const root = document.documentElement;
  for (const key of MANAGED_TOKEN_KEYS) {
    root.style.removeProperty(key);
  }
}

export function getStoredTokens(): StoredTokens {
  try {
    const raw = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!raw) return emptyStoredTokens();
    const parsed = JSON.parse(raw) as Partial<StoredTokens>;
    return {
      light: parsed.light && typeof parsed.light === "object" ? parsed.light : {},
      dark: parsed.dark && typeof parsed.dark === "object" ? parsed.dark : {},
    };
  } catch {
    return emptyStoredTokens();
  }
}

export function persistTokens(tokens: StoredTokens) {
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokens));
  } catch {
    // Ignore storage failures and still apply tokens for this session.
  }
}

export function snapshotThemeTokens(): TokenMap {
  const snapshot: TokenMap = {};
  for (const key of COLOR_KEYS) {
    snapshot[key] = readCssValue(key);
  }
  for (const field of GLASS_OPACITY_FIELDS) {
    snapshot[field.key] = readCssValue(field.key);
  }
  for (const field of TYPE_SIZE_FIELDS) {
    snapshot[field.key] = readCssValue(field.key);
    snapshot[field.leading] = readCssValue(field.leading);
  }
  for (const field of SPACE_SIZE_FIELDS) {
    snapshot[field.key] = readCssValue(field.key);
  }
  for (const field of RADIUS_SIZE_FIELDS) {
    snapshot[field.key] = readCssValue(field.key);
  }
  for (const field of STAT_CARD_COLUMN_FIELDS) {
    snapshot[field.key] = readCssValue(field.key);
  }
  for (const field of FORM_COLUMN_FIELDS) {
    snapshot[field.key] = readCssValue(field.key);
  }
  for (const field of STAT_CARD_PADDING_FIELDS) {
    snapshot[field.key] = readCssValue(field.key);
  }
  for (const field of DRAWER_PADDING_FIELDS) {
    snapshot[field.key] = readCssValue(field.key);
  }
  for (const field of DIALOG_PADDING_FIELDS) {
    snapshot[field.key] = readCssValue(field.key);
  }
  for (const field of TABLE_SPACE_FIELDS) {
    snapshot[field.key] = readCssValue(field.key);
  }
  for (const field of TABLE_VIEWPORT_FIELDS) {
    snapshot[field.key] = readCssValue(field.key);
  }
  for (const field of LAYOUT_SIZE_FIELDS) {
    snapshot[field.key] = readCssValue(field.key);
  }
  for (const field of GLASS_TINT_FIELDS) {
    snapshot[field.key] = readCssValue(field.key);
  }
  for (const field of GLASS_SATURATION_FIELDS) {
    snapshot[field.key] = readCssValue(field.key);
  }
  for (const tone of SEMANTIC_TONES) {
    snapshot[`--${tone}-foreground`] = readCssValue(`--${tone}-foreground`);
  }
  return snapshot;
}

export function captureThemeDefaults(): StoredTokens {
  const root = document.documentElement;
  const currentDark = root.classList.contains("dark");
  const previous = root.getAttribute("style");

  clearAppliedTokens();
  root.classList.remove("dark");
  const light = snapshotThemeTokens();
  root.classList.add("dark");
  const dark = snapshotThemeTokens();

  root.classList.toggle("dark", currentDark);
  if (previous) root.setAttribute("style", previous);
  else root.removeAttribute("style");

  return { light, dark };
}

export function dependentTokenKeys(key: string): string[] {
  if (SIZE_LEADING[key]) return [SIZE_LEADING[key]];
  const tone = SEMANTIC_TONES.find((item) => `--${item}` === key);
  const keys = tone ? [`--${tone}-foreground`, `--${tone}-glass`, `--${tone}-glass-selected`] : [];
  if (key === "--primary") keys.push("--ring", "--sidebar-primary", "--sidebar-ring");
  if (key === "--glass-rgb" || key === "--glass-opacity-shell") keys.push("--glass-bg", "--glass-bg-strong");
  return keys;
}

export function removeToken(current: TokenMap, key: string, defaults: TokenMap = {}): TokenMap {
  const next = { ...current };
  const drop = (target: string) => {
    delete next[target];
    for (const dependent of dependentTokenKeys(target)) delete next[dependent];
  };
  drop(key);
  if (key === "--glass-opacity-tone" || key === "--glass-opacity-selected") {
    for (const tone of SEMANTIC_TONES) {
      const colorKey = `--${tone}`;
      if (defaults[colorKey] && !isTokenModified(next, defaults, colorKey)) drop(colorKey);
      delete next[`--${tone}-glass`];
      delete next[`--${tone}-glass-selected`];
    }
  }
  if (key === "--glass-opacity-shell" && defaults["--glass-rgb"] && !isTokenModified(next, defaults, "--glass-rgb")) {
    drop("--glass-rgb");
  }
  return next;
}

export function isTokenModified(current: TokenMap, defaults: TokenMap, key: string): boolean {
  const value = current[key];
  if (value === undefined) return false;
  const fallback = defaults[key];
  if (!fallback) return true;
  if (value === fallback) return false;
  if (isLayoutSizeKey(key) || isOpacityKey(key)) {
    return Number.parseFloat(value) !== Number.parseFloat(fallback);
  }
  if (key === "--glass-rgb") {
    return rgbTripletToHex(value, cssColorToHex(value)) !== rgbTripletToHex(fallback, cssColorToHex(fallback));
  }
  return (
    cssColorToHex(value) !== cssColorToHex(fallback) ||
    Math.abs(cssColorAlpha(value, 1) - cssColorAlpha(fallback, 1)) > 0.001
  );
}

export function exportTokenCss(
  stored: StoredTokens,
  defaults: StoredTokens,
  keys?: readonly string[],
): string {
  const scope = keys ? new Set(keys.flatMap((key) => [key, ...dependentTokenKeys(key)])) : undefined;
  const light = deriveTokens(
    Object.keys(stored.light).length ? { ...defaults.light, ...stored.light } : defaults.light,
    "light",
    true,
  );
  const dark = deriveTokens(
    Object.keys(stored.dark).length ? { ...defaults.dark, ...stored.dark } : defaults.dark,
    "dark",
    true,
  );

  return [
    "/* 把這段參數貼給我，即可設成預設 */",
    formatBlock(":root", light, scope),
    "",
    formatBlock(".dark", dark, scope),
  ].join("\n");
}

function formatBlock(selector: string, tokens: TokenMap, scope?: Set<string>): string {
  const lines = MANAGED_TOKEN_KEYS.filter((key) => tokens[key] && (!scope || scope.has(key))).map(
    (key) => `  ${key}: ${tokens[key]};`,
  );
  return `${selector} {\n${lines.join("\n")}\n}`;
}

export function patchToken(
  current: TokenMap,
  key: string,
  value: string,
  theme: ThemeName,
): TokenMap {
  if (isSizeKey(key)) {
    const size = snapTypeSize(Number.parseFloat(value));
    return {
      ...current,
      [key]: `${size}px`,
      [SIZE_LEADING[key]]: `${size + 8}px`,
    };
  }
  if (isSpaceKey(key)) {
    if (TABLE_SPACE_KEYS.has(key)) {
      const fallback = TABLE_SPACE_FIELDS.find((field) => field.key === key)?.fallback ?? 16;
      const size = snapTableSpace(Number.parseFloat(value), fallback);
      return {
        ...current,
        [key]: `${size}px`,
      };
    }
    const size = snapSpaceSize(Number.parseFloat(value));
    return {
      ...current,
      [key]: `${size}px`,
    };
  }
  if (isRadiusKey(key)) {
    const size = snapRadiusSize(Number.parseFloat(value));
    return {
      ...current,
      [key]: `${size}px`,
    };
  }
  if (isStatCardColumnKey(key)) {
    const columns = snapStatCardColumns(Number.parseFloat(value));
    return {
      ...current,
      [key]: String(columns),
    };
  }
  if (isFormColumnKey(key)) {
    const columns = snapFormColumns(Number.parseFloat(value));
    return {
      ...current,
      [key]: String(columns),
    };
  }
  if (isTableViewportKey(key)) {
    const rows = snapTableViewportRows(Number.parseFloat(value));
    return {
      ...current,
      [key]: String(rows),
    };
  }
  if (isLayoutPxKey(key)) {
    const fallback = LAYOUT_SIZE_FIELDS.find((field) => field.key === key)?.fallback ?? 16;
    const size = snapLayoutPx(Number.parseFloat(value), fallback);
    return {
      ...current,
      [key]: `${size}px`,
    };
  }
  if (isGlassSaturationKey(key)) {
    const fallback = GLASS_SATURATION_FIELDS.find((field) => field.key === key)?.fallback ?? 2;
    return {
      ...current,
      [key]: String(snapGlassSaturation(Number.parseFloat(value), fallback)),
    };
  }
  if (isOpacityKey(key)) {
    return {
      ...current,
      [key]: String(clamp01(Number.parseFloat(value))),
    };
  }
  const next = { ...current, [key]: value };
  if (NAV_COLOR_FIELDS.some((field) => field.key === key) || SCROLL_COLOR_FIELDS.some((field) => field.key === key)) {
    const previous = current[key] ?? readCssValue(key);
    next[key] = withAlpha(cssColorToHex(value), cssColorAlpha(previous, 1));
  }
  if (key === "--glass-focus" || key === "--glass-indicator") {
    const previous = current[key] ?? readCssValue(key);
    next[key] = withAlpha(cssColorToHex(value), cssColorAlpha(previous, 0.8));
  }
  return deriveTokens(next, theme);
}

export function patchAlpha(current: TokenMap, key: string, alpha: number, theme: ThemeName): TokenMap {
  const previous = current[key] ?? readCssValue(key);
  const next = {
    ...current,
    [key]: withAlpha(cssColorToHex(previous), clamp01(alpha)),
  };
  return deriveTokens(next, theme);
}
