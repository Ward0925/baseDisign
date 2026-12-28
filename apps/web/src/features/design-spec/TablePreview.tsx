import { useState } from "react";
import { GlassButton, GlassTable, GlassToggleGroup, GlassToggleItem } from "@/components/ui";
import { SpecPreviewCard, SpecPreviewLayout } from "./shareLogic/SpecPreviewCard";
import {
  TABLE_PREVIEW_COLUMNS,
  TABLE_PREVIEW_EXECUTION,
  TABLE_PREVIEW_ROWS,
} from "./shareLogic/table-preview-data";

export function TablePreview() {
  const [yAxis, setYAxis] = useState("show");
  const [columnSelector, setColumnSelector] = useState("show");
  const [editMode, setEditMode] = useState("single");
  const [wrap, setWrap] = useState("clip");

  return (
    <SpecPreviewLayout columns={1}>
      <SpecPreviewCard
        title="表格控制"
        description="表格使用 GlassTable。預覽提供 20 欄、300 筆假資料。可切換 Y 軸、欄位選擇、換行與編輯模式。"
      >
        <div className="flex flex-wrap items-center gap-4">
          <p className="text-base leading-6 text-muted-foreground">Y 軸</p>
          <GlassToggleGroup value={yAxis} onValueChange={setYAxis} aria-label="Y 軸">
            <GlassToggleItem value="show">顯示</GlassToggleItem>
            <GlassToggleItem value="hide">不顯示</GlassToggleItem>
          </GlassToggleGroup>
          <p className="text-base leading-6 text-muted-foreground">欄位選擇</p>
          <GlassToggleGroup
            value={columnSelector}
            onValueChange={setColumnSelector}
            aria-label="欄位選擇區塊"
          >
            <GlassToggleItem value="show">顯示</GlassToggleItem>
            <GlassToggleItem value="hide">不顯示</GlassToggleItem>
          </GlassToggleGroup>
          <p className="text-base leading-6 text-muted-foreground">換行</p>
          <GlassToggleGroup value={wrap} onValueChange={setWrap} aria-label="文字換行">
            <GlassToggleItem value="wrap">換行</GlassToggleItem>
            <GlassToggleItem value="clip">不換行</GlassToggleItem>
          </GlassToggleGroup>
          <p className="text-base leading-6 text-muted-foreground">編輯</p>
          <GlassToggleGroup value={editMode} onValueChange={setEditMode} aria-label="編輯模式">
            <GlassToggleItem value="single">單筆</GlassToggleItem>
            <GlassToggleItem value="batch">批量</GlassToggleItem>
            <GlassToggleItem value="off">關閉</GlassToggleItem>
          </GlassToggleGroup>
        </div>
      </SpecPreviewCard>
      <GlassTable
        columns={TABLE_PREVIEW_COLUMNS}
        rowKey={(row) => row.id}
        config={{
          data: TABLE_PREVIEW_ROWS,
          card: { fieldSelection: columnSelector === "show" },
          header: {
            title: "資料列表",
            component: (
              <GlassButton variant="capsule" size="sm" tone="create">
                新增
              </GlassButton>
            ),
          },
          content: {
            hideField: "email, phone",
            fixedColumn: { left: "name", right: "code", checkBox: true },
            yScroll: { display: yAxis === "show" },
            wrap: wrap === "wrap",
            edit:
              editMode === "off"
                ? undefined
                : {
                    mode: editMode === "batch" ? "batch" : "Single",
                    execution: TABLE_PREVIEW_EXECUTION,
                  },
          },
        }}
      />
    </SpecPreviewLayout>
  );
}
