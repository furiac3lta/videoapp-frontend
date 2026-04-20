export interface ApiError {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  validations?: Record<string, string>;
}
