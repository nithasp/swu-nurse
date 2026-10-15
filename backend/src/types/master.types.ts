export interface MasterItem {
  id: number;
  type: string;
  code: string | null;
  nameTh: string;
  nameEn: string | null;
  parentId: number | null;
  parentCode: string | null;
  amount: number | null;
  sortOrder: number;
  extra: Record<string, unknown>;
  dateCreated: Date;
  dateUpdated: Date;
}

export interface MasterFilters {
  keyword?: string | undefined;
  parentId?: number | undefined;
  parentCode?: string | undefined;
  codes?: string[] | undefined;
}

export interface MasterInput {
  nameTh: string;
  nameEn?: string | null | undefined;
  code?: string | null | undefined;
  parentId?: number | null | undefined;
  parentCode?: string | null | undefined;
  amount?: number | null | undefined;
  sortOrder?: number | undefined;
  extra?: Record<string, unknown> | undefined;
}
