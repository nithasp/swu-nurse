import type { ListFilters } from "~/models/common";

export interface RoleFilters extends ListFilters {
   enabled: number;
   permissionIds: any[];
}

export interface RoleForm {
   name: string;
   enabled: string;
   permissionIds: any[];
}

export interface RoleUpdateForm extends RoleForm {
   id: number;
}
