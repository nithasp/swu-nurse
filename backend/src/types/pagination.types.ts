export interface Paging {
  offset: number;
  max: number | null;
}

export interface Page<T> {
  items: T[];
  total: number;
}
