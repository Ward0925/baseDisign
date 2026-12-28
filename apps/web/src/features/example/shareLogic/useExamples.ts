import { useCallback, useEffect, useState } from "react";
import type { Example } from "@base-disign/contracts";
import { ApiError } from "@/api/shareLogic/client";
import { createExample, listExamples } from "@/api/example";

type ExamplesState = {
  items: Example[];
  loading: boolean;
  error: string | null;
  saving: boolean;
  saveError: string | null;
};

export function useExamples() {
  const [state, setState] = useState<ExamplesState>({
    items: [],
    loading: true,
    error: null,
    saving: false,
    saveError: null,
  });

  const reload = useCallback(async () => {
    setState((current) => ({ ...current, loading: true, error: null }));

    try {
      const response = await listExamples();
      setState((current) => ({
        ...current,
        items: response.data,
        loading: false,
        error: null,
      }));
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : "無法取得 example 列表。";
      setState((current) => ({
        ...current,
        items: [],
        loading: false,
        error: message,
      }));
    }
  }, []);

  const create = useCallback(async (name: string) => {
    setState((current) => ({ ...current, saving: true, saveError: null }));

    try {
      await createExample({ name });
      const response = await listExamples();
      setState((current) => ({
        ...current,
        items: response.data,
        saving: false,
        saveError: null,
      }));
      return true;
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : "建立失敗，請稍後再試。";
      setState((current) => ({
        ...current,
        saving: false,
        saveError: message,
      }));
      return false;
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { ...state, reload, create };
}
