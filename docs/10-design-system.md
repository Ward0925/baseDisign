# 10 設計系統：模板與模組

本文件固定管理平台的畫面模板、模組用法與視覺規則。之後新增頁面或改 UI，先對這份規範，再寫程式。

視覺實作以 `apps/web` 為準。預設權杖集中在 `apps/web/theme-defaults.json`，執行期會套用成樣式；`apps/web/src/index.css` 保留同一組後備值。

## 目標

- 所有頁面共用同一套殼層、間距、字級與玻璃質感
- 新頁面只組裝既有模板與模組，不另起一套樣式
- 淺色、深色、三種導航模式下，區塊關係保持一致

## 設計原則

1. **滿版延伸，區塊分離**：版面貼齊視窗，側欄、Header、內容區、卡片各自成塊，中間留縫露出背景。
2. **色玻璃**：面板可透視，淺色為霧白冷灰、深色為深藍灰，背景圖要看得到。深色主題的殼層與卡片區塊使用較濃玻璃，降低背景透視。
3. **8 的倍數**：間距、尺寸、圓角、字級、模糊都用 8 的倍數。
4. **狀態完整**：會打 API 的畫面必須有載入、成功、空白、失敗。
5. **先模組、後頁面**：能用現成模組就不要在頁面裡重寫外觀。

## 權杖

### 8 點格線

允許的像素值：`8`、`16`、`24`、`32`、`40`、`48`、`56`、`64`、`80`、`96`。

| 用途 | 值 | Tailwind 對照 |
| --- | --- | --- |
| 最小間距 | 8 | `gap-2`、`p-2` |
| 一般間距 | 16 | `gap-4`、`p-4` |
| 區塊上下內距 | 24 | `py`、`gap-6` |
| 區塊左右內距 | 24 | `px` |
| 頁面大標 | 預設 32 / 行高 40 | `text-title` |
| 內文、導航、按鈕 | 預設 16 / 行高 24 | `text-base leading-6` |
| 圖示 | 16 | `size-4` |
| Logo / 圖示座 | 40 | `size-10` |
| 按鈕與輸入高度 | 預設 48；按鈕可為 32 / 48 / 56 | `h-12`、`min-h-12`；`GlassButton size` |
| Header 最小高度 | 64 | `min-h-16` |
| 收窄導航寬 | 64 | `w-16` |
| 完整側欄寬 | 256 | `w-64` |
| 捲軸粗細、內縮 | 8 | `ScrollArea`；區塊內 Y 軸在內容右側、X 軸在內容下方，不與內容重疊；全頁 Y 軸右側內縮為 0，貼齊窗口右緣 |
| 捲軸滑塊最短 | 32 | `ScrollArea` |
| 殼層圓角 | 預設高度下 24，隨短邊與面積縮放 | `GlassSurface` |
| 卡片圓角 | 預設尺寸下 24，隨短邊與面積縮放 | `GlassSurface` |
| 輸入圓角 | 預設高度下 16，隨短邊與面積縮放 | `GlassSurface` |
| 膠囊圓角 | 高度一半 | `GlassButton variant="capsule"` |
| 玻璃模糊 | 32 | `blur={32}` |

禁止使用 `12`、`14`、`20`、`22`、`26`、`28` 這類非 8 倍數。不要用 `text-sm`、`text-xs`、`p-3`、`gap-3`、`p-5`、`mt-5`。

### 色彩與主題

- 只提供淺色與深色，不提供「跟隨系統」
- 主題寫入 `localStorage` 的 `basedesign-theme`
- 文字、主色走 `theme-defaults.json` 與 `src/index.css` 的 shadcn 變數
- 調整預設值時改 `apps/web/theme-defaults.json`，不必進入各模組檔案
- 玻璃色走 `--glass-rgb`、`--glass-focus`、`--glass-indicator`
- 頁面背景預設為 `apps/web/public/wallpaper.jpg`，可在主題抽屜改成上傳圖片或純色
- 配色、按鈕色、玻璃透明度、導航聚焦色、捲軸色、間距、字級與圓角，直接在對應的設計規範頁調整，寫入 `localStorage` 的 `basedesign-tokens`
- 各規範頁的調適抽屜提供該模組的元件參數，可複製後用來設定預設
- 主題抽屜只處理淺色 / 深色與背景
- 整體使用乾淨的莫蘭迪色系：低彩度，玻璃與中性色保持高明度、冷灰調
- 操作與狀態用語意色，不要在頁面寫死色碼

淺色玻璃偏霧白冷灰，深色玻璃偏深藍灰。深色主題的導航、Header、內容區、卡片與氣泡列表使用較濃玻璃，降低區塊背景透明度；按鈕、輸入與切換維持原本濃度。聚焦框使用 `--glass-focus`，聚焦後仍保持透明。

操作語意：

