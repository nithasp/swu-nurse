// Query parameters of the dropdown sources under /master.
export interface PermissionListFilters {
   keyword: string;
}

export interface MembersListFilters {
   remove: any[];
}

export interface DistrictListFilters {
   provinceId: string;
}

export interface SubdistrictListFilters {
   districtId: string;
}

export interface LeaveTypeListFilters {
   parent: string;
}
