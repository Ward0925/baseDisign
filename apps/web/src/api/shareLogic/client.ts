import {
  ERROR_CODES,
  type ApiErrorBody,
} from "@base-disign/contracts";

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

function getBaseUrl(): string {
  return import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ?? "";
}

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  if (!value || typeof value !== "object" || !("error" in value)) {
    return false;
  }

  const error = (value as ApiErrorBody).error;
  return Boolean(error && typeof error.code === "string" && typeof error.message === "string");
}

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;

  try {
    response = await fetch(`${getBaseUrl()}${path}`, {
      ...init,
      headers,
    });
  } catch {
    throw new ApiError(
      ERROR_CODES.NETWORK_ERROR,
      "目前連不到 API。請確認後端是否已啟動。",
      0,
    );
  }

  const contentType = response.headers.get("content-type") ?? "";
  const payload: unknown = contentType.includes("application/json")
    ? await response.json().catch(() => null)
    : null;

  if (!response.ok) {
    if (isApiErrorBody(payload)) {
      throw new ApiError(payload.error.code, payload.error.message, response.status);
    }

    throw new ApiError(
      ERROR_CODES.NETWORK_ERROR,
      "目前連不到 API。請確認後端是否已啟動。",
      response.status,
    );
  }

  if (payload === null) {
    throw new ApiError(
      ERROR_CODES.INTERNAL_ERROR,
      "API 回應格式不正確。",
      response.status,
    );
  }

  return payload as T;
}