| 語意 | 權杖 | 用途 |
| --- | --- | --- |
| 新增 | `--create` | 建立資料 |
| 編輯 | `--edit` | 進入或表示編輯 |
| 更新 | `--update` | 儲存變更 |
| 刪除 | `--delete` | 刪除操作 |
| 查詢 | `--query` | 搜尋與讀取 |
| 篩選 | `--filter` | 條件篩選 |

回饋狀態：

| 語意 | 權杖 | 用途 |
| --- | --- | --- |
| 提示 | `--info` | 一般說明 |
| 警告 | `--warning` | 需要注意但尚未失敗 |
| 錯誤 | `--error` | 錯誤狀態 |
| 成功 | `--success` | 操作完成 |
| 失敗 | `--failure` | 操作未完成 |

流程狀態：

| 語意 | 權杖 | 用途 |
| --- | --- | --- |
| 執行中 | `--running` | 正在處理。圖示使用旋轉效果 |
| 待處理 | `--pending` | 尚未開始或等待 |
| 啟用 | `--active` | 目前有效 |
| 停用 | `--disabled` | 目前無效 |
| 草稿 | `--draft` | 尚未發布 |
| 取消 | `--cancelled` | 已取消 |

每個語意色都有對應的 `--*-foreground`、`--*-glass` 與 `--*-glass-selected`。玻璃底保持透明，文字與圖示用語意色。不要把整張卡片或按鈕塗成實心色塊。`--destructive` 仍保留給既有危險樣式，刪除優先用 `--delete`。

按鈕選中也走色玻璃：底色改用 `--*-glass-selected`，比未選中更濃，但仍可透視背景。深色主題的選中玻璃濃度更高，降低透明度，方便分辨是否已選中。文字維持語意色，外框維持玻璃高光，不要用深色語意色描邊。不要用實心填充，也不要把選中文字改成 `--*-foreground`。沒有 `tone` 的選中按鈕使用 `--primary-glass-selected`。

按鈕內文字不換行。按鈕寬度跟著文字與內距展開，不要把文字擠成兩行。

### 字體

使用 `src/index.css` 的 `--font-sans`。頁面主要字級：

- 頁標題：`--type-title`，預設 32，class `text-title`
- 其餘文字：`--type-body`，預設 16，class `text-base`
- 指標數字：`--type-metric`，預設 24，class `text-metric`

字級只允許 16、24、32、40，行高等於字級加 8。在設計規範的間距與字級頁調整。

### 間距

頁面主要間距：

- 最小間距：`--space-min`，預設 8，對應 `gap-2`、`p-2`
- 一般間距：`--space`，預設 16，對應 `gap-4`、`p-4`
- 區塊上下內距：`--space-card-py`，預設 24，`gap-6` 沿用此值
- 區塊左右內距：`--space-card-px`，預設 24

間距只允許 8、16、24、32、40。一般間距預設 16。在設計規範的間距與字級頁調整。

### 圓角

圓角跟著區塊的短邊與面積比例縮放，才能維持視覺平衡。

- 殼層、卡片、抽屜、彈窗、氣泡：`--radius-panel`，預設 24，`GlassSurface` 依實際寬高縮放
- 輸入：`--radius-input`，預設 16，預設高度下為 16
- 文字按鈕、圖示按鈕、切換：圓角為短邊一半，形成膠囊或圓形
- 大區塊圓角上限：`--radius-max`，預設 24
- 圓角只允許 8、16、24、32、40。在設計規範的圓角頁調整。

## 模板

模板是頁面骨架。新頁面必須套進既有模板，不要自創第二套殼層。

### T1 應用殼層 `AppShell`

所有登入後頁面都包在 `AppShell`。殼層負責：

- 背景圖、上傳圖片或純色
- 導航
- Header
- 內容玻璃區
- Logo 循環切換導航
- Header 的「主題」按鈕與右側主題抽屜

外圈與區塊間距都是 16。導航與 Header 始終可見。

點擊 Logo 的循環：

1. `expanded`：左側完整導航
2. `collapsed`：左側收窄，只顯示分類首字
3. `top`：頂部橫向導航，Header 在導航下方

導航模式寫入 `localStorage` 的 `basedesign-nav`。切換導航時只更換殼層，目前頁面內容保持原狀，不要重新掛載。

全頁由外層 `ScrollArea` 捲動，Y 軸捲軸貼齊窗口右緣。導航與 Header 固定可見。內容玻璃區不自備 X / Y 捲軸，內容在區塊內左右滿版排列。內容區用滾輪與捲軸捲動，不要用滑鼠拖曳捲動，才能選取文字。導航過長時仍可捲動，但不顯示捲軸；導航拖曳捲動可從元件上開始。

小螢幕的 `expanded` 不把 256 側欄硬塞進畫面，改在 Header 下方顯示橫向分類，導航仍保持可見。

### 導航資訊架構

選單資料只放在 `features/nav/shareLogic/menu.ts`。節點只有兩種：

