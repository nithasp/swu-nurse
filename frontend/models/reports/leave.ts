import type { ListFilters } from "~/models/common";

export interface LeaveReportFilters extends ListFilters {
   agencies: any[];
   leaveType: any[];
   dateStart: string;
   dateEnd: string;
}
