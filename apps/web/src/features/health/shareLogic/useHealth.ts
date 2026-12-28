import { useCallback, useEffect, useState } from "react";
import type { HealthResponse } from "@base-disign/contracts";
import { getHealth } from "@/api/health";
import { ApiError } from "@/api/shareLogic/client";

type HealthState = {
  data: HealthResponse["data"] | null;
  loading: boolean;
  error: string | null;
};

export function useHealth() {
  const [state, setState] = useState<HealthState>({
    data: null,
    loading: true,
    error: null,
  });

  const reload = useCallback(async () => {
    setState((current) => ({ ...current, loading: true, error: null }));

    try {
      const response = await getHealth();
      setState({ data: response.data, loading: false, error: null });
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : "無法取得系統狀態。";
      setState({ data: null, loading: false, error: message });
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { ...state, reload };
}
