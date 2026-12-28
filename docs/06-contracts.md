# 06 層間契約

## 目的

三層可以各自改內部實作，但對外形狀必須穩定。  
本文件定義前端、API、Rust 之間傳遞的資料與錯誤。

## 契約放置位置

| 契約 | 位置 | 使用者 |
| --- | --- | --- |
| HTTP 路徑、DTO、錯誤碼 | `packages/contracts` | `apps/web`、`apps/api` |
| Rust 公開型別 | `crates/core` | `crates/core-napi` |
| JS 綁定簽名 | `crates/core-napi` 產出的 `.d.ts` | `apps/api` |

`packages/contracts` 不依賴 React、Fastify、napi。它只放型別、常數與純函式。

## `packages/contracts` 目錄

```text
packages/contracts/
├── package.json
├── tsconfig.json
└── src/
    ├── index.ts
    ├── paths.ts               # API 路徑常數
    ├── errors.ts              # 錯誤碼與 HTTP 對應
    ├── health.ts
    └── example.ts
```

## HTTP 契約

### 健康檢查

`GET /health`

```ts
type HealthResponse = {
  data: {
    status: "ok";
    api: { name: "api"; version: string };
    core: { name: "core"; version: string };
  };
};
```

### Example（骨架資源）

```ts
type Example = {
  id: string;
  name: string;
  createdAt: string; // ISO-8601
};

type CreateExampleRequest = {
  name: string;
};

type ExampleListResponse = {
  data: Example[];
  meta: { count: number };
};

type ExampleResponse = {
  data: Example;
};
```

欄位命名：JSON 使用 camelCase。Rust 內部使用 snake_case，由 `core-napi` 轉換。

## 錯誤契約

```ts
type ApiErrorResponse = {
  error: {
    code: string;
    message: string;
  };
};
```

本階段錯誤碼：

| code | HTTP | 來源 |
| --- | --- | --- |
| `VALIDATION_ERROR` | 400 | API schema 或核心 Validation |
| `EXAMPLE_NOT_FOUND` | 404 | 核心 NotFound |
| `CONFLICT` | 409 | 核心 Conflict |
| `INTERNAL_ERROR` | 500 | 未預期錯誤 |
| `NETWORK_ERROR` | 無 | 前端連不到 API，不由後端回傳 |

規則：

- 前端依 `code` 分支，不依 `message` 字串判斷
- `message` 給人看，可改文案
- API 不把 Rust panic 或堆疊回給瀏覽器

## Rust ↔ Node 契約

`core-napi` 對 Node 暴露的最小介面：

```ts
type CoreBinding = {
  health(): { name: string; version: string };
  listExamples(): Example[];
  getExample(id: string): Example;
  createExample(input: { name: string }): Example;
};
```

規則：

- 找不到資源時丟出帶 `code` 的 Error，不回傳 `null` 給 API 再猜
- 時間一律用 ISO-8601 字串進出 JS
- ID 由核心產生，API 不自行編造領域 ID

## 版本策略

- HTTP 路徑含 `v1`。不相容變更才開 `v2`
- 新增可選欄位視為相容
- 刪除欄位、改變型別、改變錯誤碼視為不相容
- `packages/contracts` 的變更必須同時改 API 與前端

## 本階段不納入契約的項目

- 分頁游標（列表先回傳全部記憶體資料）
- 驗證細節的 i18n
- 認證標頭
- 資料庫專用欄位（例如 `updated_by`）
