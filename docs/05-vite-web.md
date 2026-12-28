# 05 Vite 前端結構

## 定位

`apps/web` 是使用者看到的介面。它只透過 HTTP 呼叫 `apps/api`，不接觸 Rust，也不保存後端機密。

使用者角色是 Designer，前端結構要讓畫面、元件、資料請求分開，方便直接在程式碼裡改 UI。

## 技術選擇

| 項目 | 選擇 | 原因 |
| --- | --- | --- |
| 建置 | Vite | 開發啟動快，適合迭代畫面 |
| UI | React | 元件模型清楚，生態完整 |
| 語言 | TypeScript | 與 contracts 共用型別 |
| 路由 | React Router | 頁面邊界明確 |
| 樣式 | Tailwind CSS v4 | 以 utility 與 CSS 變數管理畫面 |
| 元件庫 | shadcn/ui（radix-nova） | 基礎元件可直接改原始碼 |
| 請求 | `fetch` 封裝 | 本階段不引入過重的資料層 |

shadcn/ui 元件放在 `components/ui`，可依畫面需求修改。API 契約不跟元件庫綁在一起。

## 目錄

```text
apps/web/
├── components.json            # shadcn/ui 設定
├── package.json
├── tsconfig.json
├── vite.config.ts
├── theme-defaults.json        # 主題與模組預設參數
├── index.html
├── .env.example
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css              # Tailwind 與 shadcn 主題權杖後備值
    ├── shareLogic/
    │   └── utils.ts           # cn() 等全站共用
    ├── lib/
    │   └── utils.ts           # 轉出 shareLogic，供 shadcn 別名使用
    ├── app/
    │   ├── router.tsx         # 路由表
    │   └── providers.tsx      # 全域 Provider
    ├── pages/
    │   ├── shareLogic/
    │   │   └── PageHeader.tsx # 各頁共用頁首
    │   ├── dashboard/
    │   │   └── DashboardPage.tsx
    │   ├── system/
    │   │   └── SystemPage.tsx
    │   ├── examples/
    │   │   └── ExamplePage.tsx
    │   ├── design-spec/
    │   │   └── DesignSpecPage.tsx
    │   └── placeholder/
    │       └── PlaceholderPage.tsx
    ├── features/
    │   ├── theme/
    │   │   ├── shareLogic/
    │   │   │   └── theme.ts
    │   │   ├── ThemeProvider.tsx
    │   │   └── ThemeToggle.tsx
    │   ├── nav/
    │   │   ├── shareLogic/
    │   │   │   ├── menu.ts
    │   │   │   ├── nav.ts
    │   │   │   ├── flyout-chain.ts
    │   │   │   └── useFlyoutHover.ts
    │   │   ├── NavProvider.tsx
    │   │   ├── NavMenu.tsx
    │   │   └── NavFlyout.tsx
    │   ├── health/
    │   │   ├── shareLogic/
    │   │   │   └── useHealth.ts
    │   │   └── HealthPanel.tsx
    │   ├── example/
    │   │   ├── shareLogic/
    │   │   │   └── useExamples.ts
    │   │   ├── ExampleList.tsx
    │   │   └── ExampleForm.tsx
    │   └── design-spec/
    │       ├── shareLogic/
    │       │   ├── types.ts
    │       │   └── catalog.tsx
    │       ├── SpecDoc.tsx
    │       └── *Preview.tsx
    ├── components/
    │   ├── layout/
    │   │   └── AppShell.tsx
    │   └── ui/                # shadcn 元件與畫面組合元件
    │       ├── shareLogic/
    │       │   └── glass-motion.ts
    │       ├── glass.tsx
    │       ├── glass-button.tsx
    │       ├── glass-card.tsx
    │       ├── glass-input.tsx
    │       ├── glass-toggle-group.tsx
    │       ├── button.tsx
    │       ├── input.tsx
    │       ├── label.tsx
    │       ├── card.tsx
    │       ├── badge.tsx
    │       ├── alert.tsx
    │       ├── skeleton.tsx
    │       ├── ScrollArea.tsx
    │       ├── TextField.tsx
    │       ├── EmptyState.tsx
    │       ├── ErrorState.tsx
    │       └── LoadingState.tsx
    ├── api/
    │   ├── shareLogic/
    │   │   └── client.ts      # fetch 封裝、錯誤轉譯
    │   ├── health.ts
    │   └── example.ts         # 對應 /api/v1/examples
    └── vite-env.d.ts
```

