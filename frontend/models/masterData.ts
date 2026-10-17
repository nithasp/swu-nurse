// The 18 lookup screens under /masterManagement all share one CRUD shape; only the few
// lists with an extra editable column have a form of their own.
import type { ListFilters } from "~/models/common";

export type MasterListFilters = ListFilters;

export interface MasterForm {
   nameTh: string;
}

export interface MasterUpdateForm extends MasterForm {
   id: number;
}

export interface AgencyForm extends MasterForm {
   amount: string;
}

export interface AgencyUpdateForm extends AgencyForm {
   id: number;
}

export interface PrefixForm extends MasterForm {
   nameEn: string;
}

export interface PrefixUpdateForm extends PrefixForm {
   id: number;
}

export interface LeaveTypeForm extends MasterForm {
   parent: string;
}

export interface LeaveTypeUpdateForm extends LeaveTypeForm {
   id: number;
}
