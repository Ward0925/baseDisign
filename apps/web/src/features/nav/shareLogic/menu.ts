import type { LucideIcon } from "lucide-react";
import {
  Activity,
  AlertTriangle,
  Bell,
  BookOpen,
  CalendarClock,
  Table,
  CircleHelp,
  Database,
  Download,
  FileText,
  Filter,
  Gauge,
  Home,
  Image,
  Info,
  KeyRound,
  Layers,
  LineChart,
  MessageSquare,
  MousePointerClick,
  Palette,
  Plug,
  RectangleHorizontal,
  Ruler,
  SwatchBook,
  TextCursorInput,
  ToggleLeft,
  Droplets,
  Radio,
  Repeat,
  SquareRoundCorner,
  PanelRight,
  AppWindow,
  ScrollText,
  Server,
  Settings,
  Shield,
  Tags,
  Upload,
  Users,
  Workflow,
} from "lucide-react";

export type NavPage = {
  kind: "page";
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
};

export type NavGroup = {
  kind: "group";
  id: string;
  label: string;
  icon: LucideIcon;
  children: NavNode[];
};

export type NavNode = NavPage | NavGroup;

export const NAV_MENU: NavNode[] = [
  page("home", "首頁", "/", Home),
  group("design-spec", "設計規範", SwatchBook, [
    page("design-colors", "配色", "/design-spec/colors", Palette),
    page("design-buttons", "按鈕", "/design-spec/buttons", MousePointerClick),
    page("design-forms", "表單", "/design-spec/forms", TextCursorInput),
    page("design-cards", "卡片", "/design-spec/cards", RectangleHorizontal),
    page("design-toggles", "切換", "/design-spec/toggles", ToggleLeft),
    page("design-states", "狀態", "/design-spec/states", AlertTriangle),
    page("design-tooltip", "提示", "/design-spec/tooltip", Info),
    page("design-spacing", "間距與字級", "/design-spec/spacing", Ruler),
    page("design-radius", "圓角", "/design-spec/radius", SquareRoundCorner),
    page("design-glass", "玻璃", "/design-spec/glass", Droplets),
    page("design-header", "導航", "/design-spec/header", FileText),
    page("design-scroll", "捲軸", "/design-spec/scroll", ScrollText),
    page("design-drawer", "抽屜", "/design-spec/drawer", PanelRight),
    page("design-dialog", "彈窗", "/design-spec/dialog", AppWindow),
    page("design-time", "時間", "/design-spec/time", CalendarClock),
    page("design-table", "表格", "/design-spec/table", Table),
  ]),
  group("ops", "營運", Gauge, [
    page("ops-board", "營運看板", "/ops/board", Layers),
    group("ops-monitor", "監控", Radio, [
      page("ops-services", "服務監控", "/ops/monitor/services", Server),
      page("ops-traffic", "流量監控", "/ops/monitor/traffic", Activity),
      page("ops-errors", "錯誤追蹤", "/ops/monitor/errors", AlertTriangle),
    ]),
    page("ops-alerts", "告警中心", "/ops/alerts", Bell),
  ]),
  group("records", "資料", Database, [
    page("records-manage", "資料管理", "/examples", Database),
    group("records-transfer", "匯入匯出", Workflow, [
      page("records-import", "資料匯入", "/records/import", Upload),
      page("records-export", "資料匯出", "/records/export", Download),
    ]),
    page("records-dict", "資料字典", "/records/dictionary", BookOpen),
  ]),
  group("system", "系統", Settings, [
    page("system-status", "系統狀態", "/system", Activity),
    group("system-settings", "設定", Settings, [
      page("system-general", "一般設定", "/system/settings/general", Settings),
      page("system-appearance", "外觀設定", "/system/settings/appearance", Palette),
      page("system-notify", "通知設定", "/system/settings/notify", Bell),
    ]),
    page("system-audit", "稽核紀錄", "/system/audit", ScrollText),
    page("system-jobs", "排程工作", "/system/jobs", CalendarClock),
    page("system-integrations", "整合服務", "/system/integrations", Plug),
  ]),
  group("accounts", "帳號", Users, [
    page("accounts-users", "使用者", "/accounts/users", Users),
    page("accounts-roles", "角色", "/accounts/roles", Shield),
    group("accounts-access", "權限", KeyRound, [
      page("accounts-permissions", "權限清單", "/accounts/permissions", KeyRound),
      page("accounts-grants", "授權紀錄", "/accounts/grants", ScrollText),
    ]),
  ]),
  group("content", "內容", FileText, [
    group("content-publish", "發布", Layers, [
      page("content-posts", "文章", "/content/posts", FileText),
      page("content-media", "媒體庫", "/content/media", Image),
    ]),
    page("content-tags", "分類標籤", "/content/tags", Tags),
  ]),
  group("reports", "報表", LineChart, [
    page("reports-ops", "營運報表", "/reports/ops", LineChart),
    page("reports-traffic", "流量報表", "/reports/traffic", Activity),
    group("reports-analysis", "分析", Filter, [
      page("reports-funnel", "漏斗分析", "/reports/funnel", Filter),
      page("reports-retention", "留存分析", "/reports/retention", Repeat),
    ]),
  ]),
  page("help", "說明中心", "/help", CircleHelp),
  page("feedback", "意見回饋", "/feedback", MessageSquare),
];

export function navMark(label: string): string {
  return label.slice(0, 1);
}

export function isNavGroup(node: NavNode): node is NavGroup {
  return node.kind === "group";
}

export function flattenNavPages(nodes: NavNode[] = NAV_MENU): NavPage[] {
  const pages: NavPage[] = [];

  for (const node of nodes) {
    if (node.kind === "page") {
      pages.push(node);
      continue;
    }

    pages.push(...flattenNavPages(node.children));
  }

  return pages;
}

export function findNavPage(path: string, nodes: NavNode[] = NAV_MENU): NavPage | null {
  for (const node of nodes) {
    if (node.kind === "page" && node.path === path) {
      return node;
    }

    if (node.kind === "group") {
      const found = findNavPage(path, node.children);
      if (found) {
        return found;
      }
    }
  }

  return null;
}

export function findNavTrail(path: string, nodes: NavNode[] = NAV_MENU): NavNode[] {
  for (const node of nodes) {
    if (node.kind === "page" && node.path === path) {
      return [node];
    }

    if (node.kind === "group") {
      const childTrail = findNavTrail(path, node.children);
      if (childTrail.length > 0) {
        return [node, ...childTrail];
      }
    }
  }

  return [];
}

export function firstNavPage(node: NavNode): NavPage | null {
  if (node.kind === "page") {
    return node;
  }

  for (const child of node.children) {
    const pageNode = firstNavPage(child);
    if (pageNode) {
      return pageNode;
    }
  }

  return null;
}

export function groupContainsPath(group: NavGroup, path: string): boolean {
  return findNavTrail(path, group.children).length > 0;
}

function page(id: string, label: string, path: string, icon: LucideIcon): NavPage {
  return { kind: "page", id, label, path, icon };
}

function group(
  id: string,
  label: string,
  icon: LucideIcon,
  children: NavNode[],
): NavGroup {
  return { kind: "group", id, label, icon, children };
}
