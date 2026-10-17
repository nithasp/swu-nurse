import type { Paging } from "~/models/common";

export interface TrainingReportFilters extends Paging {
   agencyId: any[];
   trainingTypeId: any[];
   yearType: string;
   year: string;
   numberOfYears: string;
}
