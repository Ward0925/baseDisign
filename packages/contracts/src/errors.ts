export const ERROR_CODES = {
  VALIDATION_ERROR: "VALIDATION_ERROR",
  EXAMPLE_NOT_FOUND: "EXAMPLE_NOT_FOUND",
  CONFLICT: "CONFLICT",
  INTERNAL_ERROR: "INTERNAL_ERROR",
  NETWORK_ERROR: "NETWORK_ERROR",
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

export const ERROR_HTTP_STATUS: Record<
  Exclude<ErrorCode, "NETWORK_ERROR">,
  number
> = {
  VALIDATION_ERROR: 400,
  EXAMPLE_NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_ERROR: 500,
};

export type ApiErrorBody = {
  error: {
    code: string;
    message: string;
  };
};
