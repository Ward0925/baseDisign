export const API_PATHS = {
  health: "/health",
  examples: "/api/v1/examples",
  exampleById: (id: string) => `/api/v1/examples/${id}`,
} as const;