- `page`：可進入的頁面
- `group`：分類或子分類，底下可再放 `group` 或 `page`

允許混用，例如：

- 分類 + 子分類 + 頁面
- 分類 + 頁面
- 單獨頁面

規則：

- **首頁**永遠是第一個節點，路徑固定 `/`
- **設計規範**緊接在首頁之後，用來呈現目前已建立的畫面規範
- 展開側欄以樹狀列出，可開關分類與子分類；展開與收合使用 200ms 高度過渡
- 收窄模式只顯示第一層名稱的首字；滑鼠經過時在右側跳出氣泡列表，列出子選單或頁面
- 頂部橫向導航只保留第一層；滑鼠經過分類時在下方跳出氣泡列表
- 氣泡內若還有子分類，再向右跳出下一層氣泡
- 氣泡使用色玻璃、圓角 24、內距 8，並以 portal 掛出，避免被捲軸裁切
- 氣泡先定位再淡入；失焦或切到鄰近項目時立即消失，不做淡出，避免和下一個氣泡重疊閃爍
- 圖示可先隨機指定，之後再換成正式圖示
- 新增頁面時同步補路由；尚未有正式畫面的頁面先用預留頁

目前假資料約 30 個頁面，方便調整層級與捲動。

### T2 標準內容頁

每個內容頁固定這個順序：

```text
PageHeader
└── 頁面主體（grid gap-6 或 gap-4）
    ├── 主要模組
    ├── LoadingState / ErrorState / EmptyState
    └── 列表或細節
```

`PageHeader` 必填 `title`、`description`。`eyebrow` 用英文短標，例如 `Overview`、`System`、`Records`。右側 `actions` 只放該頁主操作，使用 `GlassButton variant="capsule"`。

參考：`SystemPage`、`ExamplePage`。

### T3 總覽頁

總覽頁用指標卡加作業卡：

```text
PageHeader
指標列：StatCardGrid + StatCard
作業列：主卡 + 輔卡
```

統計小卡使用 `StatCard`。有 `hint` 時，標籤與說明在左，數值在右並垂直置中。未提供 `hint` 時，標籤在上、數值在下。數值使用 `--type-metric`。可套用語意色，數值走對應權杖，卡片本身保持色玻璃。上下內距由 `--stat-card-padding-py` 決定，預設 8；左右內距由 `--stat-card-padding-px` 決定，預設 16。兩者只允許 8、16、24、32、40，可在設計規範的卡片頁調整。排列使用 `StatCardGrid`，每列張數由 `--stat-card-columns` 決定，預設 3，可在設計規範的卡片頁調整；超過或畫面變窄時自動換列。不要在總覽頁放長表單。

參考：`DashboardPage`。

### T4 列表加表單頁

資料作業頁固定：

```text
PageHeader（含重新整理）
GlassCard 表單
LoadingState 或 ErrorState 或列表
```

表單用 `TextField`、`NumberField`、`SelectField`、`TextAreaField`、`SearchField`，送出用 `GlassButton type="submit" variant="capsule"`。`SearchField` 有內容時，查詢框內右側顯示清除按鈕。`NumberField` 可輸入任意數字，不必是 8 的倍數。日期與時間用 `DateField`、`TimeField`、`DateTimeField`，一律以台北時間為準。區間以 ~ 連接，欄位可直接鍵入。點擊欄位即打開選擇器。未指定值時，單值預設當天，區間預設當月。區間欄位點擊開始日期會選取開始日期，點擊結束日期會選取結束日期，點擊輸入框其餘位置時游標在最後。新增區塊用 `FormSection`，欄位依 `--form-columns` 排列，預設一列 2 個，每列欄位數可直接輸入正整數，超過或畫面變窄時自動換列。備註與查詢預設佔滿一列。列表一筆資料一張 `GlassCard`。

參考：`ExamplePage`。

### T5 狀態頁區塊

同一 feature 的畫面狀態只能出現一種：

| 狀態 | 模組 |
| --- | --- |
| 長條提示 | `StatusBanner`，放在提示規範。滿版色玻璃，標題與內文可自訂；提示、警告、錯誤、成功、失敗、執行中、待處理、啟用、停用、草稿、取消各自使用對應 `tone`。狀態色在提示頁調適 |
| 載入中 | `LoadingState`，圖示旋轉，骨架掃光 |
| 失敗 | `ErrorState` |
| 成功但無資料 | `EmptyState` |
| 成功有資料 | 該 feature 的列表或細節 |

不要在頁面裡手寫另一套錯誤紅字區塊。

### T6 設計規範頁

設計規範頁用來對照目前實作，不另做第二套外觀。每個規範頁固定這個順序：

```text
PageHeader
預覽呈現（標題右側「調適」按鈕開啟調適抽屜）
使用說明
引用方式
參數說明
```

