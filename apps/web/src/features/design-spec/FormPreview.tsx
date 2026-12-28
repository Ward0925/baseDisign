import { useEffect, useMemo, useState } from "react";
import {
  GlassButton,
  FormSection,
  NumberField,
  SearchField,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/ui";
import { snapFormColumns, useFormColumns, type FormColumns } from "@/components/ui/shareLogic/form-columns";
import { SpecPreviewCard, SpecPreviewLayout } from "./shareLogic/SpecPreviewCard";

const STATUS_OPTIONS = [
  { value: "draft", label: "草稿" },
  { value: "active", label: "啟用" },
  { value: "pending", label: "待處理" },
  { value: "disabled", label: "停用" },
];

const TAG_OPTIONS = [
  { value: "ops", label: "營運" },
  { value: "monitor", label: "監控" },
  { value: "data", label: "資料" },
  { value: "system", label: "系統" },
  { value: "report", label: "報表" },
];

export function FormPreview() {
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState<string | undefined>();
  const [count, setCount] = useState("7");
  const [status, setStatus] = useState("");
  const [searchStatus, setSearchStatus] = useState("");
  const [tags, setTags] = useState<string[]>(["ops"]);
  const [remark, setRemark] = useState("");
  const [query, setQuery] = useState("");
  const [queryResult, setQueryResult] = useState("尚未查詢");
  const [liveQuery, setLiveQuery] = useState("");
  const [submitLabel, setSubmitLabel] = useState("查詢");
  const [showRequired, setShowRequired] = useState(true);
  const [blockName, setBlockName] = useState("");
  const [blockColumns, setBlockColumns] = useState<FormColumns>(2);
  const [blockColumnInput, setBlockColumnInput] = useState("2");
  const [formColumns, setFormColumns] = useState<FormColumns>(2);
  const [formColumnInput, setFormColumnInput] = useState("2");
  const tokenColumns = useFormColumns();
  const [formName, setFormName] = useState("");
  const [formCount, setFormCount] = useState("7");
  const [formStatus, setFormStatus] = useState("draft");
  const [formTags, setFormTags] = useState<string[]>([]);
  const [formRemark, setFormRemark] = useState("");
  const [formError, setFormError] = useState<string | undefined>();
  const [formSaved, setFormSaved] = useState<string | undefined>();

  useEffect(() => {
    setBlockColumns(tokenColumns);
    setBlockColumnInput(String(tokenColumns));
    setFormColumns(tokenColumns);
    setFormColumnInput(String(tokenColumns));
  }, [tokenColumns]);

  const liveHint = useMemo(() => {
    if (!liveQuery.trim()) return "輸入後立即查詢，不必按送出。";
    return `目前條件：${liveQuery}`;
  }, [liveQuery]);

  return (
    <SpecPreviewLayout>
      <SpecPreviewCard
        title="文字輸入框"
        description="文字、數字、下拉、備註與查詢都走同一套標籤、提示與錯誤。"
      >
        <TextField
          label="名稱"
          name="spec-name"
          value={name}
          placeholder="例如：第一筆資料"
          hint="提示文字在沒有錯誤時顯示。"
          error={nameError}
          onChange={(event) => {
            setName(event.target.value);
            if (nameError) setNameError(undefined);
          }}
        />
        <TextField label="已填寫" name="spec-filled" defaultValue="第一筆資料" />
        <TextField label="停用欄位" name="spec-disabled" defaultValue="不可編輯" disabled />
        <GlassButton
          variant="capsule"
          onClick={() => setNameError(name.trim() ? undefined : "請輸入名稱。")}
        >
          檢查名稱
        </GlassButton>
      </SpecPreviewCard>

      <SpecPreviewCard title="數字輸入框" description="數字可輸入任意值。">
        <NumberField
          label="數量"
          name="spec-count"
          value={count}
          min={0}
          step={1}
          hint="可用右側加減，或直接輸入任意數字。"
          onValueChange={setCount}
        />
        <NumberField
          label="無加減按鈕"
          name="spec-count-plain"
          defaultValue="13"
          stepper={false}
          hint="關閉 stepper 後只保留數字輸入。"
        />
      </SpecPreviewCard>

      <SpecPreviewCard title="備註" description="備註使用多行輸入。">
        <TextAreaField
          label="說明"
          name="spec-remark"
          value={remark}
          placeholder="補充這筆資料的說明"
          hint="備註使用多行輸入，高度至少 96。"
          onChange={(event) => setRemark(event.target.value)}
        />
      </SpecPreviewCard>

      <SpecPreviewCard title="下拉選單" description="可查詢、可複選。">
        <SelectField
          label="狀態"
          name="spec-status"
          options={STATUS_OPTIONS}
          value={status}
          placeholder="請選擇狀態"
          hint="不可查詢，只能從列表選取。"
          onValueChange={setStatus}
        />
        <SelectField
          label="可查詢狀態"
          name="spec-status-search"
          options={STATUS_OPTIONS}
          value={searchStatus}
          searchable
          placeholder="請選擇狀態"
          hint="展開後可輸入關鍵字篩選選項。"
          onValueChange={setSearchStatus}
        />
        <SelectField
          label="標籤"
          name="spec-tags"
          multiple
          searchable
          options={TAG_OPTIONS}
          value={tags}
          placeholder="請選擇標籤"
          hint="可複選，已選項目顯示在欄位內，可再移除。"
          onValueChange={setTags}
        />
      </SpecPreviewCard>

      <SpecPreviewCard title="查詢框">
        <div className="flex flex-wrap gap-2">
          {["查詢", "搜尋", "送出"].map((label) => (
            <GlassButton
              key={label}
              variant="capsule"
              selected={submitLabel === label}
              onClick={() => setSubmitLabel(label)}
            >
              {label}
            </GlassButton>
          ))}
        </div>
        <SearchField
          label="帶送出按鈕"
          name="spec-search-submit"
          value={query}
          submit
          submitLabel={submitLabel}
          hint="送出按鈕名稱可改。按按鈕或 Enter 都會查詢。"
          onValueChange={setQuery}
          onSearch={(value) => setQueryResult(value.trim() ? `查詢：${value}` : "請輸入查詢條件。")}
        />
        <p className="text-base leading-6 text-muted-foreground">{queryResult}</p>
        <SearchField
          label="不帶送出按鈕"
          name="spec-search-live"
          value={liveQuery}
          submit={false}
          hint={liveHint}
          onValueChange={setLiveQuery}
        />
      </SpecPreviewCard>

      <SpecPreviewCard title="label 使用">
        <GlassButton
          variant="capsule"
          selected={showRequired}
          onClick={() => setShowRequired((value) => !value)}
        >
          顯示必填
        </GlassButton>
        <TextField
          label="名稱"
          name="spec-label-required"
          required={showRequired}
          optional={!showRequired}
          placeholder="標籤在欄位上方"
          hint="必填顯示「必填」，非必填可標「選填」。提示在沒有錯誤時顯示。"
        />
        <TextField
          label="名稱"
          name="spec-label-error"
          required
          error="請輸入名稱。"
          hint="有錯誤時不顯示這段提示。"
        />
      </SpecPreviewCard>

      <SpecPreviewCard
        title="新增區塊"
        description="新增區塊用 FormSection，內含 title、欄位與 footer。每列欄位數可直接輸入數字，超過或畫面變窄時自動換列。"
        wide
      >
        <NumberField
          label="一列幾個"
          name="spec-block-columns"
          value={blockColumnInput}
          min={1}
          step={1}
          hint="直接輸入一列要放幾個欄位。超過或畫面變窄時自動換列。"
          onValueChange={(next) => {
            setBlockColumnInput(next);
            const parsed = Number.parseFloat(next);
            if (Number.isFinite(parsed) && parsed >= 1) {
              setBlockColumns(snapFormColumns(parsed));
            }
          }}
        />
        <FormSection
          title="基本資料"
          description="新增區塊包含 title、各式元件與 footer。欄位依一列幾個排列，備註預設佔滿一列。"
          columns={blockColumns}
          footer={
            <>
              <GlassButton variant="capsule">取消</GlassButton>
              <GlassButton variant="capsule" tone="create">
                新增
              </GlassButton>
            </>
          }
        >
          <TextField
            label="區塊名稱"
            name="spec-block-name"
            value={blockName}
            required
            placeholder="例如：第一筆資料"
            onChange={(event) => setBlockName(event.target.value)}
          />
          <NumberField label="排序" name="spec-block-order" defaultValue="3" min={0} step={1} />
          <SelectField
            label="狀態"
            name="spec-block-status"
            options={STATUS_OPTIONS}
            defaultValue="draft"
          />
          <TextAreaField label="備註" name="spec-block-remark" optional placeholder="選填" />
        </FormSection>
      </SpecPreviewCard>

      <SpecPreviewCard title="資料輸入表單" wide>
        <NumberField
          label="一列幾個"
          name="spec-form-columns"
          value={formColumnInput}
          min={1}
          step={1}
          hint="直接輸入一列要放幾個欄位。超過或畫面變窄時自動換列。"
          onValueChange={(next) => {
            setFormColumnInput(next);
            const parsed = Number.parseFloat(next);
            if (Number.isFinite(parsed) && parsed >= 1) {
              setFormColumns(snapFormColumns(parsed));
            }
          }}
        />
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (!formName.trim()) {
              setFormError("請輸入名稱。");
              setFormSaved(undefined);
              return;
            }
            setFormError(undefined);
            setFormSaved(`已送出：${formName}、數量 ${formCount}、狀態 ${formStatus}`);
          }}
        >
          <FormSection
            title="建立資料"
            description="把文字、數字、下拉、備註與查詢組成完整輸入表單。欄位依每列欄位數排列，查詢與備註佔滿一列。"
            columns={formColumns}
            footer={
              <>
                <GlassButton
                  variant="capsule"
                  onClick={() => {
                    setFormName("");
                    setFormCount("7");
                    setFormStatus("draft");
                    setFormTags([]);
                    setFormRemark("");
                    setFormError(undefined);
                    setFormSaved(undefined);
                  }}
                >
                  取消
                </GlassButton>
                <GlassButton type="submit" variant="capsule" tone="create">
                  建立
                </GlassButton>
              </>
            }
          >
            <SearchField
              label="先查詢既有資料"
              name="spec-form-search"
              submit
              submitLabel="查詢"
              placeholder="輸入名稱後查詢"
            />
            <TextField
              label="名稱"
              name="spec-form-name"
              value={formName}
              required
              placeholder="例如：第一筆資料"
              error={formError}
              onChange={(event) => {
                setFormName(event.target.value);
                if (formError) setFormError(undefined);
              }}
            />
            <NumberField
              label="數量"
              name="spec-form-count"
              value={formCount}
              min={0}
              step={1}
              required
              onValueChange={setFormCount}
            />
            <SelectField
              label="狀態"
              name="spec-form-status"
              options={STATUS_OPTIONS}
              value={formStatus}
              required
              onValueChange={setFormStatus}
            />
            <SelectField
              label="標籤"
              name="spec-form-tags"
              multiple
              searchable
              optional
              options={TAG_OPTIONS}
              value={formTags}
              onValueChange={setFormTags}
            />
            <TextAreaField
              label="備註"
              name="spec-form-remark"
              optional
              value={formRemark}
              placeholder="補充說明"
              onChange={(event) => setFormRemark(event.target.value)}
            />
          </FormSection>
        </form>
        {formSaved ? <p className="text-base leading-6">{formSaved}</p> : null}
      </SpecPreviewCard>
    </SpecPreviewLayout>
  );
}
