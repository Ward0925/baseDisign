export const ACTION_TOKENS = [
  { tone: "create", name: "--create", glass: "--create-glass", glassSelected: "--create-glass-selected", label: "新增" },
  { tone: "edit", name: "--edit", glass: "--edit-glass", glassSelected: "--edit-glass-selected", label: "編輯" },
  { tone: "update", name: "--update", glass: "--update-glass", glassSelected: "--update-glass-selected", label: "更新" },
  { tone: "delete", name: "--delete", glass: "--delete-glass", glassSelected: "--delete-glass-selected", label: "刪除" },
  { tone: "query", name: "--query", glass: "--query-glass", glassSelected: "--query-glass-selected", label: "查詢" },
  { tone: "filter", name: "--filter", glass: "--filter-glass", glassSelected: "--filter-glass-selected", label: "篩選" },
] as const;

export const FEEDBACK_TOKENS = [
  { tone: "info", name: "--info", glass: "--info-glass", glassSelected: "--info-glass-selected", label: "提示" },
  { tone: "warning", name: "--warning", glass: "--warning-glass", glassSelected: "--warning-glass-selected", label: "警告" },
  { tone: "error", name: "--error", glass: "--error-glass", glassSelected: "--error-glass-selected", label: "錯誤" },
  { tone: "success", name: "--success", glass: "--success-glass", glassSelected: "--success-glass-selected", label: "成功" },
  { tone: "failure", name: "--failure", glass: "--failure-glass", glassSelected: "--failure-glass-selected", label: "失敗" },
] as const;

export const PROCESS_TOKENS = [
  { tone: "running", name: "--running", glass: "--running-glass", glassSelected: "--running-glass-selected", label: "執行中" },
  { tone: "pending", name: "--pending", glass: "--pending-glass", glassSelected: "--pending-glass-selected", label: "待處理" },
  { tone: "active", name: "--active", glass: "--active-glass", glassSelected: "--active-glass-selected", label: "啟用" },
  { tone: "disabled", name: "--disabled", glass: "--disabled-glass", glassSelected: "--disabled-glass-selected", label: "停用" },
  { tone: "draft", name: "--draft", glass: "--draft-glass", glassSelected: "--draft-glass-selected", label: "草稿" },
  { tone: "cancelled", name: "--cancelled", glass: "--cancelled-glass", glassSelected: "--cancelled-glass-selected", label: "取消" },
] as const;

export type SemanticTone =
  | (typeof ACTION_TOKENS)[number]["tone"]
  | (typeof FEEDBACK_TOKENS)[number]["tone"]
  | (typeof PROCESS_TOKENS)[number]["tone"];