四段內容都放在 `GlassCard`。目錄來源是 `features/design-spec/shareLogic/catalog.tsx`。

規則：

- 導航分類名稱固定為「設計規範」
- 一項規範對應一頁，路徑使用 `/design-spec/<kebab-case>`
- 新建立的設計規範必須同步新增目錄項目、導航頁面與預覽，並用上述四段呈現
- 可調整的權杖放在該規範頁的調適抽屜，不要集中到主題抽屜
- 該頁所有預覽內容都放在預覽呈現；有可調整權杖時，標題右側放「調適」按鈕
- 「調適」開啟由右向左的 `GlassDrawer`，不使用遮罩、點擊外部不收合，並推擠頁面內容，調整後立即反映在預覽呈現
- 每個調適項目在同一列顯示名稱、輸入框與還原圖示，還原圖示只還原該筆參數
- 調適抽屜最下方固定顯示該模組的元件參數，提供複製按鈕，內容使用 `ScrollArea` 的 Y 捲軸
- 預覽必須使用目前實作的模組，不要另畫示意圖充數
- 預覽內相關內容以卡片區塊包裹，同一組欄位或元件放在同一張卡片，避免欄位直接鋪滿預覽區
- 引用方式列出實際 import 與最小範例
- 參數說明分成使用參數與設計參數。使用參數是引用時可使用的參數；設計參數是調整設計規範時使用的參數。兩組都以 Markdown 表格呈現名稱、型別、預設與說明

目前規範頁：

| 路徑 | 名稱 |
| --- | --- |
| `/design-spec/colors` | 配色 |
| `/design-spec/buttons` | 按鈕 |
| `/design-spec/forms` | 表單 |
| `/design-spec/cards` | 卡片 |
| `/design-spec/toggles` | 切換 |
| `/design-spec/states` | 狀態 |
| `/design-spec/tooltip` | 提示 |
| `/design-spec/spacing` | 間距與字級 |
| `/design-spec/radius` | 圓角 |
| `/design-spec/glass` | 玻璃 |
| `/design-spec/header` | 導航 |
| `/design-spec/scroll` | 捲軸 |
| `/design-spec/drawer` | 抽屜 |
| `/design-spec/dialog` | 彈窗 |
| `/design-spec/time` | 時間 |
| `/design-spec/table` | 表格 |

## 模組

### 殼層模組

| 模組 | 路徑 | 用途 |
| --- | --- | --- |
| `AppShell` | `components/layout/AppShell.tsx` | 唯一頁框 |
| `PageHeader` | `pages/shareLogic/PageHeader.tsx` | 每頁標題區 |
| `ThemeButton` | `features/theme/ThemeButton.tsx` | Header 的「主題」按鈕，開啟右側抽屜 |
| `ThemeToggle` | `features/theme/ThemeToggle.tsx` | 抽屜內的淺色 / 深色 |
| `GlassDrawer` | `components/ui/drawer/glass-drawer.tsx` | 可指定方向展開的抽屜，預設由右向左；左側貼齊內容區塊且上緣從 Header 下方開始，上方在 Header 下方；`footer` 可自訂並固定顯示在底部；`footerLeft` / `footerRight` 可分別放入靠左、靠右內容；`footerAlign` 預設靠右；`push` 可推擠頁面內容，預設不推擠；`closeOnOutside` 有遮罩預設 `true`，無遮罩預設 `false`；多個抽屜時最後點擊的在上層；內距走 `--drawer-padding-top`、`--drawer-padding-right`、`--drawer-padding-bottom`、`--drawer-padding-left` |
| `GlassDialog` | `components/ui/dialog/glass-dialog.tsx` | 置中彈窗；`size` 可為 sm / md / lg / auto 或自訂 px；可設定遮罩、header、footer、內距與九宮格位置；`closeOnOutside` 有遮罩預設 `true`，無遮罩預設 `false`；內容過長時在彈窗內 Y 軸捲動 |
| `ColorPicker` | `components/ui/color/color-picker.tsx` | 色彩檢視器，含色域、色相與色碼 |
| `OpacitySlider` | `components/ui/color/opacity-slider.tsx` | 透明度調整桿 |
| `ThemeEditor` | `features/theme/ThemeEditor.tsx` | 設計規範頁的調適按鈕與調適抽屜 |
| `NavProvider` | `features/nav/` | 導航模式 |
| `NavMenu` | `features/nav/NavMenu.tsx` | 分類、子分類、頁面選單 |
| `NavFlyout` | `features/nav/NavFlyout.tsx` | 收窄 / 橫向的氣泡子選單 |
| `ScrollArea` | `components/ui/scroll/ScrollArea.tsx` | 統一上下 / 左右捲軸 |

