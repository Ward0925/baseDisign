import { API_PATHS, type HealthResponse } from "@base-disign/contracts";
import { apiRequest } from "./shareLogic/client";

export function getHealth() {
  return apiRequest<HealthResponse>(API_PATHS.health);
}
