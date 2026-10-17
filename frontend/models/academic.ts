import type { FileRef, ListFilters, SummaryFileRef } from "~/models/common";

export interface AcademicListFilters extends ListFilters {
   educationYearIds: string;
   budgetSourceIds: string;
   ownerIds: string;
}

export type AcademicOwnerListFilters = ListFilters;

export interface AcademicTrainingAlumni {
   id: number;
   name: string;
}

export interface AcademicTrainingAlumniDraft {
   name: string;
}

// Registration-fee projects (/academic, the "RegistrationFees" form).
export interface AcademicRegisterBody {
   budgetSourceId: number;
   dateStart: string;
   dateEnd: string;
   name: string;
   ownerId: number;
   participant: any;
   revenue: any;
   receiveEducationFundCount: any;
   receiveEducationFundAlumniCount: any;
   trainingAlumniList: AcademicTrainingAlumni[];
   traingingSiteCount: any;
   operationTrainingSiteName: string;
   satisfactionOperationAvg: string;
   satisfactionTheoryAvg: string;
   satisfactionOverallAvg: string;
   summaryFiles: SummaryFileRef[];
   filesDelete?: FileRef[];
   trainingAlumniListTemp?: AcademicTrainingAlumniDraft;
}

export interface AcademicRound {
   no: any;
   dateStart: string;
   dateEnd: string;
}

export interface AcademicRoundDraft {
   no: string;
   dateStart: string;
   dateEnd: string;
}

export interface AcademicTarget {
   id?: number;
   name: string;
   count: any;
}

export interface AcademicTargetDraft {
   name: string;
   count: string;
}

// Budget-funded projects (/academic, the "Money" form).
export interface AcademicMoneyBody {
   name: string;
   budgetSourceId: number;
   dateStart: string;
   dateEnd: string;
   rounds: AcademicRound[];
   targets: AcademicTarget[];
   location: string;
   subDistrictId: number;
   districtId: number;
   provinceId: number;
   ownerId: number;
   receiveBudget: any;
   useBudget: any;
   objective: string;
   benefit: string;
   suggestion: string;
   satisfaction: string;
   teachingIntegration: string;
   researchIntegration: string;
   reason: string;
   summaryFiles: SummaryFileRef[];
   filesDelete?: FileRef[];
   roundTemp?: AcademicRoundDraft;
   targetsTemp?: AcademicTargetDraft;
}