頁面不得再做第二個側欄、第二個頂欄，或自己做主題切換。Header 只放「主題」按鈕。淺色 / 深色與背景在主題抽屜內設定。主題抽屜不使用遮罩；點擊抽屜區塊以外不會收合。配色、按鈕、玻璃、間距、字級、圓角與其他權杖在對應設計規範頁調整。背景選擇寫入 `localStorage` 的 `basedesign-background`，自訂權杖寫入 `basedesign-tokens`。

### 玻璃模組

畫面可見元件優先使用 Website Glass：

| 模組 | 用途 | 規則 |
| --- | --- | --- |
| `GlassSurface` | 殼層大區塊 | `radius={24}`，`tint={0.4}`，殼層與卡片加上 `panel`；深色主題的 `panel` 玻璃較濃 |
| `GlassCard` | 內容卡片 | 預設圓角 24、上下與左右內距 16，並使用 `panel` |
| `StatCard` | 統計小卡 | 有 `hint` 時標籤與說明在左、數值在右並垂直置中；未提供 `hint` 時標籤在上、數值在下；數值用 `text-metric`；可套用 `tone`；上下內距走 `--stat-card-padding-py`，預設 8；左右內距走 `--stat-card-padding-px`，預設 16 |
| `StatCardGrid` | 統計小卡排列 | 每列張數走 `--stat-card-columns`，預設 3；超過或畫面變窄時自動換列 |
| `GlassButton` | 按鈕 | 文字按鈕必須 `variant="capsule"`；圖示按鈕用預設 `icon`；尺寸 `sm` / `md` / `lg`，預設 `md`；配色用 `tone`；選中用 `selected`，保持色玻璃並改用 `--*-glass-selected`，可多選；按鈕內文字不換行 |
| `GlassInput` | 輸入 | 頁面表單優先包在 `TextField`、`NumberField`、`SearchField` |
| `GlassTextarea` | 備註 | 頁面表單優先包在 `TextAreaField` |
| `GlassSelect` | 下拉 | 頁面表單優先包在 `SelectField`；可查詢、可複選 |
| `GlassToggleGroup` | 分段切換 | 選中指示器貼齊內部按鈕；主題切換已封裝，不要重做 |
| `GlassTable` | 資料表格 | 以 `config` 設定 `data`、`card`、`header`、`content`、`footer`；`card.fieldSelection`、`content.fixedColumn.checkBox`、`content.yScroll.display`、`content.wrap` 預設 `false`；`content.wrap` 為 false 時，超過資料最大寬度的文字以省略符號顯示，為 true 時在寬度內換行；`content.hideField` 與 `content.fixedColumn.left` / `right` 使用逗號分隔的欄位名稱；`content.edit.mode` 為 `batch` 或 `Single`，`execution` 列出可編輯欄位，支援 `input`、`select`、`date`、`datetime`、`time`；header 左側為 title，可加自定義元件；header 右側為查詢框與複製、CSV、Excel、欄位圖示，查詢框高度與右側圖示列同為 32，寬度 160，有內容時右側顯示清除按鈕，圖示使用切換列樣式。查詢只篩選目前顯示的欄位，不篩選隱藏欄位。Excel 下載 `.xlsx`。欄位圖示在 Excel 右側，點擊後列出欄位與勾選框，勾選為顯示、取消勾選為隱藏。選單最上方固定為全選，勾選後顯示全部欄位，取消勾選後全部不顯示。欄位選單寬度 160，列表列高 32。`card.fieldSelection` 設為 `true` 時在表格上方顯示欄位選擇區塊，以 `GlassButton` 列出所有欄位名稱，被選中的欄位才會顯示，選取狀態與欄位圖示選單同步。區塊 header 右側有恢復、全選、取消。恢復回到預設顯示的欄位，`defaultHidden` 為 `true` 的欄位不會選取；全選顯示全部欄位；取消隱藏全部欄位。欄位建置時可用 `defaultHidden` 設為預設隱藏。拖曳欄位選擇區塊內的按鈕可調整欄位順序，拖曳時預覽排列，放手後才確認換位。footer 左側為資料筆數，中間為相黏式頁碼切換，樣式同 GlassToggleGroup，高度與上一頁、下一頁圖示同為 32，選定頁指示為圓圈，左右留 4 間距，最右側為筆數選單，圓角與頁碼列同為膠囊，數字在下拉符號左側空白處置中。筆數可選 10、20、50、100，預設 10。上一頁與下一頁使用圖示。點擊欄位名稱可循環切換升序、降序與恢復原本順序，排序後回到第一頁。接著點擊其他欄位名稱會依點擊順序加入多欄排序，並以圓形外框顯示排序順序，樣式同選定頁的圓圈。各欄位各自循環，恢復時只移除該欄位的排序。隱藏欄位時會一併移除該欄位的排序。排序圖示始終靠右，名稱在左側剩餘空間置中。長按欄位名稱後可拖曳調整欄位順序。拖曳時以整欄快照跟隨，並預覽排列，放手後才確認換位。`content.fixedColumn.checkBox` 為 `true` 時欄位名稱前顯示固定勾選框，循環點擊依序為固定在左側、固定在右側、取消固定。固定後欄位留在原位置，不變更欄位順序，橫向捲動到邊緣時保持可見。欄位建置時可指定 `pinned` 固定欄位：`true` 或 `start` 固定在左側，`end` 固定在右側，橫向捲動時保持可見。固定欄背景使用與區塊相同的霧化玻璃，透明度走 `--glass-opacity-card`，不另外改色。橫向捲動時後方資料會被霧化，避免干擾查看。`hideField` 或 `defaultHidden` 隱藏的是整欄，表頭與資料一起不顯示。滑鼠在表格範圍內時，滾輪只捲動表格，不帶動全窗口 Y 軸。`Single` 啟用單筆編輯，最右側固定顯示操作欄；點擊編輯圖示或雙擊該列開始編輯，操作欄改為儲存與刪除圖示，編輯相關圖示的背景使用霧面玻璃；`Ctrl+Enter` 更新，`Esc` 或點擊該列以外取消，點擊編輯時開啟的下拉選單或選擇器，或操作表格 X 軸捲軸不會取消。`batch` 啟用批量編輯，點擊懸浮送出圖示後以彈窗列出變更內容，確認後才更新；懸浮送出圖示聚焦時使用選中色玻璃與聚焦光暈。欄位可用 `edit` 設定編輯方式，`false` 為不可編輯。`content.yScroll.display` 為 `true` 時維持固定高度與上下捲動，顯示列數由 `columns` 設定；`false` 時依目前頁列數展開，不顯示 Y 軸。下拉頁面時，欄位名稱固定在頁面 header 下方，直到目前表格資料結束。表格資料橫向捲動時，欄位名稱會一起移動並保持對齊。表格內 Y 軸在資料右側，X 軸在資料下方，不與資料重疊。表格排版走 `--table-*` 權杖，可在表格規範頁調整，並可輸入任意非負整數。預設區塊內距 24、內圓角 24、列高 40、儲存格左右內距 8、資料最大寬度 256、Header 與表格間距 4、表格與 Footer 間距 4、橫向捲軸與資料間距 8、橫向捲軸佔位 16、Header 內元件間距 16、查詢框寬度 160、查詢框與操作列間距 8、操作列高度 32、欄位選單寬度 160、欄位選單列高 32、欄位選單內距 8、欄位選單最大高度 256、欄位選擇與表格間距 16、欄位選擇標題列間距 16、欄位選擇按鈕間距 8、欄位名稱內元件間距 8、固定勾選框尺寸 16、排序順序圓圈尺寸 24、Footer 內元件間距 16、頁碼列間距 8、選定頁左右間距 4、頁碼最小寬度 32、筆數選單寬度 96、筆數選單與單位間距 8、操作欄寬度 88、操作圖示間距 8、批量送出右側距離 16、批量送出底部距離 32、輸入 / 時間 / 日期 / 日期時間編輯最小寬度 96 / 128 / 144 / 224、可見列數 10。內部使用 TanStack Table 處理資料、TanStack Virtual 渲染可見列，表格骨架使用 shadcn `table.tsx` |
| `GlassDrawer` | 抽屜 | `side` 可為 `left` / `right` / `top` / `bottom`，預設 `right`；左側貼齊內容區塊且上緣從 Header 下方開始；上方在 Header 下方展開收合且寬度同內容區塊；下方寬度同內容區塊；外圈 16、圓角 24；各方向玻璃透明度與遮罩以由右向左為準；內距分成 `--drawer-padding-top`、`--drawer-padding-right`、`--drawer-padding-bottom`、`--drawer-padding-left`，預設上、下、左 16、右 8，只允許 8、16、24、32、40；`footer` 可自訂並固定顯示在底部，內容捲動時仍可見；`footerLeft` / `footerRight` 可分別放入靠左、靠右的元件內容；未指定左右內容時，`footerAlign` 可為 `left` / `right`，預設 `right`；主題抽屜不使用遮罩；`push` 可設定是否推擠頁面內容，預設 `false`，空間不足時改為覆蓋；`closeOnOutside` 可設定點擊抽屜以外是否收合，有遮罩預設 `true`，無遮罩預設 `false`；多個抽屜同時展開時，最後點擊的層級較高，被蓋住的抽屜再點觸發按鈕會提到最上層，Escape 或點擊外部只收合最上層 |
| `GlassDialog` | 彈窗 | `size` 可為 `sm` / `md` / `lg` / `auto` 或自訂 px，預設 `md`；自訂 px 對齊 8 的倍數；`height` 預設 `auto`；`overlay`、`closeOnEscape`、`showClose` 預設 `true`；`closeOnOutside` 可設定點擊彈窗以外是否收合，有遮罩預設 `true`，無遮罩預設 `false`；`header` 可自訂；`footer` / `footerLeft` / `footerRight` 可自訂並固定顯示在底部；內容過長時在彈窗內 Y 軸捲動，header 與 footer 固定；`position` 為九宮格，預設 `center`；外圈 16、圓角 24；內距分成 `--dialog-padding-top`、`--dialog-padding-right`、`--dialog-padding-bottom`、`--dialog-padding-left`，預設上、下、左 16、右 8，只允許 8、16、24、32、40；玻璃透明度走 `--glass-opacity-dialog` |

