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

export interface MasterTypeDef {
  // The `type` column value in master_data
  type: string;
  // Route segment under /masterManagement/<path>/
  path: string;
  // Keys the frontend reads: list under `listKey`, single item under `itemKey`
  listKey: string;
  itemKey: string;
  label: string;
  // Extra editable fields beyond nameTh
  fields: ('nameEn' | 'amount' | 'parent')[];
}

// A dropdown source the frontend asks for by name (`GET /master/:list`).
export interface LookupListDef {
  type: string;
  key: string;
}

// Every list item carries the same keys so each frontend select finds the attribute it binds to.
export interface MasterOption {
  id: number;
  name: string;
  nameTh: string;
  nameEn: string | null;
  code: string | null;
  parentId: number | null;
  parent: string | null;
  amount: number | null;
  no: string;
  typeTh: string;
  zipcodes: string | null;
  dateCreated: Date;
  dateUpdated: Date;
}

// The whole master_data table held in memory for a few seconds, so a page of selects costs one query.
export interface MasterLookupCache {
  at: number;
  byId: Map<number, MasterItem>;
  byType: Map<string, MasterItem[]>;
}
