import { useState, type FormEvent } from "react";
import { GlassButton, GlassCard, GlassCardContent, TextField } from "@/components/ui";

type ExampleFormProps = {
  saving: boolean;
  saveError: string | null;
  onSubmit: (name: string) => Promise<boolean>;
};

export function ExampleForm({ saving, saveError, onSubmit }: ExampleFormProps) {
  const [name, setName] = useState("");
  const [fieldError, setFieldError] = useState<string | undefined>();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();

    if (!trimmed) {
      setFieldError("請輸入名稱。");
      return;
    }

    setFieldError(undefined);
    const created = await onSubmit(trimmed);
    if (created) {
      setName("");
    }
  }

  return (
    <GlassCard>
      <GlassCardContent>
        <form className="grid gap-4" onSubmit={(event) => void handleSubmit(event)}>
          <TextField
            label="名稱"
            name="name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (fieldError) {
                setFieldError(undefined);
              }
            }}
            placeholder="例如：第一筆骨架資料"
            hint="這個表單只用來驗證前端到 API 的建立流程。"
            error={fieldError}
            disabled={saving}
          />
          {saveError ? <p className="text-base leading-6 text-destructive">{saveError}</p> : null}
          <GlassButton type="submit" variant="capsule" disabled={saving}>
            {saving ? "建立中…" : "建立 Example"}
          </GlassButton>
        </form>
      </GlassCardContent>
    </GlassCard>
  );
}