`button.tsx`、`input.tsx`、`card.tsx`、`table.tsx` 是 shadcn 底層檔，新畫面不要直接拿來當主視覺。表格畫面使用 `GlassTable`。

### 組合模組

| 模組 | 用途 |
| --- | --- |
| `TextField` | 標籤、文字輸入、提示、錯誤 |
| `NumberField` | 標籤、數字輸入、加減按鈕、提示、錯誤。可輸入任意數字，不必是 8 的倍數 |
| `SelectField` | 標籤、下拉選單；可查詢、可複選。選項間距走 `--select-option-gap`，預設 0。選項高度 `--select-option-height` 預設 40、選項內選中色塊高度 `--select-option-selected-height` 預設 32、左右內距 `--select-option-px` 預設 16、圓角 `--select-option-radius` 預設 24、圖示間距 `--select-option-icon-gap` 預設 0、圖示尺寸 `--select-option-icon-size` 預設 16。複選後欄位內已選色塊高度 `--select-chip-height` 預設 32，可在設計規範的表單頁調整 |
| `TextAreaField` | 標籤、備註、提示、錯誤 |
| `SearchField` | 查詢框；可帶或不帶送出按鈕，按鈕名稱可定義。有內容時，查詢框內右側顯示清除按鈕 |
| `FormSection` | 新增區塊：title、各式元件、footer。欄位依 `--form-columns` 排列，預設一列 2 個，每列欄位數可直接輸入正整數，超過或畫面變窄時自動換列。備註與查詢預設佔滿一列 |
| `DateField` | 日期選擇。格式 YYYY-MM-DD。可單日或區間。區間以 ~ 連接。可直接鍵入。點擊欄位即打開選擇器。未指定值時單日預設當天、區間預設當月。區間點擊開始日期選取開始，點擊結束日期選取結束，點擊輸入框其餘位置時游標在最後。可切換西元 / 民國。選擇器依內容決定寬度。點擊年份可選年份，點擊月份可選月份 |
| `TimeField` | 時間選擇。格式 HH:mm:ss。可單時間或區間。區間以 ~ 連接。可直接鍵入。點擊欄位即打開選擇器。未指定值時單時間預設當下、區間預設當天 00:00:00 ~ 23:59:59。區間點擊開始時間選取開始，點擊結束時間選取結束，點擊輸入框其餘位置時游標在最後。選擇器依內容決定寬度 |
| `DateTimeField` | 日期時間選擇。格式 YYYY-MM-DD HH:mm:ss。可單值或區間。區間以 ~ 連接。可直接鍵入。點擊欄位即打開選擇器。未指定值時單值預設當天當下、區間預設當月。區間點擊開始日期時間選取開始，點擊結束日期時間選取結束，點擊輸入框其餘位置時游標在最後。選擇器依內容決定寬度。點擊年份可選年份，點擊月份可選月份 |
| `GlassTooltip` | 聚焦或滑過後的說明。滑鼠可移入並選取文字。淺色頁面用深色玻璃，深色頁面用淺色玻璃。位置依空間在上下左右調整，預設先試上方與下方。同一時間只顯示一個提示。不要使用瀏覽器原生 `title` |
| `StatusBanner` | 滿版長條提示，歸在提示規範。色玻璃，標題與內文可自訂，各狀態使用對應 `tone`。狀態色在提示頁調適 |
| `LoadingState` | 讀取中。說明旁有旋轉圖示，骨架使用掃光動畫 |
| `ErrorState` | 失敗與重試 |
| `EmptyState` | 空白列表 |
| `Badge` | 短狀態，例如「離線」 |

