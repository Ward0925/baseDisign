import {
  API_PATHS,
  type CreateExampleRequest,
  type ExampleListResponse,
  type ExampleResponse,
} from "@base-disign/contracts";
import { apiRequest } from "./shareLogic/client";

export function listExamples() {
  return apiRequest<ExampleListResponse>(API_PATHS.examples);
}

export function createExample(input: CreateExampleRequest) {
  return apiRequest<ExampleResponse>(API_PATHS.examples, {
    method: "POST",
    body: JSON.stringify(input),
  });
}
