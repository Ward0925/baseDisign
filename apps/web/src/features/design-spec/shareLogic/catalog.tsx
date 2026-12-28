import { lazySpecPreview } from "./lazy-preview";
import {
  BUTTON_TOKEN_PARAMS,
  CARD_TOKEN_PARAMS,
  COLOR_TOKEN_PARAMS,
  DIALOG_TOKEN_PARAMS,
  DRAWER_TOKEN_PARAMS,
  FORM_TOKEN_PARAMS,
  GLASS_TOKEN_PARAMS,
  HEADER_TOKEN_PARAMS,
  RADIUS_TOKEN_PARAMS,
  SCROLL_TOKEN_PARAMS,
  SPACING_TOKEN_PARAMS,
  TOOLTIP_TOKEN_PARAMS,
  TABLE_TOKEN_PARAMS,
  TIME_TOKEN_PARAMS,
  TOGGLE_TOKEN_PARAMS,
} from "./spec-token-params";
import type { DesignSpec } from "./types";

export const DESIGN_SPECS: DesignSpec[] = [
  {
    id: "design-colors",
    path: "/design-spec/colors",
    title: "配色",
    eyebrow: "Design",
    description: "乾淨莫蘭迪色系的基礎色、操作語意、回饋狀態、流程狀態與玻璃色，全部走 CSS 權杖。",
    usage: [
      "只提供淺色與深色，主題寫入 localStorage 的 basedesign-theme。",
      "頁面背景預設為 wallpaper.jpg，也可改成上傳圖片或純色。",
      "配色、按鈕色、玻璃透明度、導航聚焦色、捲軸色、間距、字級與圓角，直接在對應的設計規範頁調整。",
      "預覽呈現標題右側的「調適」會開啟右側抽屜，每筆參數都有名稱、輸入框與還原圖示。",
      "調適抽屜最下方可複製該模組的元件參數，用來設定預設。",
      "整體使用乾淨的莫蘭迪低彩度，玻璃與中性色保持高明度冷灰。",
      "文字、主色使用 index.css 的變數，不要在頁面寫死色碼。",
      "操作語意：新增、編輯、更新、刪除、查詢、篩選。",
      "回饋狀態：提示、警告、錯誤、成功、失敗。",
      "流程狀態：執行中、待處理、啟用、停用、草稿、取消。",
      "語意色用在圖示、文字與玻璃底，不要把整張卡片或按鈕塗成實心色塊。",
      "選中玻璃使用 --*-glass-selected，比未選中更濃，但仍保持透明。深色主題的選中玻璃濃度更高。",
      "玻璃色走 --glass-rgb、--glass-focus、--glass-indicator。",
      "淺色玻璃偏霧白冷灰，深色玻璃偏深藍灰；聚焦後仍保持透明。",
    ],
    imports: ['權杖來源：apps/web/src/index.css'],
    example: `<p className="text-success">成功</p>
<p className="text-running">執行中</p>
<p className="text-failure">失敗</p>`,
    usageParams: [],
    designParams: COLOR_TOKEN_PARAMS,
    preview: lazySpecPreview(() => import("../ColorPreview"), "ColorPreview"),
  },
  {
    id: "design-buttons",
    path: "/design-spec/buttons",
    title: "按鈕",
    eyebrow: "Design",
    description: "畫面可見按鈕使用 GlassButton。文字按鈕必須是 capsule。可套用語意配色，可點擊切換選中，並支援多選。",
    usage: [
      "文字按鈕使用 variant=\"capsule\"，圓角為高度一半。",
      "按鈕內文字不換行。",
      "只有圖示的按鈕使用預設 variant=\"icon\"。",
      "尺寸使用 size=\"sm\" | \"md\" | \"lg\"，分別為 32、48、56，預設 md。",
      "操作、回饋、流程按鈕使用 tone，文字與玻璃底走對應語意色。",
      "執行中的圖示使用旋轉效果。",
      "可選取按鈕使用 selected，並在點擊時切換。",
      "選中後仍是色玻璃，底色改用 --*-glass-selected，文字維持語意色，外框維持玻璃高光。深色主題的選中玻璃更濃，降低透明度。",
      "不要把選中按鈕做成實心填充，也不要改用前景色文字或深色語意色描邊。",
      "多選時每個按鈕各自切換 selected，全選寫入全部，取消清空。",
      "頁首主操作放在 PageHeader 的 actions。",
      "不要改用 shadcn 的 button.tsx 當主視覺。",
    ],
    imports: ['import { GlassButton } from "@/components/ui";'],
    example: `<GlassButton variant="capsule" tone="query" selected={selected} onClick={() => setSelected((value) => !value)}>
  查詢
</GlassButton>
<GlassButton variant="capsule" tone="delete">刪除</GlassButton>
<GlassButton variant="capsule" onClick={() => setSelectedAll(true)}>全選</GlassButton>
<GlassButton variant="capsule" tone="cancelled" onClick={() => setSelectedAll(false)}>取消</GlassButton>`,
    usageParams: [
      {
        name: "variant",
        type: '"icon" | "capsule"',
        defaultValue: '"icon"',
        description: "文字按鈕必須改成 capsule。",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        defaultValue: '"md"',
        description: "小 32、中 48、大 56。未指定時使用中。",
      },
      {
        name: "tone",
        type: '"create" | "edit" | "update" | "delete" | "query" | "filter" | "info" | "warning" | "error" | "success" | "failure" | "running" | "pending" | "active" | "disabled" | "draft" | "cancelled"',
        defaultValue: "無",
        description: "語意配色。文字與透明玻璃底使用對應權杖。",
      },
      {
        name: "selected",
        type: "boolean",
        defaultValue: "false",
        description: "選中狀態。保持色玻璃，底色改用 --*-glass-selected，文字維持語意色。多選時每個按鈕各自控制。",
      },
      {
        name: "tint",
        type: "number",
        defaultValue: "0.4",
        description: "玻璃濃度，範圍 0 到 1。",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "停用後不可點擊。",
      },
      {
        name: "type",
        type: '"button" | "submit" | "reset"',
        defaultValue: '"button"',
        description: "表單送出時設為 submit。",
      },
    ],
    designParams: BUTTON_TOKEN_PARAMS,
    preview: lazySpecPreview(() => import("../ButtonPreview"), "ButtonPreview"),
  },
  {
    id: "design-forms",
    path: "/design-spec/forms",
    title: "表單",
    eyebrow: "Design",
    description: "頁面表單使用玻璃欄位。文字、數字、下拉、備註、查詢與新增區塊都走同一套標籤、提示與錯誤。",
    usage: [
      "表單放在 GlassCard 或 FormSection 內，欄位間距 16。",
      "文字輸入使用 TextField。數字輸入使用 NumberField，可輸入任意數字。備註使用 TextAreaField。",
      "下拉選單使用 SelectField。searchable 可查詢，multiple 可複選。選項間距走 --select-option-gap。選項高度、左右內距、圓角、圖示間距與圖示尺寸可在本頁調適。選項內選中色塊高度走 --select-option-selected-height。複選後欄位內的已選色塊高度走 --select-chip-height。",
      "查詢框使用 SearchField。submit 預設 true，submitLabel 可改送出按鈕名稱。submit 為 false 時輸入後立即查詢。有內容時，查詢框內右側顯示清除按鈕。",
      "label 放在欄位上方。required 顯示必填，optional 顯示選填。有錯誤時顯示 error，並隱藏 hint。",
      "新增區塊使用 FormSection，包含 title、各式元件與 footer。每列欄位數可直接輸入數字，超過或畫面變窄時自動換列。",
      "備註與查詢預設佔滿一列。其他欄位可用 span=\"full\" 佔滿一列。",
      "送出按鈕使用 GlassButton type=\"submit\" variant=\"capsule\"。",
      "輸入高度 48。備註高度至少 96。圓角隨短邊與面積縮放，預設高度下為 16。聚焦後仍透明並出現色玻璃外框。",
    ],
    imports: ['import { TextField, NumberField, SelectField, TextAreaField, SearchField, FormSection } from "@/components/ui";'],
    example: `<FormSection title="建立資料" columns={2} footer={<GlassButton type="submit" variant="capsule">建立</GlassButton>}>
  <TextField label="名稱" name="name" required error={fieldError} />
  <NumberField label="數量" name="count" min={0} step={1} />
  <SelectField label="狀態" name="status" options={options} />
  <SelectField label="標籤" name="tags" multiple searchable options={tags} />
  <TextAreaField label="備註" name="remark" optional />
  <SearchField label="查詢" submitLabel="查詢" />
</FormSection>`,
    usageParams: [
      {
        name: "label",
        type: "string",
        defaultValue: "必填",
        description: "欄位標籤，放在輸入上方。",
      },
      {
        name: "hint",
        type: "string",
        defaultValue: "無",
        description: "沒有錯誤時顯示的說明。",
      },
      {
        name: "error",
        type: "string",
        defaultValue: "無",
        description: "有值時改顯示錯誤，並標示 aria-invalid。",
      },
      {
        name: "required",
        type: "boolean",
        defaultValue: "false",
        description: "為 true 時在 label 旁顯示必填。",
      },
      {
        name: "optional",
        type: "boolean",
        defaultValue: "false",
        description: "未標 required 時，可在 label 旁顯示選填。",
      },
      {
        name: "searchable",
        type: "boolean",
        defaultValue: "false",
        description: "SelectField 展開後可輸入關鍵字篩選選項。",
      },
      {
        name: "multiple",
        type: "boolean",
        defaultValue: "false",
        description: "SelectField 可複選。已選項目顯示在欄位內。",
      },
      {
        name: "submit",
        type: "boolean",
        defaultValue: "true",
        description: "SearchField 是否顯示送出按鈕。false 時輸入後立即查詢。",
      },
      {
        name: "submitLabel",
        type: "string",
        defaultValue: '"查詢"',
        description: "SearchField 送出按鈕名稱。",
      },
      {
        name: "title",
        type: "string",
        defaultValue: "必填",
        description: "FormSection 的區塊標題。",
      },
      {
        name: "footer",
        type: "ReactNode",
        defaultValue: "無",
        description: "FormSection 底部操作，預設靠右。",
      },
      {
        name: "columns",
        type: "number",
        defaultValue: "--form-columns",
        description: "FormSection 一列最多幾個欄位。可直接輸入正整數。未指定時走 --form-columns，預設 2。超過或畫面變窄時自動換列。",
      },
      {
        name: "span",
        type: '"full"',
        defaultValue: "無",
        description: "欄位佔滿一列。TextAreaField 與 SearchField 預設為 full。",
      },
      {
        name: "GlassInput.size",
        type: '"sm" | "md"',
        defaultValue: '"md"',
        description: "輸入高度。sm 走 --input-height-sm，md 走 --input-height。",
      },
      {
        name: "GlassInput.tint",
        type: "number",
        defaultValue: "--glass-tint",
        description: "輸入玻璃濃度。未指定時走 --glass-tint。",
      },
      {
        name: "SelectField.placeholder",
        type: "string",
        defaultValue: "無",
        description: "尚未選擇時的提示文字。",
      },
      {
        name: "NumberField.min / max / step",
        type: "number",
        defaultValue: "無",
        description: "數字欄位的最小值、最大值與步進。",
      },
      {
        name: "TextAreaField.rows",
        type: "number",
        defaultValue: "4",
        description: "備註列數。實際高度至少為 --textarea-min-height。",
      },
      {
        name: "FormSection.description",
        type: "string",
        defaultValue: "無",
        description: "新增區塊標題下方的說明。",
      },
      {
        name: "FormSection.footerAlign",
        type: '"left" | "right"',
        defaultValue: '"right"',
        description: "新增區塊底部操作對齊。",
      },
    ],
    designParams: FORM_TOKEN_PARAMS,
    preview: lazySpecPreview(() => import("../FormPreview"), "FormPreview"),
  },
  {
    id: "design-cards",
    path: "/design-spec/cards",
    title: "卡片",
    eyebrow: "Design",
    description: "內容區塊使用 GlassCard，上下與左右內距 16。圓角隨短邊與面積縮放。總覽指標使用統計小卡。",
    usage: [
      "一張卡片承載一段完整內容，例如表單、列表項目或說明。",
      "標題用 GlassCardTitle，說明用 GlassCardDescription。",
      "內容區左右滿版，不自備 X / Y 捲軸。",
      "卡片使用 panel 玻璃。深色主題時濃度較高，降低背景透視。",
      "總覽指標使用 StatCard。有 hint 時標籤與說明在左，數值在右並垂直置中。未提供 hint 時標籤在上、數值在下。",
      "統計小卡用 StatCardGrid 排列。每列張數與內距可在本頁調整，超過時自動換列。",
      "統計小卡可套用語意色，數值走對應權杖，卡片本身保持色玻璃。",
      "不要改成實心白卡片。",
    ],
    imports: ['import { GlassCard, GlassCardHeader, GlassCardTitle, GlassCardDescription, GlassCardContent, GlassCardFooter, StatCard, StatCardGrid } from "@/components/ui";'],
    example: `<GlassCard>
  <GlassCardHeader>
    <GlassCardTitle>服務健康</GlassCardTitle>
    <GlassCardDescription>前端只透過 HTTP 讀取狀態。</GlassCardDescription>
  </GlassCardHeader>
</GlassCard>

<StatCardGrid>
  <StatCard label="系統狀態" value="正常" hint="API 已連線" />
  <StatCard label="Rust 核心" value="0.1.0" />
</StatCardGrid>`,
    usageParams: [
      {
        name: "tint",
        type: "number",
        defaultValue: "0.4",
        description: "玻璃濃度。",
      },
      {
        name: "className",
        type: "string",
        defaultValue: "無",
        description: "只補版面，不重寫玻璃外觀。",
      },
      {
        name: "StatCard.label",
        type: "string",
        defaultValue: "必填",
        description: "指標名稱。",
      },
      {
        name: "StatCard.value",
        type: "string",
        defaultValue: "必填",
        description: "指標數字，使用 text-metric。有 hint 時在右側垂直置中；未提供 hint 時排在標籤下方。",
      },
      {
        name: "StatCard.hint",
        type: "string",
        defaultValue: "無",
        description: "補充說明。未提供時改為標籤在上、數值在下。",
      },
      {
        name: "StatCard.tone",
        type: '"create" | "edit" | "update" | "delete" | "query" | "filter" | "info" | "warning" | "error" | "success" | "failure" | "running" | "pending" | "active" | "disabled" | "draft" | "cancelled"',
        defaultValue: "無",
        description: "語意配色。數值走對應權杖，卡片保持色玻璃。",
      },
      {
        name: "GlassCard.contentClassName",
        type: "string",
        defaultValue: "px-[var(--card-padding-px)] py-[var(--card-padding-py)]",
        description: "卡片內容區排版。未指定時使用 --card-padding-px 與 --card-padding-py。",
      },
      {
        name: "StatCard.className",
        type: "string",
        defaultValue: "無",
        description: "統計小卡外層 class。",
      },
    ],
    designParams: CARD_TOKEN_PARAMS,
    preview: lazySpecPreview(() => import("../CardPreview"), "CardPreview"),
  },
  {
    id: "design-toggles",
    path: "/design-spec/toggles",
    title: "切換",
    eyebrow: "Design",
    description: "分段切換使用 GlassToggleGroup。淺色與深色在主題抽屜內切換，指示色在本頁調整。",
    usage: [
      "同一組選項互斥時使用 GlassToggleGroup。",
      "按鈕內文字不換行。",
      "外框維持原本尺寸，選中指示器貼齊內部按鈕高度。",
      "Header 使用「主題」按鈕開啟抽屜，淺色 / 深色在抽屜內用 ThemeToggle。",
      "選中指示器使用 --glass-indicator，預設為 #ffffff。",
    ],
    imports: [
      'import { GlassToggleGroup, GlassToggleItem } from "@/components/ui";',
      'import { ThemeButton } from "@/features/theme/ThemeButton";',
    ],
    example: `<GlassToggleGroup value={value} onValueChange={setValue}>
  <GlassToggleItem value="list">列表</GlassToggleItem>
  <GlassToggleItem value="grid">卡片</GlassToggleItem>
</GlassToggleGroup>`,
    usageParams: [
      {
        name: "value",
        type: "string",
        defaultValue: "無",
        description: "受控模式的目前值。",
      },
      {
        name: "defaultValue",
        type: "string",
        defaultValue: '""',
        description: "非受控模式的初始值。",
      },
      {
        name: "onValueChange",
        type: "(value: string) => void",
        defaultValue: "無",
        description: "切換後回傳新值。",
      },
      {
        name: "GlassToggleItem.value",
        type: "string",
        defaultValue: "必填",
        description: "該選項的值。",
      },
      {
        name: "tint",
        type: "number",
        defaultValue: "--glass-tint",
        description: "切換玻璃濃度。未指定時走 --glass-tint。",
      },
      {
        name: "compact",
        type: "boolean",
        defaultValue: "false",
        description: "精簡列。高度走 --toggle-compact-height，指示內縮走 --toggle-compact-inset。",
      },
    ],
    designParams: TOGGLE_TOKEN_PARAMS,
    preview: lazySpecPreview(() => import("../TogglePreview"), "TogglePreview"),
  },
  {
    id: "design-states",
    path: "/design-spec/states",
    title: "狀態",
    eyebrow: "Design",
    description: "載入、失敗、空白與短狀態都使用既有模組。作業區塊一次只出現一種畫面狀態。",
    usage: [
      "載入中用 LoadingState，說明旁有旋轉圖示，骨架會掃光。失敗用 ErrorState，沒有資料用 EmptyState。",
      "短狀態例如「離線」使用 Badge。",
      "正式作業畫面同一區塊一次只出現一種畫面狀態。",
      "滿版長條提示使用提示規範的 StatusBanner，不要留在狀態頁。",
      "不要在頁面手寫另一套錯誤紅字區塊。",
    ],
    imports: ['import { LoadingState, ErrorState, EmptyState, Badge } from "@/components/ui";'],
    example: `{loading ? <LoadingState label="正在讀取列表…" /> : null}
{!loading && error ? <ErrorState message={error} onRetry={reload} /> : null}
{!loading && !error && items.length === 0 ? (
  <EmptyState title="尚無資料" description="建立第一筆後會出現在這裡。" />
) : null}`,
    usageParams: [
      {
        name: "LoadingState.label",
        type: "string",
        defaultValue: '"載入中…"',
        description: "載入說明。旁邊會顯示旋轉圖示。",
      },
      {
        name: "ErrorState.message",
        type: "string",
        defaultValue: "必填",
        description: "失敗原因，優先顯示 API 回傳訊息。",
      },
      {
        name: "ErrorState.onRetry",
        type: "() => void",
        defaultValue: "無",
        description: "有值時顯示再試一次。",
      },
      {
        name: "EmptyState.title / description",
        type: "string",
        defaultValue: "必填",
        description: "空白狀態的標題與說明。",
      },
      {
        name: "Badge.variant",
        type: '"default" | "secondary" | "destructive" | "outline" | "ghost" | "link"',
        defaultValue: '"default"',
        description: "短狀態外觀。",
      },
      {
        name: "EmptyState.action",
        type: "ReactNode",
        defaultValue: "無",
        description: "空白狀態底部操作。",
      },
      {
        name: "ErrorState.title",
        type: "string",
        defaultValue: '"讀取失敗"',
        description: "失敗狀態標題。",
      },
    ],
    designParams: [],
    preview: lazySpecPreview(() => import("../StatePreview"), "StatePreview"),
  },
  {
    id: "design-tooltip",
    path: "/design-spec/tooltip",
    title: "提示",
    eyebrow: "Design",
    description: "聚焦或滑過時的說明使用 GlassTooltip。滿版長條提示使用 StatusBanner。",
    usage: [
      "圖示、截斷文字與需要補充的操作，聚焦或滑過後用 GlassTooltip 顯示說明。滑鼠可以移入提示並選取文字。淺色主題用深色提示，深色主題用淺色提示。位置依空間在上下左右調整，預設先試上方與下方。同一時間只顯示一個提示。不要使用瀏覽器原生 title 提示。",
      "說明文字放在 content。沒有內容時不顯示提示。",
      "頁面內的橫幅提示用 StatusBanner，寬度滿版，標題與內文可自訂。提示、警告、錯誤、成功、失敗、執行中、待處理、啟用、停用、草稿、取消都要使用對應 tone。",
      "長條提示可以和內容並存，用來說明目前狀態。狀態色、內距與間距在本頁調適。",
    ],
    imports: ['import { GlassTooltip, StatusBanner } from "@/components/ui";'],
    example: `<GlassTooltip content="儲存 (Ctrl+Enter)">
  <GlassButton tone="update">儲存</GlassButton>
</GlassTooltip>
<StatusBanner tone="warning" title="警告">
  這項變更還沒送出，離開前請再確認一次。
</StatusBanner>`,
    usageParams: [
      {
        name: "GlassTooltip.content",
        type: "ReactNode",
        defaultValue: "無",
        description: "聚焦或滑過後顯示的說明。沒有內容時不顯示提示。",
      },
      {
        name: "GlassTooltip.side",
        type: '"top" | "right" | "bottom" | "left"',
        defaultValue: '"top"',
        description: "優先方向。空間不足時改到上下左右其他方向，預設先試上方與下方。",
      },
      {
        name: "GlassTooltip.block",
        type: "boolean",
        defaultValue: "false",
        description: "觸發區是否佔滿寬度。截斷文字使用 true。",
      },
      {
        name: "StatusBanner.tone",
        type: '"info" | "warning" | "error" | "success" | "failure" | "running" | "pending" | "active" | "disabled" | "draft" | "cancelled"',
        defaultValue: "必填",
        description: "長條提示的狀態。底色走對應色玻璃，文字與圖示走語意色。",
      },
      {
        name: "StatusBanner.title",
        type: "string",
        defaultValue: "無",
        description: "提示標題。可依這次狀態自行撰寫。",
      },
      {
        name: "StatusBanner.children",
        type: "ReactNode",
        defaultValue: "無",
        description: "自訂提示內容。",
      },
      {
        name: "StatusBanner.action",
        type: "ReactNode",
        defaultValue: "無",
        description: "右側操作，例如了解或關閉。",
      },
      {
        name: "StatusBanner.className",
        type: "string",
        defaultValue: "無",
        description: "長條提示外層 class。",
      },
    ],
    designParams: TOOLTIP_TOKEN_PARAMS,
    preview: lazySpecPreview(() => import("../TooltipPreview"), "TooltipPreview"),
  },
  {
    id: "design-spacing",
    path: "/design-spec/spacing",
    title: "間距與字級",
    eyebrow: "Design",
    description: "間距、尺寸、圓角、字級、模糊都用 8 的倍數。",
    usage: [
      "允許值包含 8、16、24、32、40、48、64。",
      "最小間距預設 8，一般間距預設 16，區塊上下內距與左右內距預設 24。間距與內距可在本頁調整，只允許 8、16、24、32、40。",
      "圓角跟著區塊短邊與面積比例縮放。區塊圓角在圓角頁調整。膠囊與圖示按鈕圓角為短邊一半。",
      "頁標題預設 32 / 行高 40；其餘文字預設 16 / 行高 24。",
      "指標數字預設 24。字級可在本頁調整，只允許 16、24、32、40。",
      "禁止 12、14、20、text-sm、p-3、gap-3 這類非 8 倍數。",
    ],
    imports: ["間距與字級直接使用 Tailwind 對應 class，來源見 docs/10-design-system.md。"],
    example: `<div className="grid gap-6 px-[var(--space-card-px)] py-[var(--space-card-py)]">
  <h1 className="text-title">頁標題</h1>
  <p className="text-base leading-6">內文</p>
</div>`,
    usageParams: [
      {
        name: "gap-2 / p-2",
        type: "spacing",
        defaultValue: "8",
        description: "最小間距。",
      },
      {
        name: "gap-4 / p-4",
        type: "spacing",
        defaultValue: "16",
        description: "一般間距。",
      },
      {
        name: "區塊內距 / gap-6",
        type: "spacing",
        defaultValue: "24",
        description: "區塊上下內距與左右內距。gap-6 沿用上下內距。",
      },
      {
        name: "h-12",
        type: "size",
        defaultValue: "48",
        description: "預設按鈕與輸入高度。按鈕另有 size sm 32、lg 56。",
      },
      {
        name: "text-title / text-base / text-metric",
        type: "size",
        defaultValue: "32 / 16 / 24",
        description: "頁標題、內文、指標數字。",
      },
    ],
    designParams: SPACING_TOKEN_PARAMS,
    preview: lazySpecPreview(() => import("../SpacingPreview"), "SpacingPreview"),
  },
  {
    id: "design-radius",
    path: "/design-spec/radius",
    title: "圓角",
    eyebrow: "Design",
    description: "區塊圓角跟著短邊與面積比例縮放，並可在這一頁調整基準值。",
    usage: [
      "殼層、卡片、抽屜、彈窗、氣泡使用區塊圓角，預設 24，並隨短邊與面積縮放。",
      "輸入使用輸入圓角，預設 16，預設高度下為 16。",
      "大區塊圓角不超過圓角上限，預設 24。",
      "圓角只允許 8、16、24、32、40，可在本頁調整。",
      "文字按鈕、圖示按鈕、切換的圓角為短邊一半，形成膠囊或圓形。",
      "radius 參數作為縮放基準。實際圓角由 GlassSurface 依區塊尺寸與目前權杖計算。",
    ],
    imports: [
      "圓角權杖來源：apps/web/src/index.css",
      'import { GlassSurface } from "@/components/ui";',
    ],
    example: `<GlassSurface tint={0.4} radius={24} panel contentClassName="px-[var(--space-card-px)] py-[var(--space-card-py)]">
  內容
</GlassSurface>`,
    usageParams: [
      {
        name: "GlassSurface.radius",
        type: "number",
        defaultValue: "16",
        description: "作為縮放基準。實際圓角由 GlassSurface 依區塊短邊、面積與目前權杖計算。膠囊傳入 9999。",
      },
    ],
    designParams: RADIUS_TOKEN_PARAMS,
    preview: lazySpecPreview(() => import("../RadiusPreview"), "RadiusPreview"),
  },
  {
    id: "design-glass",
    path: "/design-spec/glass",
    title: "玻璃",
    eyebrow: "Design",
    description: "殼層與浮動區塊使用 GlassSurface，保持可透視的色玻璃。",
    usage: [
      "殼層大區塊使用 tint 0.4，並加上 panel。圓角隨短邊與面積縮放，預設尺寸下為 24。",
      "模糊預設 32。",
      "背景圖要看得到，不要用實心不透明面板蓋住。",
      "深色主題的 panel 區塊使用較濃玻璃，降低背景透視。按鈕、輸入與切換維持原本濃度。",
      "殼層、卡片、抽屜、彈窗、氣泡、按鈕、輸入、切換、按鈕色玻璃與選中按鈕的透明度，在對應設計規範頁調整。",
      "新畫面優先用 GlassCard、GlassButton、GlassInput，不要直接重做玻璃引擎。",
    ],
    imports: ['import { GlassSurface } from "@/components/ui";'],
    example: `<GlassSurface tint={0.4} radius={24} panel contentClassName="px-[var(--space-card-px)] py-[var(--space-card-py)]">
  內容
</GlassSurface>`,
    usageParams: [
      {
        name: "tint",
        type: "number",
        defaultValue: "0.4",
        description: "玻璃濃度，範圍 0 到 1。",
      },
      {
        name: "blur",
        type: "number",
        defaultValue: "32",
        description: "背景模糊。",
      },
      {
        name: "radius",
        type: "number",
        defaultValue: "16",
        description: "作為縮放基準。實際圓角由 GlassSurface 依區塊短邊、面積與圓角權杖計算。",
      },
      {
        name: "contentClassName",
        type: "string",
        defaultValue: "無",
        description: "內層排版 class，例如 flex、padding。",
      },
      {
        name: "panel",
        type: "boolean",
        defaultValue: "false",
        description: "殼層、卡片與氣泡使用。深色主題時提高玻璃濃度，降低背景透視。",
      },
      {
        name: "saturation",
        type: "number",
        defaultValue: "--glass-saturation",
        description: "背景飽和度。未指定時走 --glass-saturation。",
      },
      {
        name: "opacityVar",
        type: "string",
        defaultValue: "無",
        description: "指定實際玻璃透明度權杖，例如 --glass-opacity-card。",
      },
      {
        name: "tintColor",
        type: "string",
        defaultValue: "--glass-rgb",
        description: "玻璃色 RGB 三元組。未指定時走 --glass-rgb。",
      },
      {
        name: "specular",
        type: "boolean",
        defaultValue: "true",
        description: "是否顯示玻璃高光。",
      },
    ],
    designParams: GLASS_TOKEN_PARAMS,
    preview: lazySpecPreview(() => import("../GlassPreview"), "GlassPreview"),
  },
  {
    id: "design-header",
    path: "/design-spec/header",
    title: "導航",
    eyebrow: "Design",
    description: "每個內容頁先放 PageHeader，再排列主體模組。",
    usage: [
      "必填 title、description。",
      "eyebrow 用英文短標，例如 Overview、System、Records。",
      "右側 actions 只放該頁主操作，並使用 GlassButton variant=\"capsule\"。",
      "不要在頁面重做另一個頂欄。",
      "目前頁面只用 --nav-active 底色標示，不要加外框。",
    ],
    imports: ['import { PageHeader } from "@/pages/shareLogic/PageHeader";'],
    example: `<PageHeader
  eyebrow="System"
  title="系統狀態"
  description="確認前端能否讀到 API 與 Rust 核心。"
/>`,
    usageParams: [
      {
        name: "title",
        type: "string",
        defaultValue: "必填",
        description: "頁面主標。",
      },
      {
        name: "description",
        type: "string",
        defaultValue: "必填",
        description: "頁面說明。",
      },
      {
        name: "eyebrow",
        type: "string",
        defaultValue: "無",
        description: "英文短標。",
      },
      {
        name: "actions",
        type: "ReactNode",
        defaultValue: "無",
        description: "右側主操作。",
      },
    ],
    designParams: HEADER_TOKEN_PARAMS,
    preview: lazySpecPreview(() => import("../HeaderPreview"), "HeaderPreview"),
  },
  {
    id: "design-scroll",
    path: "/design-spec/scroll",
    title: "捲軸",
    eyebrow: "Design",
    description: "全頁與區塊捲動都使用 ScrollArea，滾輪可上下或左右。內容區不要用滑鼠拖曳捲動。",
    usage: [
      "全頁 Y 軸使用 flush，貼齊窗口右緣。",
      "區塊內 Y 軸放在內容右側，X 軸放在內容下方，不與內容重疊。",
      "導航可捲動，但 scrollbar 設為 hidden。",
      "內容玻璃區不自備捲軸，由全頁捲動。",
      "內容區用滾輪與捲軸捲動，不要用滑鼠拖曳捲動，才能選取文字。",
      "導航拖曳捲動可從元件上開始，移動超過 8 才視為拖曳。",
      "這頁預覽用來示範 ScrollArea；一般內容頁不要在玻璃區再放捲軸。",
    ],
    imports: ['import { ScrollArea } from "@/components/ui";'],
    example: `<ScrollArea axis="y" flush className="h-full">
  {children}
</ScrollArea>`,
    usageParams: [
      {
        name: "axis",
        type: '"x" | "y" | "both"',
        defaultValue: '"both"',
        description: "允許的捲動方向。",
      },
      {
        name: "scrollbar",
        type: '"auto" | "hidden"',
        defaultValue: '"auto"',
        description: "導航使用 hidden。",
      },
      {
        name: "flush",
        type: "boolean",
        defaultValue: "false",
        description: "全頁 Y 軸設為 true，右側內縮為 0。",
      },
      {
        name: "dragScroll",
        type: "boolean",
        defaultValue: "false",
        description: "內容區維持 false，才能選取文字。導航使用 true。",
      },
      {
        name: "className",
        type: "string",
        defaultValue: "無",
        description: "外層排版 class。",
      },
      {
        name: "viewportClassName",
        type: "string",
        defaultValue: "無",
        description: "捲動視口 class。",
      },
      {
        name: "outerGutter",
        type: "boolean",
        defaultValue: "false",
        description: "為 true 時把 Y 捲軸間距留在視口外側，內容在邊緣裁切。",
      },
    ],
    designParams: SCROLL_TOKEN_PARAMS,
    preview: lazySpecPreview(() => import("../ScrollPreview"), "ScrollPreview"),
  },
  {
    id: "design-drawer",
    path: "/design-spec/drawer",
    title: "抽屜",
    eyebrow: "Design",
    description: "抽屜使用 GlassDrawer，可用 side 指定展開與收合方向。左側貼齊內容區塊，上緣從 Header 下方開始；上方在 Header 下方展開收合。主題設定放在右側抽屜。",
    usage: [
      "側邊設定或補充內容使用 GlassDrawer。side 可為 left、right、top、bottom，預設 right，也就是由右向左展開。",
      "左側抽屜貼齊內容區塊，不覆蓋導航，上緣從 Header 下方開始。展開與收合都在內容區塊內進行。上方抽屜在 Header 下方展開收合，寬度與內容區塊相同。下方抽屜寬度與內容區塊相同。",
      "外圈間距 16，使用 panel 玻璃。圓角隨短邊與面積縮放。各方向抽屜的玻璃透明度與遮罩，都以由右向左為準。",
      "抽屜內距分成上、右、下、左，預設上、下、左 16、右 8，只允許 8、16、24、32、40，可在本頁調整。右側預設較小，讓捲軸貼近抽屜右緣。",
      "一般抽屜可點擊遮罩、關閉按鈕或 Escape 收合。",
      "多個抽屜同時展開時，最後點擊的抽屜層級較高。已開啟但被蓋住的抽屜，再點一次觸發按鈕會提到最上層。Escape 或點擊外部只收合最上層的抽屜。",
      "closeOnOutside 可設定點擊抽屜以外是否收合。有遮罩時預設 true，無遮罩時預設 false。為 false 時可用關閉按鈕或 Escape 收合。",
      "push 可設定抽屜展開時是否推擠頁面內容，預設不推擠。畫面空間不足時改為覆蓋內容。",
      "主題抽屜不使用遮罩。點擊抽屜區塊以外不會收合，可用關閉按鈕或 Escape 收合。",
      "Header 的「主題」按鈕開啟主題抽屜，不要把淺色 / 深色切換放回 Header。",
      "主題抽屜只切換淺色 / 深色與背景。純色使用色彩檢視器。",
      "配色、按鈕、玻璃、間距、字級與其他權杖，直接在對應的設計規範頁調整。",
      "抽屜內容過長時使用內部 ScrollArea，捲軸貼近抽屜右緣，不要讓全頁跟著捲。",
      "footer 可自訂，固定顯示在抽屜底部。內容捲動時 footer 仍保持可見。",
      "footerLeft 與 footerRight 可分別放入靠左、靠右的元件內容。",
      "未指定 footerLeft 或 footerRight 時，footer 依 footerAlign 對齊。footerAlign 可為 left 或 right，預設 right。",
      "抽屜右上角關閉按鈕使用 size=\"sm\"。",
    ],
    imports: [
      'import { GlassDrawer } from "@/components/ui";',
      'import { ThemeButton } from "@/features/theme/ThemeButton";',
    ],
    example: `<GlassDrawer
  open={open}
  onOpenChange={setOpen}
  title="主題"
  overlay={false}
  side="right"
  footerLeft={<GlassButton variant="capsule">取消</GlassButton>}
  footerRight={<GlassButton variant="capsule">完成</GlassButton>}
>
  內容
</GlassDrawer>`,
    usageParams: [
      {
        name: "open",
        type: "boolean",
        defaultValue: "必填",
        description: "是否展開抽屜。",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        defaultValue: "必填",
        description: "展開或收合時回傳新狀態。",
      },
      {
        name: "title",
        type: "string",
        defaultValue: "必填",
        description: "抽屜標題。",
      },
      {
        name: "children",
        type: "ReactNode",
        defaultValue: "無",
        description: "抽屜內容。過長時在內部 ScrollArea 捲動。",
      },
      {
        name: "footer",
        type: "ReactNode",
        defaultValue: "無",
        description: "抽屜底部內容。固定顯示，不隨內容捲動。未指定 footerLeft 或 footerRight 時使用。",
      },
      {
        name: "footerAlign",
        type: '"left" | "right"',
        defaultValue: '"right"',
        description: "footer 的對齊方式。left 靠左，right 靠右，預設靠右。指定 footerLeft 或 footerRight 時不使用。",
      },
      {
        name: "footerLeft",
        type: "ReactNode",
        defaultValue: "無",
        description: "footer 靠左放入的元件內容。固定顯示，不隨內容捲動。",
      },
      {
        name: "footerRight",
        type: "ReactNode",
        defaultValue: "無",
        description: "footer 靠右放入的元件內容。固定顯示，不隨內容捲動。",
      },
      {
        name: "overlay",
        type: "boolean",
        defaultValue: "true",
        description: "是否顯示遮罩。主題抽屜與調適抽屜設為 false。",
      },
      {
        name: "push",
        type: "boolean",
        defaultValue: "false",
        description: "為 true 時抽屜展開會推擠頁面內容。空間不足時改為覆蓋內容。",
      },
      {
        name: "closeOnOutside",
        type: "boolean",
        defaultValue: "同 overlay",
        description: "點擊抽屜以外是否收合。有遮罩時預設 true，無遮罩時預設 false。",
      },
      {
        name: "triggerId",
        type: "string",
        defaultValue: "無",
        description: "對應 data-drawer-trigger，讓同一個觸發按鈕可以開關抽屜。抽屜被其他抽屜蓋住時，點擊觸發按鈕會把它提到最上層。",
      },
      {
        name: "footerFull",
        type: "boolean",
        defaultValue: "false",
        description: "為 true 時 footer 佔滿抽屜寬度。",
      },
      {
        name: "side",
        type: '"left" | "right" | "top" | "bottom"',
        defaultValue: '"right"',
        description:
          "展開與收合方向。right 由右向左，left 由左向右並貼齊內容區塊、上緣從 Header 下方開始，top 由上向下且在 Header 下方、寬度同內容區塊，bottom 由下向上且寬度同內容區塊。",
      },
    ],
    designParams: DRAWER_TOKEN_PARAMS,
    preview: lazySpecPreview(() => import("../DrawerPreview"), "DrawerPreview"),
  },
  {
    id: "design-dialog",
    path: "/design-spec/dialog",
    title: "彈窗",
    eyebrow: "Design",
    description: "彈窗使用 GlassDialog。大小可選小、中、大，也可自行輸入 px，或依內容自適應。遮罩、header、footer、內距與位置都可設定。",
    usage: [
      "需要打斷目前操作、確認或填寫短內容時使用 GlassDialog。",
      "size 可為 sm、md、lg、auto，或自行傳入 px。sm 為 384，md 為 512，lg 為 768。自訂 px 會對齊 8 的倍數，最小 256，最大為視窗寬減 32。auto 依內容自適應。",
      "height 預設 auto，依內容自適應。也可傳入 px，會對齊 8 的倍數，最小 160，最大為視窗高減 32。",
      "overlay 預設 true。closeOnEscape 預設 true。showClose 預設 true。",
      "closeOnOutside 可設定點擊彈窗以外是否收合。有遮罩時預設 true，無遮罩時預設 false。為 false 時可用關閉按鈕或 Escape 收合。",
      "header 可自訂，取代預設標題列。title 仍必填，作為無障礙名稱。",
      "footer 可自訂，固定顯示在彈窗底部。內容捲動時 footer 仍保持可見。",
      "footerLeft 與 footerRight 可分別放入靠左、靠右的元件內容。",
      "未指定 footerLeft 或 footerRight 時，footer 依 footerAlign 對齊。footerAlign 可為 left 或 right，預設 right。",
      "彈窗內距分成上、右、下、左，預設上、下、左 16、右 8，只允許 8、16、24、32、40，可在本頁調整。右側預設較小，讓捲軸貼近彈窗右緣。",
      "position 可為九宮格位置，預設 center。外圈間距 16。",
      "彈窗玻璃透明度走 --glass-opacity-dialog，淺色預設 0.256，深色預設 0.56，可在本頁調整。",
      "內容過長時在彈窗內 Y 軸捲動，捲軸貼近彈窗右緣。header 與 footer 固定，不要讓全頁跟著捲。",
      "彈窗右上角關閉按鈕使用 size=\"sm\"。",
    ],
    imports: ['import { GlassDialog } from "@/components/ui";'],
    example: `<GlassDialog
  open={open}
  onOpenChange={setOpen}
  title="確認"
  size="md"
  position="center"
  overlay
  footerLeft={<GlassButton variant="capsule">取消</GlassButton>}
  footerRight={<GlassButton variant="capsule">完成</GlassButton>}
>
  內容
</GlassDialog>`,
    usageParams: [
      {
        name: "open",
        type: "boolean",
        defaultValue: "必填",
        description: "是否展開彈窗。",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        defaultValue: "必填",
        description: "展開或關閉時回傳新狀態。",
      },
      {
        name: "title",
        type: "string",
        defaultValue: "必填",
        description: "彈窗標題。自訂 header 時仍作為無障礙名稱。",
      },
      {
        name: "description",
        type: "string",
        defaultValue: "無",
        description: "預設標題列下方的說明。自訂 header 時不顯示。",
      },
      {
        name: "children",
        type: "ReactNode",
        defaultValue: "無",
        description: "彈窗內容。過長時在內部 ScrollArea 捲動。",
      },
      {
        name: "header",
        type: "ReactNode",
        defaultValue: "無",
        description: "自訂標題列內容。未指定時顯示 title 與 description。",
      },
      {
        name: "footer",
        type: "ReactNode",
        defaultValue: "無",
        description: "彈窗底部內容。固定顯示，不隨內容捲動。未指定 footerLeft 或 footerRight 時使用。",
      },
      {
        name: "footerAlign",
        type: '"left" | "right"',
        defaultValue: '"right"',
        description: "footer 的對齊方式。left 靠左，right 靠右，預設靠右。指定 footerLeft 或 footerRight 時不使用。",
      },
      {
        name: "footerLeft",
        type: "ReactNode",
        defaultValue: "無",
        description: "footer 靠左放入的元件內容。固定顯示，不隨內容捲動。",
      },
      {
        name: "footerRight",
        type: "ReactNode",
        defaultValue: "無",
        description: "footer 靠右放入的元件內容。固定顯示，不隨內容捲動。",
      },
      {
        name: "overlay",
        type: "boolean",
        defaultValue: "true",
        description: "是否顯示遮罩。",
      },
      {
        name: "closeOnOutside",
        type: "boolean",
        defaultValue: "同 overlay",
        description: "點擊彈窗以外是否收合。有遮罩時預設 true，無遮罩時預設 false。",
      },
      {
        name: "closeOnEscape",
        type: "boolean",
        defaultValue: "true",
        description: "按下 Escape 是否關閉彈窗。",
      },
      {
        name: "showClose",
        type: "boolean",
        defaultValue: "true",
        description: "是否顯示右上角關閉按鈕。",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg" | "auto" | number',
        defaultValue: '"md"',
        description: "彈窗寬度。sm 384、md 512、lg 768。auto 依內容自適應。數字為 px，會對齊 8 的倍數。",
      },
      {
        name: "height",
        type: '"auto" | number',
        defaultValue: '"auto"',
        description: "彈窗高度。auto 依內容自適應。數字為 px，會對齊 8 的倍數。",
      },
      {
        name: "position",
        type: '"center" | "top" | "bottom" | "left" | "right" | "top-left" | "top-right" | "bottom-left" | "bottom-right"',
        defaultValue: '"center"',
        description: "彈窗位置。預設置中。外圈間距 16。",
      },
    ],
    designParams: DIALOG_TOKEN_PARAMS,
    preview: lazySpecPreview(() => import("../DialogPreview"), "DialogPreview"),
  },
  {
    id: "design-time",
    path: "/design-spec/time",
    title: "時間",
    eyebrow: "Design",
    description: "日期與時間一律以台北時間為準。可切換西元或民國，也可選單值或區間。",
    usage: [
      "日期、時間、日期時間一律以台北時間 Asia/Taipei 為基準。",
      "日期格式 YYYY-MM-DD。時間格式 HH:mm:ss。日期時間格式 YYYY-MM-DD HH:mm:ss。",
      "era 可為 gregorian 或 roc。民國年為西元年減 1911。",
      "DateField、TimeField、DateTimeField 的 mode 可為 single 或 range。",
      "選擇器使用中文，星期一為每週起始日。寬度依內容決定，不跟著欄位拉滿。",
      "日期與日期時間選擇器左側提供快速選擇：前兩個月、上月、本月、上週、本週、今天。按鈕寬度依文字決定。",
      "點擊年份可選擇年份，點擊月份可選擇月份。",
      "前兩個月是目前月份再往前兩個月。目前 12 月時，前兩個月為 10 月，上月為 11 月。",
      "區間日期先選開始，再選結束。時間與日期時間選完後按確定。",
      "區間以 ~ 連接開始與結束。欄位可直接鍵入，格式正確後按 Enter 或失焦即寫入。",
      "點擊欄位即打開選擇器。未指定值時，單值預設當天，區間預設當月。",
      "區間欄位點擊開始日期會選取開始日期，點擊結束日期會選取結束日期，點擊輸入框其餘位置時游標在最後。",
    ],
    imports: ['import { DateField, TimeField, DateTimeField } from "@/components/ui";'],
    example: `<DateField label="日期" era="gregorian" />
<DateField label="區間日期" mode="range" era="roc" />
<TimeField label="時間" />
<TimeField label="區間時間" mode="range" />
<DateTimeField label="日期時間" />
<DateTimeField label="區間日期時間" mode="range" />`,
    usageParams: [
      {
        name: "era",
        type: '"gregorian" | "roc"',
        defaultValue: '"gregorian"',
        description: "西元或民國。民國日期顯示為民國年-月-日。",
      },
      {
        name: "mode",
        type: '"single" | "range"',
        defaultValue: '"single"',
        description: "單值或區間。區間值為 { start, end }，顯示時以 ~ 連接。",
      },
      {
        name: "value",
        type: "string | { start: string; end: string }",
        defaultValue: "無",
        description: "單值為格式化字串。區間為開始與結束。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: "必填",
        description: "欄位標籤，放在選擇器上方。",
      },
      {
        name: "hint",
        type: "string",
        defaultValue: "無",
        description: "沒有錯誤時顯示的說明。",
      },
      {
        name: "error",
        type: "string",
        defaultValue: "無",
        description: "有值時改顯示錯誤。",
      },
      {
        name: "required",
        type: "boolean",
        defaultValue: "false",
        description: "為 true 時在 label 旁顯示必填。",
      },
      {
        name: "optional",
        type: "boolean",
        defaultValue: "false",
        description: "未標 required 時，可在 label 旁顯示選填。",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "停用後不可開啟選擇器。",
      },
      {
        name: "size",
        type: '"sm" | "md"',
        defaultValue: '"md"',
        description: "欄位高度。sm 走 --input-height-sm，md 走 --input-height。",
      },
      {
        name: "onValueChange",
        type: "(value) => void",
        defaultValue: "無",
        description: "值變更後回傳。",
      },
    ],
    designParams: TIME_TOKEN_PARAMS,
    preview: lazySpecPreview(() => import("../TimePreview"), "TimePreview"),
  },
  {
    id: "design-table",
    path: "/design-spec/table",
    title: "表格",
    eyebrow: "Design",
    description: "資料表格使用 GlassTable。預覽提供 20 欄、300 筆假資料，包含正負數字、日期、時間與長字串。",
    usage: [
      "資料列表使用 GlassTable，不要另做一套表格外觀。",
      "GlassTable 內部使用 TanStack Table 處理篩選、排序與分頁，使用 TanStack Virtual 渲染可見列，並以 shadcn Table 作為表格骨架。",
      "建置表格時以 config 傳入 data、card、header、content、footer 設定。hideField、fixedColumn 與 edit.execution 的欄位名稱可使用欄位 id 或 header 名稱。",
      "Header 左側放 title，也可加入自定義元件。",
      "Header 右側放查詢框，以及複製、CSV、Excel、欄位圖示。查詢框高度與右側圖示列同為 32，寬度 160。有內容時，查詢框內右側顯示清除按鈕。圖示使用切換列樣式。",
      "Excel 下載 .xlsx。欄位圖示在 Excel 右側，點擊後列出欄位與勾選框，勾選為顯示，取消勾選為隱藏。選單最上方固定為全選，勾選後顯示全部欄位，取消勾選後全部不顯示。欄位選單寬度 160，列表列高 32。",
      "欄位選擇區塊可選。開啟後顯示在表格上方，以按鈕列出所有欄位名稱，可同時選取多個，被選中的欄位才會顯示在表格中。選取狀態與欄位圖示選單同步。區塊 header 右側有恢復、全選、取消。恢復回到預設顯示的欄位，設為 defaultHidden 的欄位不會選取。全選顯示全部欄位，取消隱藏全部欄位。拖曳區塊內的欄位按鈕可調整欄位順序，拖曳時預覽排列，放手後才確認換位，表格欄位順序同步變更。",
      "Footer 左側顯示資料筆數。",
      "Footer 提供頁碼切換與筆數選單。頁碼使用相黏式切換，樣式同 GlassToggleGroup，高度與上一頁、下一頁圖示同為 32。選定頁指示為圓圈，左右留 4 間距。筆數選單放在最右側，圓角與頁碼列同為膠囊，數字在下拉符號左側空白處置中，可選 10、20、50、100。上一頁與下一頁使用圖示。",
      "Y 軸可選。顯示時維持目前固定高度與上下捲動；不顯示時依目前頁資料列數展開，只保留橫向捲軸。",
      "表格 Y 軸在資料右側，X 軸在資料下方，不與資料重疊。",
      "下拉頁面時，欄位名稱固定在頁面 header 下方，直到目前表格資料結束。",
      "表格資料橫向捲動時，欄位名稱會一起移動並保持對齊。",
      "點擊欄位名稱可循環切換升序、降序與恢復原本順序。接著點擊其他欄位名稱會依點擊順序加入多欄排序，並以圓形外框顯示排序順序，樣式同選定頁的圓圈。各欄位各自循環，恢復時只移除該欄位的排序。隱藏欄位時會一併移除該欄位的排序。排序後回到第一頁。排序圖示始終靠右，名稱在左側剩餘空間置中。長按欄位名稱後可拖曳調整欄位順序。拖曳時以整欄快照跟隨，並預覽排列，放手後才確認換位。",
      "content.fixedColumn.checkBox 為 true 時，欄位名稱前顯示固定勾選框，循環點擊依序為固定在左側、固定在右側、取消固定。固定後欄位留在原位置，不變更欄位順序，橫向捲動到邊緣時保持可見。",
      "欄位建置時可指定 pinned 固定欄位，true 或 start 固定在左側，end 固定在右側。橫向捲動時固定欄保持可見，固定欄背景使用與區塊相同的霧化玻璃，不另外改色。hideField 或 defaultHidden 隱藏的是整欄，表頭與資料一起不顯示。",
      "滑鼠在表格範圍內時，使用滾輪只捲動表格，不會影響全窗口的 Y 軸。",
      "content.edit.mode 為 Single 時，最右側固定顯示操作欄。點擊編輯圖示或雙擊該列開始編輯，操作欄改為儲存與刪除圖示。編輯相關圖示的背景使用霧面玻璃。Ctrl+Enter 更新，Esc 或點擊該列以外取消編輯。點擊編輯時開啟的下拉選單或選擇器，或操作表格 X 軸捲軸不會取消。自訂彈出區塊可加上 data-table-edit-popup。",
      "content.edit.mode 為 batch 時可直接修改多筆資料。點擊懸浮送出圖示會以彈窗列出變更內容，確認後才更新。懸浮送出圖示聚焦時使用選中色玻璃與聚焦光暈。",
      "content.edit.execution 列出可編輯的欄位與編輯方式，未列出的欄位不可編輯。type 可為 input、select、date、datetime、time。select 以 option 提供選項，search 開啟選單查詢。date 與 datetime 的 mode 可為西元或民國，預設西元；mode 只改變編輯時的顯示，寫回資料時沿用原本的年份格式。",
      "content.wrap 預設 false。文字超過資料最大寬度時不換行，超出部分以省略符號顯示。設為 true 時，表頭與資料在最大寬度內換行，列高隨內容增高。",
      "表格排版參數走 --table-* 權杖，可在本頁調適，確認後回傳參數。可調項目包含區塊內距、內圓角、列高、儲存格內距、資料最大寬度、Header / Footer 間距、捲軸間距、查詢框、操作列、欄位選單、欄位選擇、頁碼、筆數選單、操作欄、批量送出位置、編輯欄最小寬度與可見列數。資料最大寬度預設 256。表格排版可輸入任意非負整數。",
      "查詢只篩選目前顯示的欄位，不篩選隱藏欄位，並回到第一頁。",
      "複製、CSV、Excel 匯出目前篩選、排序與顯示中的欄位資料。",
    ],
    imports: ['import { GlassTable } from "@/components/ui";'],
    example: `<GlassTable
  columns={columns}
  rowKey={(row) => row.id}
  config={{
    data: rows,
    card: { fieldSelection: true },
    header: {
      title: "資料列表",
      component: <GlassButton variant="capsule" size="sm" tone="create">新增</GlassButton>,
      default: { searchBox: true, copy: true, csv: true, xlsx: true, fieldSelection: true },
    },
    content: {
      hideField: "email, phone",
      fixedColumn: { left: "name", right: "code", checkBox: true },
      yScroll: { display: true, columns: 10 },
      wrap: false,
      edit: {
        mode: "batch",
        execution: {
          name: { type: "input" },
          status: { type: "select", option: [{ label: "啟用", value: "on" }], search: false },
          createdDate: { type: "date", mode: "西元" },
          updatedAt: { type: "datetime", mode: "民國" },
          startTime: { type: "time" },
        },
      },
    },
    footer: {
      recordCount: true,
      pageSwitch: true,
      recordCountMenu: { default: 10, menu: [10, 20, 50, 100] },
    },
  }}
  onBatchUpdate={(batch) => save(batch)}
/>`,
    usageParams: [
      {
        name: "config",
        type: "GlassTableConfig<T>",
        defaultValue: "必填",
        description: "表格設定，包含 data、card、header、content、footer。",
      },
      {
        name: "config.data",
        type: "T[]",
        defaultValue: "必填",
        description: "表格資料。",
      },
      {
        name: "config.card.fieldSelection",
        type: "boolean",
        defaultValue: "false",
        description: "是否在表格上方顯示欄位選擇卡片。",
      },
      {
        name: "config.header.title",
        type: "string",
        defaultValue: '""',
        description: "header 左側的表格名稱。",
      },
      {
        name: "config.header.component",
        type: "ReactNode | ComponentType",
        defaultValue: "無",
        description: "header 左側名稱旁的自定義元件。",
      },
      {
        name: "config.header.default",
        type: "{ searchBox, copy, csv, xlsx, fieldSelection }",
        defaultValue: "全部 true",
        description: "header 右側查詢框與複製、CSV、Excel、欄位圖示是否顯示。",
      },
      {
        name: "config.content.hideField",
        type: "string",
        defaultValue: "無",
        description: "預設隱藏的欄位，以逗號分隔。可從欄位選擇重新顯示，恢復時會再次隱藏。",
      },
      {
        name: "config.content.fixedColumn.left",
        type: "string",
        defaultValue: "無",
        description: "固定在左側的欄位，以逗號分隔。",
      },
      {
        name: "config.content.fixedColumn.right",
        type: "string",
        defaultValue: "無",
        description: "固定在右側的欄位，以逗號分隔。",
      },
      {
        name: "config.content.fixedColumn.checkBox",
        type: "boolean",
        defaultValue: "false",
        description: "是否在欄位名稱前顯示固定勾選框。",
      },
      {
        name: "config.content.yScroll.display",
        type: "boolean",
        defaultValue: "false",
        description: "是否啟用內容 Y 軸。false 時依目前頁列數展開。",
      },
      {
        name: "config.content.yScroll.columns",
        type: "number",
        defaultValue: "10",
        description: "啟用內容 Y 軸時顯示的列數。",
      },
      {
        name: "config.content.wrap",
        type: "boolean",
        defaultValue: "false",
        description: "文字超過資料最大寬度時是否換行。false 時超出部分以省略符號顯示。",
      },
      {
        name: "config.content.edit.mode",
        type: '"batch" | "Single"',
        defaultValue: "無",
        description: "batch 為批量更新，Single 為單列更新。未設定 edit 時不啟用編輯。",
      },
      {
        name: "config.content.edit.execution",
        type: "Record<string, GlassTableEditExecution>",
        defaultValue: "無",
        description: '各欄位的編輯方式。type 可為 input、select、date、datetime、time。select 使用 option: { label, value }[]，search 預設 false。date 與 datetime 的 mode 為 "西元" 或 "民國"，預設西元。設定後只有列出的欄位可編輯；未設定時沿用 columns 的 edit 設定。',
      },
      {
        name: "config.footer.recordCount",
        type: "boolean",
        defaultValue: "true",
        description: "是否顯示資料筆數。",
      },
      {
        name: "config.footer.pageSwitch",
        type: "boolean",
        defaultValue: "true",
        description: "是否顯示頁碼切換。false 時不分頁，顯示全部資料並隱藏筆數選單。",
      },
      {
        name: "config.footer.recordCountMenu",
        type: "{ default?, menu? } | false",
        defaultValue: "{ default: 10, menu: [10, 20, 50, 100] }",
        description: "筆數選單的預設值與選項。設為 false 時隱藏選單。",
      },
      {
        name: "columns",
        type: "GlassTableColumn[]",
        defaultValue: "依 data 第一筆的欄位產生",
        description: "欄位定義。每欄包含 id、header、text，可另提供 cell、pinned、defaultHidden、edit。defaultHidden 為 true 時整欄預設隱藏，表頭與資料都不顯示。edit 可提供 value、apply、render 自訂讀寫與編輯元件。",
      },
      {
        name: "rowKey",
        type: "(row: T) => string",
        defaultValue: "使用資料的 id",
        description: "每一列的穩定識別。",
      },
      {
        name: "searchPlaceholder",
        type: "string",
        defaultValue: '"查詢"',
        description: "header 右側查詢框的提示文字。",
      },
      {
        name: "onRowUpdate",
        type: "(update: GlassTableRowUpdate<T>) => void",
        defaultValue: "無",
        description: "單筆更新時呼叫，包含 id、before、after 與 changes。",
      },
      {
        name: "onRowDelete",
        type: "(row: T) => void",
        defaultValue: "無",
        description: "單筆刪除時呼叫。",
      },
      {
        name: "onBatchUpdate",
        type: "(batch: GlassTableBatchUpdate<T>) => void",
        defaultValue: "無",
        description: "批量編輯確認後呼叫，包含 updates 與 deletes。",
      },
    ],
    designParams: TABLE_TOKEN_PARAMS,
    preview: lazySpecPreview(() => import("../TablePreview"), "TablePreview"),
  },
];

export function findDesignSpec(path: string): DesignSpec | null {
  return DESIGN_SPECS.find((spec) => spec.path === path) ?? null;
}
