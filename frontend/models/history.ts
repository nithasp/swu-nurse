import type { ListFilters } from "~/models/common";

export interface HistoryFilters extends ListFilters {
   dateA: string;
   dateB: string;
   roleIds: any[];
   moduleIds: any[];
}
