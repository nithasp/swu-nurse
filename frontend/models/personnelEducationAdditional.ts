import type { FileRef, StoredFileRef } from "~/models/common";

export interface PersonnelEducationAdditionalBody {
   educationYearId: number;
   contractNumber: string;
   educationLevelId: number;
   course: string;
   dateLeaveEducationStart: string;
   dateLeaveEducationEnd: string;
   implementation: string;
   fileId: number;
   leaveTypeId: number;
   educationCertificationId: number;
   educationInstitutionId: number;
   files: StoredFileRef[];
}

export interface PersonnelEducationAdditionalUpdateBody extends PersonnelEducationAdditionalBody {
   filesDelete: FileRef[];
}
