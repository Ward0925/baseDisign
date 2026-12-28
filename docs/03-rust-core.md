# 03 Rust 核心結構

## 定位

Rust 是系統的核心。所有領域規則、計算與狀態轉換都在這裡完成。  
Node.js 只能透過 `crates/core-napi` 呼叫公開函式，不能繞過核心直接改內部狀態。

## Crate 切分

| Crate | 類型 | 責任 |
| --- | --- | --- |
| `crates/core` | `lib` | 純領域邏輯，無 Node 依賴 |
| `crates/core-napi` | `cdylib` | 把 `core` 暴露給 Node.js |

拆成兩個 crate 的原因：核心可單獨 `cargo test`，未來若改成獨立服務，只需替換綁定層。

## `crates/core` 目錄

```text
crates/core/
├── Cargo.toml
└── src/
    ├── lib.rs                 # 對外模組出口
    ├── error.rs               # 核心錯誤型別
    ├── shareLogic/            # 核心這一層共用
    ├── domain/                # 領域模型
    │   ├── mod.rs
    │   ├── shareLogic/
    │   └── example.rs         # 第一個領域物件（骨架用）
    ├── application/           # 用例
    │   ├── mod.rs
    │   ├── shareLogic/
    │   └── example_service.rs
    ├── ports/                 # 對外介面（儲存、時鐘等）
    │   ├── mod.rs
    │   └── example_repository.rs
    └── infra/                 # 本階段的記憶體實作
        ├── mod.rs
        └── memory_example_repository.rs
```

資料夾是主單位。同一層共用邏輯放 `shareLogic/`，規則見 [07-conventions.md](07-conventions.md)。`shareLogic` 沒有共用內容時可先不建立。

### 模組職責

- `domain`：實體、值物件、不變條件。不含 I/O。
- `application`：用例。接收輸入、呼叫 domain 與 ports、回傳結果。
- `ports`：trait。本階段至少包含儲存介面。
- `infra`：ports 的實作。本階段只做 `memory_*`。
- `error`：統一錯誤，供 napi 層對應成 API 錯誤碼。

### `lib.rs` 出口原則

只公開：

- 用例服務型別
- 輸入 / 輸出結構
- 錯誤型別
- 建立預設執行環境的建構函式（例如記憶體版 `AppCore`）

不公開：

- 記憶體儲存的內部集合
- 測試用輔助（放 `#[cfg(test)]`）

## `crates/core-napi` 目錄

```text
crates/core-napi/
├── Cargo.toml
├── build.rs
└── src/
    ├── lib.rs                 # napi 模組入口
    ├── convert.rs             # JS ↔ Rust 轉換
    └── error.rs               # 核心錯誤 → napi Error
```

### 綁定規則

- 每個對外用例對應一個 `#[napi]` 函式或 class method
- 函式名稱使用 camelCase，與 Node 呼叫端一致
- 輸入輸出使用簡單結構：字串、數字、布林、陣列、物件
- 不把 Rust 生命週期、參考、泛型暴露給 JS
- 錯誤一律轉成帶 `code` 的 Error，細節見 [06-contracts.md](06-contracts.md)

## 建議的核心入口

本階段提供一個可被 napi 持有的執行環境：

```rust
pub struct AppCore {
    // 持有 ports 的實作
}

impl AppCore {
    pub fn new_in_memory() -> Self { /* ... */ }
}
```

`core-napi` 在模組載入時建立一份 `AppCore`，API 行程內共用。  
因為目前是記憶體儲存，重啟 API 後資料會清空。這是本階段的預期行為。

## 儲存介面（為資料庫預留）

```rust
pub trait ExampleRepository {
    fn get(&self, id: &str) -> Result<Option<Example>, CoreError>;
    fn list(&self) -> Result<Vec<Example>, CoreError>;
    fn save(&self, item: Example) -> Result<Example, CoreError>;
}
```

規則：

- 用例只依賴 trait，不依賴具體儲存
- 本階段實作 `MemoryExampleRepository`
- 未來新增 `/*Db*/ExampleRepository` 時，不改 application 與 napi 函式簽名

## 錯誤

`CoreError` 至少區分：

| 變體 | 意義 | 之後對應 HTTP |
| --- | --- | --- |
| `Validation` | 輸入不符合規則 | 400 |
| `NotFound` | 資源不存在 | 404 |
| `Conflict` | 狀態衝突 | 409 |
| `Internal` | 未預期錯誤 | 500 |

錯誤必須帶穩定的 `code` 字串，例如 `EXAMPLE_NOT_FOUND`。

## 測試

- `crates/core`：單元測試放在各模組，整合測試放 `crates/core/tests/`
- 測試只打 `AppCore` 與 domain，不啟動 Node
- `crates/core-napi`：本階段至少確認模組可編譯；完整 JS 呼叫測試放在 `apps/api`

## 本階段最小可交付

核心先提供一組骨架用例，用來打通三層，而不是一次做完整產品功能：

- `health()`：回傳核心版本與狀態
- `example` 的 list / get / create：驗證記憶體儲存與錯誤路徑

產品領域名稱可在骨架打通後再替換 `example`。
