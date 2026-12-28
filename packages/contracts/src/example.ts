export type Example = {
  id: string;
  name: string;
  createdAt: string;
};

export type CreateExampleRequest = {
  name: string;
};

export type ExampleListResponse = {
  data: Example[];
  meta: {
    count: number;
  };
};

export type ExampleResponse = {
  data: Example;
};
