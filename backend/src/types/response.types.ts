export interface Envelope<T> {
  code: number;
  message: string;
  responseObject: T;
}
