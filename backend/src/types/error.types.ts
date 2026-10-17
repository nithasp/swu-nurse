export type ErrorCode =
  | 'bad_request'
  | 'invalid_request'
  | 'no_token'
  | 'token_expired'
  | 'token_invalid'
  | 'invalid_credentials'
  | 'forbidden'
  | 'read_only'
  | 'not_found'
  | 'conflict'
  | 'rate_limited'
  | 'internal_error';

export interface HandledError {
  statusCode: number;
  message: string;
  code: ErrorCode;
}

// Thrown values are `unknown`; these describe the few fields read off them.
export interface NamedError {
  name?: string;
}

export interface FrameworkError {
  status?: number;
  type?: string;
  code?: unknown;
}
