# 04 Node.js API 結構

## 定位

`apps/api` 是系統唯一的 HTTP 入口。它把外部請求轉成對 Rust 核心的呼叫，再把結果轉成 JSON。  
業務規則不寫在 route、controller 或 middleware。

## 技術選擇

| 項目 | 選擇 | 原因 |
| --- | --- | --- |
| Runtime | Node.js LTS | 與 napi-rs 相容穩定 |
| 語言 | TypeScript | 與前端、contracts 共用型別 |
| HTTP | Fastify | 結構清楚、驗證與日誌完整 |
| 模組 | ESM | 與 Vite / 現代 Node 一致 |
| 套件管理 | pnpm | 配合 monorepo |

## 目錄

```text
apps/api/
├── package.json
├── tsconfig.json
├── .env.example
└── src/
    ├── main.ts                # 行程入口：讀設定、啟動伺服器
    ├── app.ts                 # 建立 Fastify 實例、掛載外掛與路由
    ├── config/
    │   └── env.ts             # 讀取並檢查環境變數
    ├── plugins/
    │   ├── cors.ts
    │   ├── error-handler.ts
    │   └── core.ts            # 載入 core-napi，注入 Fastify
    ├── routes/
    │   ├── health.ts
    │   └── v1/
    │       ├── index.ts
    │       └── example.ts
    ├── modules/
    │   └── example/
    │       ├── shareLogic/          # 僅此 module 內部共用
    │       ├── example.routes.ts
    │       ├── example.schema.ts    # 請求 / 回應 JSON Schema
    │       └── example.service.ts   # 只負責呼叫 Rust
    └── shareLogic/                  # API 這一層共用
        ├── http-error.ts
        └── logger.ts
```

資料夾是主單位。同一層共用邏輯放 `shareLogic/`，規則見 [07-conventions.md](07-conventions.md)。

## 分層規則

```text
route  →  schema 驗證  →  module service  →  core-napi  →  core
```

- `routes`：宣告方法、路徑、schema，把結果送出
- `*.schema.ts`：HTTP 層輸入輸出形狀
- `*.service.ts`：呼叫 Rust，不做領域判斷
- `plugins/core.ts`：唯一允許 `require` / `import` 原生模組的地方

禁止在 `example.routes.ts` 裡寫 `if` 業務規則。若規則屬於領域，放到 Rust。

## HTTP 路徑

統一前綴：`/api/v1`

| 方法 | 路徑 | 說明 |
| --- | --- | --- |
| `GET` | `/health` | API 與核心健康檢查（可放在 `/api` 外） |
| `GET` | `/api/v1/examples` | 列表 |
| `GET` | `/api/v1/examples/:id` | 單筆 |
| `POST` | `/api/v1/examples` | 建立 |

路徑常數放在 `packages/contracts`，前端不得手寫另一套字串。

## 與 Rust 的載入方式

`plugins/core.ts` 負責：

1. 解析 `core-napi` 建置產物路徑
2. 載入 `.node` 原生模組
3. 建立可注入的 core client
4. 啟動失敗時讓 API 行程直接結束，避免半套服務對外

開發期由根腳本先 `cargo build -p core-napi`，再啟動 API。

## 回應格式

成功：

```json
{
  "data": {}
}
```

列表：

```json
{
  "data": [],
  "meta": {
    "count": 0
  }
}
```

失敗：

```json
{
  "error": {
    "code": "EXAMPLE_NOT_FOUND",
    "message": "找不到指定資源"
  }
}
```

HTTP 狀態碼由 API 依錯誤碼對應，對應表放在 `packages/contracts`。

## 設定

`config/env.ts` 在啟動時檢查必要變數，缺漏即失敗。  
API 不讀取前端的 `VITE_` 變數。

## 本階段不做

- 登入、Session、JWT
- 資料庫連線
- 檔案上傳
- 速率限制（可列在後續階段）

## 測試

- 單元測試：schema 與錯誤對應
- 整合測試：啟動 Fastify，打 `/health` 與 example 路由
- 測試使用真實 `core-napi`，確認綁定可用
