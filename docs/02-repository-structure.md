# 02 倉庫結構

## 原則

- 一個 Git 倉庫管理三個可執行邊界
- Rust 與 JS 分開工作區，但放在同一 repo
- 共用契約放 `packages/contracts`，避免前後端各寫一份型別
- 文件與程式碼分開：規範在 `docs/`，實作在 `apps/`、`crates/`
- 資料夾是主單位；同一層共用邏輯放該層 `shareLogic/`，細節見 [07-conventions.md](07-conventions.md)

## 目標目錄

以下是後續建立程式碼時必須遵守的結構。本階段先以文件固定它。

```text
baseDisign/
├── README.md
├── docs/                          # 系統規範（本目錄）
├── apps/
│   ├── api/                       # Node.js API
│   └── web/                       # Vite 前端
├── crates/
│   ├── core/                      # Rust 領域核心（純 library）
│   └── core-napi/                 # Rust → Node 綁定
├── packages/
│   └── contracts/                 # 前後端共用 TypeScript 型別與錯誤碼
├── scripts/                       # 跨專案腳本（建置、檢查）
├── Cargo.toml                     # Rust workspace
├── package.json                   # npm workspace 根
├── package-lock.json
├── .gitignore
└── .editorconfig
```

## 各目錄責任

| 路徑 | 責任 | 可否被誰依賴 |
| --- | --- | --- |
| `crates/core` | 領域規則與儲存介面 | 僅 `crates/core-napi` |
| `crates/core-napi` | N-API 綁定與型別轉換 | 僅 `apps/api` |
| `apps/api` | HTTP API | 僅 `apps/web`（透過 HTTP） |
| `apps/web` | 使用者介面 | 無後端依賴 |
| `packages/contracts` | 共用 DTO、錯誤碼、API 路徑常數 | `apps/api`、`apps/web` |
| `docs` | 規範 | 人與後續實作 |
| `scripts` | 開發輔助 | 本機與 CI |

## Rust workspace

根目錄 `Cargo.toml` 只做 workspace 宣告：

```toml
[workspace]
resolver = "2"
members = [
  "crates/core",
  "crates/core-napi",
]
```

`crates/core` 不得依賴 `napi`、`tokio` 的 HTTP 功能、或任何 Node 相關 crate。  
`crates/core-napi` 可以依賴 `napi`、`napi-derive`，以及 `core`。

## npm workspace

本機 Device Guard 會擋住 `pnpm.exe`，因此 JS 工作區改用 npm。根目錄 `package.json` 的 `workspaces`：

```json
["apps/*", "packages/*"]
```

`apps/api` 依賴：

- `packages/contracts`
- 建置後的 `core-napi` 原生模組

`apps/web` 依賴：

- `packages/contracts`
- 不得依賴 `apps/api` 的原始碼

## 環境檔

| 檔案 | 用途 |
| --- | --- |
| `.env.example` | 列出所有需要的變數，不含密鑰 |
| `apps/api/.env` | API 本機設定，不進版控 |
| `apps/web/.env` | 前端本機設定，只放 `VITE_` 前綴的公開值 |

本階段最少變數：

```text
# apps/api
API_HOST=127.0.0.1
API_PORT=3000
API_LOG_LEVEL=info
CORS_ORIGIN=http://localhost:5173

# apps/web
# 開發期留空，請求走 Vite proxy；直接打 API 時再設 http://localhost:3000
VITE_API_BASE_URL=
```

## 建置產物（不進版控）

```text
target/                      # Cargo
apps/api/dist/
apps/web/dist/
crates/core-napi/*.node
node_modules/
```

## 建立順序

已完成：

1. 根目錄 workspace 檔
2. `packages/contracts`
3. `apps/web`

接下來：

4. `crates/core`
5. `crates/core-napi`
6. `apps/api`

前端已可獨立開發。API 接上後，現有頁面會直接改打真實契約。
