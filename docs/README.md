# 系統規範目錄

本目錄定義 `baseDisign` 的系統結構。實作程式碼前，先以這裡的邊界與目錄為準。

## 閱讀順序

1. [01-architecture.md](01-architecture.md) — 先看誰負責什麼
2. [02-repository-structure.md](02-repository-structure.md) — 再看倉庫怎麼切
3. [03-rust-core.md](03-rust-core.md)
4. [04-nodejs-api.md](04-nodejs-api.md)
5. [05-vite-web.md](05-vite-web.md)
6. [06-contracts.md](06-contracts.md) — 三層如何對話
7. [07-conventions.md](07-conventions.md) — 命名、資料夾、`shareLogic`、錯誤與設定
8. [08-development.md](08-development.md)
9. [09-roadmap.md](09-roadmap.md)
10. [10-design-system.md](10-design-system.md) — 畫面模板、模組與一致性

## 本階段範圍

- 定義 Rust / Node.js / Vite 三個專案的職責與目錄
- 定義層間契約、命名與開發流程
- 定義前端模板、模組與畫面一致性
- 資料以記憶體或檔案暫存，透過介面預留日後接資料庫

## 本階段不做

- 不建立資料庫、ORM、migration
- 不建立正式驗證、權限、多租戶
- 不部署、不容器化（可在後續階段補上）

## 決策摘要

| 項目 | 決定 |
| --- | --- |
| 倉庫型態 | 單一 Monorepo |
| 核心語言 | Rust（workspace + crates） |
| API | Node.js + TypeScript + Fastify |
| 前端 | Vite + React + TypeScript + Tailwind CSS + shadcn/ui |
| Rust 對 Node | `napi-rs` 原生模組，同進程呼叫 |
| 前端對 API | HTTP JSON |
| 資料持久化 | 本階段不接資料庫 |
| 套件管理 | Rust 用 Cargo；JS 用 npm workspace |
