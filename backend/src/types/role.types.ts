export interface Permission {
  id: number;
  code: string;
  name: string;
  parentId: number | null;
  sortOrder: number;
}

export interface RolePermissionRef {
  id: number;
  name: string;
  code: string;
}

export interface Role {
  id: number;
  name: string;
  enabled: boolean;
  isFixed: boolean;
  isDefault: boolean;
  dateUpdated: Date;
  permissions: RolePermissionRef[];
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
  children: PermissionModuleChild[];
}

export interface PermissionModuleChild {
  code: string;
  name: string;
  permission: boolean;
}

// The sidebar menu tree the frontend is built from; codes must stay in sync with
// components/sidebar.vue.
export interface PermissionDef {
  code: string;
  name: string;
  children?: PermissionDef[];
}

export interface RoleFlags {
  isFixed?: boolean;
  isDefault?: boolean;
}
