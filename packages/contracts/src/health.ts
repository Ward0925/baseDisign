export type HealthResponse = {
  data: {
    status: "ok";
    api: { name: "api"; version: string };
    core: { name: "core"; version: string };
  };
};
