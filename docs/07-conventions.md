# 07 命名與實作慣例

## 語言與命名

| 對象 | 慣例 | 範例 |
| --- | --- | --- |
| Rust crate | kebab-case | `core-napi` |
| Rust 模組、函式 | snake_case | `create_example` |
| Rust 型別 | PascalCase | `ExampleService` |
| TS 檔名（元件） | PascalCase；shadcn 產生檔維持小寫 | `ExampleList.tsx`、`button.tsx` |
| TS 檔名（非元件） | kebab-case 或領域.角色 | `example.service.ts` |
| TS 型別 | PascalCase | `CreateExampleRequest` |
| TS 函式、變數 | camelCase | `listExamples` |
| HTTP 路徑 | kebab-case、複數名詞 | `/api/v1/examples` |
| JSON 欄位 | camelCase | `createdAt` |
| 環境變數 | UPPER_SNAKE | `API_PORT` |
| 錯誤碼 | UPPER_SNAKE | `EXAMPLE_NOT_FOUND` |
| CSS 權杖 | kebab-case | `--background`、`--primary` |

## 檔案放置

- 一個領域一個資料夾，不把所有 route 堆在單檔
- 測試檔與被測檔同層，或放該專案的 `tests/`
- 不在 `src/` 根目錄堆業務檔
- 資料夾是主單位，例如一個頁面、一個 feature、一個 API module
- 同一層有兩個以上檔案共用的邏輯，放到該層的 `shareLogic/`
- `shareLogic` 只放共用內容，不放頁面主檔或單檔專用邏輯
- 子資料夾可以有自己的 `shareLogic/`，只服務該層，不自動上升
- 只有上層多個資料夾都要用時，才把內容提升到上層 `shareLogic/`
- 禁止跨層直接掏別的資料夾內部檔；共用入口走該層對外主檔或 `shareLogic`

結構範例：

```text
資料夾A/
├── shareLogic/          # A 這一層共用
├── 檔案AA
├── 檔案AB
├── 檔案AC
└── 資料夾B/
    ├── shareLogic/      # 只給 B 內部共用
    ├── 檔案BA
    ├── 檔案BB
    └── 檔案BC
```

### UI 模組

`apps/web/src/components/ui/` 依模組類別分資料夾，例如 `table/`、`time/`、`form/`。

- 模組實作、測試與專屬邏輯放在該類別資料夾，專屬共用邏輯放在 `<類別>/shareLogic/`
- 每個類別以 `<類別>/index.ts` 匯出該類別的元件
- `components/ui/index.tsx` 統一匯出所有類別，外部一律從 `@/components/ui` 引用
- `components/ui` 內部跨類別引用使用 `@/components/ui/<類別>`，避免循環引用
- 同一類別內使用相對路徑引用
- 多個類別共用的邏輯放在 `components/ui/shareLogic/`
- 功能較多的模組再依功能分子資料夾，每個功能以 `index.ts` 對外提供入口，跨功能共用的型別與常數放在模組的 `shareLogic/`。例如 `table/` 分為 `config`、`data`、`column`、`pin`、`edit`、`header`、`content`、`footer`

## 匯入方向

```text
pages → features → components
pages / features → api
api（web） → contracts
routes → modules → core plugin
core-napi → core
```

禁止反向匯入。發現循環依賴時，把共用型別下沉到 `contracts` 或 `core`。

## 錯誤處理

- Rust：回傳 `Result`，庫程式碼避免 `unwrap` / `expect`（測試除外）
- napi：把 `CoreError` 轉成 JS Error，附上 `code`
- API：集中在 error handler 轉成統一 JSON
- 前端：`api/shareLogic/client.ts` 把非 2xx 轉成可顯示錯誤

各層都記錄錯誤，但只有 API 決定 HTTP 狀態碼。

## 日誌

| 層 | 工具 | 內容 |
| --- | --- | --- |
| Rust | `tracing` | 用例名稱、錯誤碼、資源 id |
| API | Fastify logger | method、url、status、耗時、錯誤碼 |
| 前端 | 開發期 `console` | 僅開發環境輸出請求失敗 |

日誌不寫入密鑰、完整請求授權標頭。本階段尚無個資欄位；之後若有，預設遮罩。

## 設定

- 用環境變數，不把埠號寫死在業務程式
- 每個 app 提供 `.env.example`
- 前端只有 `VITE_` 變數可進入瀏覽器打包結果

## Git 與產物

應忽略：

- `target/`
- `node_modules/`
- `dist/`
- `*.node`
- `.env`
- 編輯器暫存

應提交：

- `Cargo.lock`
- `package-lock.json`
- `.env.example`
- `docs/`

## 註解

- 公開的 Rust 函式與 trait 寫簡短文件註解
- TypeScript 公開型別必要時補說明
- 不重複程式碼已經說清楚的事

## 畫面一致性

前端模板、模組、間距與玻璃規則以 [10-design-system.md](10-design-system.md) 為準。新增頁面先套模板，再組模組。新增設計規範時，必須在「設計規範」分類建立對應頁面，並呈現預覽、使用說明、引用方式、參數說明。參數說明分成使用參數與設計參數。

## 程式碼品質底線

- Rust：`cargo fmt`、`cargo clippy`
- TS：`tsc --noEmit` 與 Vitest 渲染測試
- 合併前至少通過核心測試與 API 健康檢查測試