資料夾規則與 [07-conventions.md](07-conventions.md) 相同：資料夾是主單位，同一層共用邏輯放 `shareLogic/`。

## 分層規則

- `pages`：組裝版面與 feature，不直接 `fetch`
- `features`：單一業務畫面與 hook
- `components/ui`：shadcn 基礎元件，以及 TextField、EmptyState 這類組合元件
- `components/layout`：頁框、導覽
- `api`：唯一發出 HTTP 的地方
- `theme-defaults.json`：主題與各模組預設參數的管理來源
- `src/index.css`：Tailwind 與 shadcn 主題權杖的後備值
- 路徑別名 `@/` 指向 `apps/web/src`
- 頁面以資料夾為單位，例如 `pages/dashboard/DashboardPage.tsx`
- 同一層共用邏輯放該層 `shareLogic/`，不要把共用 hook 散落在頁面主檔旁

畫面元件不得寫死後端網址。基底 URL 只來自 `import.meta.env.VITE_API_BASE_URL`。

## 開發代理

`vite.config.ts` 將 `/api` 代理到 `http://localhost:3000`，避免本機 CORS 干擾畫面開發。  
正式環境的基底 URL 仍由環境變數決定。

## 畫面狀態

每個會打 API 的 feature 都要處理：

- 載入中
- 成功有資料
- 成功但空白
- 失敗（顯示 API 回傳的 `message`）

## 設計權杖

主題預設寫在 `theme-defaults.json`，並以後備值保留在 `src/index.css` 的 CSS 變數，例如 `--background`、`--foreground`、`--primary`、`--destructive`、`--radius`。整體使用乾淨的莫蘭迪色系，淺色玻璃為霧白冷灰，深色玻璃為深藍灰。操作語意用 `--create`、`--edit`、`--update`、`--delete`、`--query`、`--filter`；回饋狀態用 `--info`、`--warning`、`--error`、`--success`、`--failure`；流程狀態用 `--running`、`--pending`、`--active`、`--disabled`、`--draft`、`--cancelled`。

畫面使用 Tailwind class 對應這些權杖，例如 `bg-background`、`text-muted-foreground`、`border-border`。不要在元件裡寫死一次性色碼。

新增 shadcn 元件：

```text
npx shadcn@latest add <component> -c apps/web
```

## 介面風格

前端是企業級自訂管理平台，視覺套用 Website Glass（Apple Liquid Glass）。模板、模組、權杖與檢查清單以 [10-design-system.md](10-design-system.md) 為準。

- 只提供淺色與深色，可在頂欄切換
- 主題與模組預設參數定義在 `theme-defaults.json`
- 玻璃元件來自 Website Glass，依類別放在 `components/ui/<類別>/`，統一由 `components/ui/index.tsx` 匯出
- 新頁面套用既有殼層與頁面模板，不另做第二套外觀

## 本階段最小頁面

- `/`：首頁
- `/design-spec/*`：設計規範，每頁固定預覽、使用說明、引用方式、參數說明。參數說明分成使用參數與設計參數。預覽內相關內容以卡片區塊包裹
- `/system`：系統狀態，呼叫 `/health`
- `/examples`：資料管理，列表與建立表單
- 其餘選單頁：預留頁，對應 `features/nav/shareLogic/menu.ts` 的假資料

這些頁面用來驗證管理平台骨架。導航已先用約 30 筆分類假資料，方便調整層級。

## 本階段不做

- SSR
- 登入頁
- 直接讀取 Rust 或 Node 原始碼