### Feature 模組

一個業務一塊畫面，放在 `features/<領域>/`：

- 畫面元件
- 對應 hook
- 不直接組路由

頁面只負責排列 feature 與 `PageHeader`。

## 頁面組裝規則

新增一頁時依序做：

1. 在 `pages/<page>/` 新增頁面資料夾與主檔，先放 `PageHeader`
2. 主體用既有模板 T2、T3 或 T4
3. 需要的資料畫面做成 `features/` 模組
4. 在 `app/router.tsx` 掛到 `AppShell` 底下
5. 在 `features/nav/shareLogic/menu.ts` 把頁面掛到正確的分類或子分類；**首頁**維持第一個
6. 若新增的是設計規範，依 T6 補上預覽、使用說明、引用方式、參數說明

正式頁面目前是：

| 路徑 | 名稱 |
| --- | --- |
| `/` | 首頁 |
| `/design-spec/*` | 設計規範 |
| `/system` | 系統狀態 |
| `/examples` | 資料管理 |

其餘選單頁先走預留頁，之後再換成真實畫面。

## 一致性檢查

改完畫面後至少確認：

- 間距、圓角、字級、元件高度都是 8 的倍數
- 沒有新的實心白卡片或另一套按鈕
- 淺色與深色都可讀，玻璃仍看得到背景
- 深色主題的殼層與卡片區塊比淺色更濃，背景透視較低
- 選中按鈕仍是色玻璃，沒有實心填充
- 按鈕內文字不換行
- 深色主題的選中按鈕比未選中更濃，可直覺分辨
- 輸入聚焦後仍透明，並出現色玻璃外框
- 表單欄位使用 TextField、NumberField、SelectField、TextAreaField、SearchField，不要另做一套輸入外觀
- 新增區塊欄位依每列欄位數排列，每列欄位數可直接輸入正整數，超過或畫面變窄時自動換列
- 數字輸入可輸入任意數字，不必是 8 的倍數
- 日期與時間一律以台北時間為準。日期 YYYY-MM-DD，時間 HH:mm:ss，日期時間 YYYY-MM-DD HH:mm:ss。可切換西元 / 民國，可選單值或區間。區間以 ~ 連接。欄位可直接鍵入。點擊欄位即打開選擇器。未指定值時，單值預設當天，區間預設當月。區間欄位點擊開始日期會選取開始日期，點擊結束日期會選取結束日期，點擊輸入框其餘位置時游標在最後。選擇器中文化，星期一為起始日，左側提供前兩個月、上月、本月、上週、本週、今天。選擇器寬度依內容決定，不跟著欄位拉滿。左側快速選擇依文字決定寬度。點擊年份可選年份，點擊月份可選月份
- 三種導航模式都看得到導航與 Header
- 點擊 Logo 切換導航時，目前頁面內容保持原狀
- 目前頁面只用 `--nav-active` 底色標示，不要加外框
- 首頁永遠在選單第一個，分類層級與 `menu.ts` 一致
- 全頁使用同一套 `ScrollArea` 捲動，Y 軸貼齊窗口右緣，滾輪可上下捲；內容區不可用滑鼠拖曳捲動，以便選取文字
- 內容區塊左右滿版，不出現 X 捲軸
- 導航可捲動但不顯示捲軸
- 會打 API 的區塊有載入、空白、失敗
- 小螢幕沒有被側欄擠壓到無法操作

