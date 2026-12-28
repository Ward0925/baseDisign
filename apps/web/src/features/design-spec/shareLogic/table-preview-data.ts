import type { GlassTableColumn, GlassTableEditExecution } from "@/components/ui";

export type TablePreviewRow = {
  id: string;
  name: string;
  status: string;
  owner: string;
  quantity: number;
  delta: number;
  amount: number;
  profit: number;
  rate: number;
  enabled: boolean;
  createdDate: string;
  updatedAt: string;
  startTime: string;
  endDate: string;
  email: string;
  phone: string;
  code: string;
  tags: string;
  note: string;
  description: string;
  path: string;
};

function formatNumber(value: number) {
  return value.toLocaleString("zh-TW");
}

function formatSigned(value: number) {
  if (value < 0) return `-${Math.abs(value).toLocaleString("zh-TW")}`;
  return value.toLocaleString("zh-TW");
}

function formatDecimal(value: number) {
  return value.toLocaleString("zh-TW", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

const STATUSES = ["啟用", "停用", "待處理", "執行中"];
const OWNERS = ["營運", "系統", "財務", "客服"];
const TAGS = ["一般", "急件, 覆核", "封存", "測試, 長標籤"];

export const TABLE_PREVIEW_ROWS: TablePreviewRow[] = Array.from({ length: 300 }, (_, index) => {
  const serial = String(index + 1).padStart(3, "0");
  const day = String((index % 27) + 1).padStart(2, "0");
  const hour = String(8 + (index % 10)).padStart(2, "0");
  const signed = index % 2 === 0 ? (index + 1) * 8 : -((index + 1) * 8);
  return {
    id: `row-${serial}`,
    name: `資料 ${serial}`,
    status: STATUSES[index % STATUSES.length],
    owner: OWNERS[index % OWNERS.length],
    quantity: (index + 1) * 16,
    delta: signed,
    amount: (index + 1) * 1280.5,
    profit: index % 3 === 0 ? -((index + 1) * 96.25) : (index + 1) * 96.25,
    rate: Number((((index % 10) + 1) * 8.5).toFixed(1)),
    enabled: index % 2 === 0,
    createdDate: `2026-12-${day}`,
    updatedAt: `2026-12-${day} ${hour}:00:00`,
    startTime: `${hour}:16:00`,
    endDate: `2026-12-${String(Math.min((index % 27) + 3, 31)).padStart(2, "0")}`,
    email: `user${serial}@example.com`,
    phone: `02-2700-${String(1000 + index).slice(-4)}`,
    code: `SKU-${serial}-TW`,
    tags: TAGS[index % TAGS.length],
    note: `這是第 ${serial} 筆資料的備註，用來確認長字串在表格中的呈現、查詢與匯出。`,
    description: `資料 ${serial} 的完整說明：包含跨單位協作、狀態異動、金額正負向調整，以及後續追蹤事項。此欄用來觀察長字串是否維持單列並可左右捲動查看。`,
    path: `/ops/records/2026/12/${serial}/detail?source=preview&unit=${OWNERS[index % OWNERS.length]}`,
  };
});

export const TABLE_PREVIEW_COLUMNS: GlassTableColumn<TablePreviewRow>[] = [
  { id: "name", header: "名稱", text: (row) => row.name, pinned: true },
  {
    id: "status",
    header: "狀態",
    text: (row) => row.status,
    edit: { type: "select", options: STATUSES.map((value) => ({ value, label: value })) },
  },
  {
    id: "owner",
    header: "負責單位",
    text: (row) => row.owner,
    edit: { type: "select", options: OWNERS.map((value) => ({ value, label: value })) },
  },
  { id: "quantity", header: "數量", text: (row) => formatNumber(row.quantity) },
  { id: "delta", header: "異動數量", text: (row) => formatSigned(row.delta) },
  { id: "amount", header: "金額", text: (row) => formatDecimal(row.amount) },
  { id: "profit", header: "損益", text: (row) => formatSigned(Number(row.profit.toFixed(2))) },
  { id: "rate", header: "完成率", text: (row) => `${row.rate}%` },
  {
    id: "enabled",
    header: "是否啟用",
    text: (row) => (row.enabled ? "是" : "否"),
    edit: {
      type: "select",
      options: [
        { value: "true", label: "是" },
        { value: "false", label: "否" },
      ],
    },
  },
  { id: "createdDate", header: "建立日期", text: (row) => row.createdDate },
  { id: "updatedAt", header: "更新時間", text: (row) => row.updatedAt },
  { id: "startTime", header: "開始時間", text: (row) => row.startTime },
  { id: "endDate", header: "結束日期", text: (row) => row.endDate },
  { id: "email", header: "信箱", text: (row) => row.email, defaultHidden: true },
  { id: "phone", header: "電話", text: (row) => row.phone, defaultHidden: true },
  { id: "tags", header: "標籤", text: (row) => row.tags },
  { id: "note", header: "備註", text: (row) => row.note },
  { id: "description", header: "說明", text: (row) => row.description },
  { id: "path", header: "路徑", text: (row) => row.path, hideHeader: true },
  { id: "code", header: "代碼", text: (row) => row.code, pinned: "end", edit: false },
];

export const TABLE_PREVIEW_EXECUTION: Record<string, GlassTableEditExecution> = {
  ...Object.fromEntries(
    TABLE_PREVIEW_COLUMNS.filter((column) => column.id !== "code").map((column) => [
      column.id,
      { type: "input" as const },
    ]),
  ),
  status: { type: "select", option: STATUSES.map((value) => ({ value, label: value })) },
  owner: {
    type: "select",
    option: OWNERS.map((value) => ({ value, label: value })),
    search: true,
  },
  enabled: {
    type: "select",
    option: [
      { value: true, label: "是" },
      { value: false, label: "否" },
    ],
  },
  createdDate: { type: "date", mode: "西元" },
  updatedAt: { type: "datetime", mode: "西元" },
  startTime: { type: "time" },
  endDate: { type: "date", mode: "民國" },
};

