# 08 本機開發流程

本文件描述目前可用的前端開發，以及 API 與 Rust 建立後的預期流程。

## 環境需求

| 工具 | 用途 |
| --- | --- |
| Node.js LTS | 執行 Vite；之後執行 API |
| npm | JS monorepo。本機 Device Guard 會擋住 pnpm |
| Rust stable（含 cargo） | 之後建置 `core`、`core-napi` |
| Windows 上的 C++ 建置工具 | 之後編譯 napi 原生模組 |

## 目前可執行

1. 安裝依賴：`npm install`
2. 啟動前端：`npm run dev:web`
3. 型別檢查：`npm run lint:web`
4. 渲染測試：`npm run test:web`
5. 建置前端：`npm run build:web`

## API 建立後的啟動順序

1. 建置 Rust 綁定：`cargo build -p core-napi`
2. 啟動 API
3. 啟動前端：`npm run dev:web`

## 本機位址

| 服務 | URL |
| --- | --- |
| 前端 | http://localhost:5173 |
| API | http://localhost:3000 |
| 健康檢查 | http://localhost:3000/health |

前端開發時，瀏覽器打 `/api` 會由 Vite 代理到 API。

## 修改時的工作方式

### 只改畫面

動 `apps/web`。若沒改契約，不必重編 Rust。

### 只改 HTTP 形狀

先改 `packages/contracts`，再改 `apps/api` 與 `apps/web`。

### 改領域規則

1. 改 `crates/core` 並跑 `cargo test -p core`
2. 若公開簽名有變，再改 `crates/core-napi`
3. 重編 napi 後重啟 API
4. 必要時更新 contracts 與前端

## 健康檢查通過標準

`GET /health` 同時回報 API 與 Rust 核心版本，且 `status` 為 `ok`。  
這代表：API 已啟動、原生模組已載入、核心可呼叫。

## 常見失敗

| 現象 | 先檢查 |
| --- | --- |
| API 啟動即退出 | `core-napi` 是否已建置、`.node` 路徑是否正確 |
| 前端打不到 API | API 是否在 3000、Vite proxy 是否設定 |
| 重啟後資料消失 | 本階段使用記憶體儲存，屬預期行為 |
| Windows 無法編譯 napi | 是否已安裝 MSVC 建置工具 |

## 本階段資料行為

- 資料存在 API 行程記憶體
- 重啟 API 即清空
- 不提供備份、migration、種子資料腳本