## 禁止事項

- 不要在頁面寫死色碼、一次性陰影或非 8 倍數尺寸
- 不要恢復「跟隨系統」主題
- 不要把殼層改回貼齊無縫的滿版色塊，區塊縫與圓角要保留
- 不要為單頁另做導航或 Header
- 不要用實心不透明面板蓋住背景圖
- 不要把選中按鈕做成實心色塊
- 不要讓按鈕內文字換行
- 不要在 `pages` 直接 `fetch`
- 不要在頁面自做另一套捲軸
- 不要讓內容玻璃區再出現自己的 X / Y 捲軸
- 不要把首頁從選單第一位移開
- 不要新增設計規範卻沒有對應頁面，或頁面缺少預覽、使用說明、引用方式、參數說明

## 對應實作

| 規範 | 實作位置 |
| --- | --- |
| 權杖、背景、主題色 | `apps/web/theme-defaults.json` |
| 殼層模板 | `apps/web/src/components/layout/AppShell.tsx` |
| 頁首模板 | `apps/web/src/pages/shareLogic/PageHeader.tsx` |
| 玻璃模組 | `apps/web/src/components/ui/` 各類別資料夾，統一由 `index.tsx` 匯出 |
| 狀態模組 | `LoadingState`、`ErrorState`、`EmptyState` |
| 提示模組 | `GlassTooltip`、`StatusBanner` |
| 主題、背景、自訂權杖與導航 | `features/theme/`、`features/nav/` |
| 抽屜 | `apps/web/src/components/ui/drawer/glass-drawer.tsx` |
| 彈窗 | `apps/web/src/components/ui/dialog/glass-dialog.tsx` |
| 選單資料 | `apps/web/src/features/nav/shareLogic/menu.ts` |
| 統一捲軸 | `apps/web/src/components/ui/scroll/ScrollArea.tsx` |
| 表單 | `TextField`、`NumberField`、`SelectField`、`TextAreaField`、`SearchField`、`FormSection` |
| 時間 | `DateField`、`TimeField`、`DateTimeField` |
| 表格 | `GlassTable`（TanStack Table、TanStack Virtual、shadcn `table.tsx`） |
| 設計規範目錄與四段呈現 | `apps/web/src/features/design-spec/` |
