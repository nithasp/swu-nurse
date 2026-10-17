export interface DashboardPersonnelFilters {
   agencyIds: number;
}

export interface DashboardAcademicYearFilters {
   yearType: string;
   year: string;
   yearPrevCount: string;
}

export interface DashboardAcademicOwnerFilters extends DashboardAcademicYearFilters {
   ownerIds: any[];
}

export interface DashboardAcademicBudgetSourceFilters {
   year: string;
   yearPrevCount: string;
}
