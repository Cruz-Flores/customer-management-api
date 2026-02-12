const BASE_URL = 'https://api.example.com/problems';

export enum ProblemType {
  ValidationError = `${BASE_URL}/validation-error`,
  ResourceNotFound = `${BASE_URL}/resource-not-found`,
  Conflict = `${BASE_URL}/conflict`,
  InvalidParameter = `${BASE_URL}/invalid-parameter`,
  DomainError = `${BASE_URL}/domain-error`,
  InternalError = `${BASE_URL}/internal-error`,
}

export type ProblemDetailError = {
  field?: string;
  message: string;
  code?: string;
};

export type ProblemDetail = {
  type: string;
  title: string;
  status: number;
  detail: string;
  errors?: ProblemDetailError[];
};
