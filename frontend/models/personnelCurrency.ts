import type { FileRef, StoredFileRef } from "~/models/common";

export interface PersonnelCurrencyBody {
   currencyId: any;
   currencyNumber: any;
   budgetTypeId: number;
   positionId: number;
   workBranchId: number;
   agencyId: number;
   salary: any;
   experienceCompensation: any;
   specialCompensation: any;
   currencyType: string;
   divisionId: number;
   academicPositionId: number;
   placementDate: string;
   currentLevel: any;
   maxLevel: any;
   files: StoredFileRef[];
}

export interface PersonnelCurrencyUpdateBody extends PersonnelCurrencyBody {
   filesDelete: FileRef[];
}
