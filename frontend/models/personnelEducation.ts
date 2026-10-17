import type { FileRef, StoredFileRef } from "~/models/common";

export interface PersonnelEducationBody {
   educationYearId: number;
   educationLevelId: number;
   educationInstitutionId: number;
   educationCertificationId: number;
   educationalBranchId: number;
   dateStartEducation: string;
   course: string;
   yearFinishEducationId: number;
   dateFinishEducation: string;
   govCertify: boolean;
   evaluate: boolean;
   remark: string;
   countryId: number;
   avgGrade: number | string;
   files: StoredFileRef[];
}

export interface PersonnelEducationUpdateBody extends PersonnelEducationBody {
   filesDelete: FileRef[];
}
