export interface Permission {
  id: number;
  code: string;
  name: string;
  parentId: number | null;
  sortOrder: number;
}

export interface Role {
  id: number;
  name: string;
  enabled: boolean;
  isFixed: boolean;
  isDefault: boolean;
  dateUpdated: Date;
  permissions: { id: number; name: string; code: string }[];
}

export interface RoleFilters {
  keyword?: string | undefined;
  enabled?: boolean | undefined;
  permissionIds?: number[] | undefined;
}

export interface RoleInput {
  name: string;
  enabled: boolean;
  permissionIds: number[];
}

export interface PermissionModule {
  code: string;
  name: string;
  permission: boolean;
  children: { code: string; name: string; permission: boolean }[];
}
