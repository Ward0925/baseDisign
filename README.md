# baseDisign

以 **Rust 核心**、**Node.js API**、**Vite 前端** 組成的三層應用結構。

本倉庫已先落地 Vite 前端與共用契約。前端是 Liquid Glass 風格的管理平台，支援淺色與深色切換。Rust 核心與 Node.js API 尚未建立。資料庫尚未納入本階段範圍。

## 前端開發

```text
npm install
npm run dev:web
npm run lint:web
npm run test:web
```

瀏覽器開啟 http://localhost:5173 。API 尚未啟動時，系統狀態頁會顯示連線失敗。

## 文件入口

| 文件 | 內容 |
| --- | --- |
| [docs/README.md](docs/README.md) | 規範目錄與閱讀順序 |
| [docs/01-architecture.md](docs/01-architecture.md) | 系統分層、職責、資料流 |
| [docs/02-repository-structure.md](docs/02-repository-structure.md) | Monorepo 總結構 |
| [docs/03-rust-core.md](docs/03-rust-core.md) | Rust 核心專案結構 |
| [docs/04-nodejs-api.md](docs/04-nodejs-api.md) | Node.js API 專案結構 |
| [docs/05-vite-web.md](docs/05-vite-web.md) | Vite 前端專案結構 |
| [docs/06-contracts.md](docs/06-contracts.md) | 層與層之間的契約 |
| [docs/07-conventions.md](docs/07-conventions.md) | 命名、資料夾、`shareLogic`、錯誤、設定、日誌 |
| [docs/08-development.md](docs/08-development.md) | 本機開發與啟動流程 |
| [docs/09-roadmap.md](docs/09-roadmap.md) | 分階段實作範圍 |
| [docs/10-design-system.md](docs/10-design-system.md) | 畫面模板、模組與一致性 |

## 一句話架構

瀏覽器只跟 Node.js API 說話；Node.js API 只做 HTTP 邊界；真正的領域規則與計算放在 Rust。
