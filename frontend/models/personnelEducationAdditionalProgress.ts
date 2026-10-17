import type { FileRef, StoredFileRef } from "~/models/common";

export interface PersonnelEducationAdditionalProgressBody {
   educationAdditionalId: number;
   educationYearLevel: any;
   dateReported: string;
   reportTopicId: number;
   detail: string;
   files: StoredFileRef[];
}

export interface PersonnelEducationAdditionalProgressUpdateBody extends PersonnelEducationAdditionalProgressBody {
   filesDelete: FileRef[];
}
