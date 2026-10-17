// Which of the faculty's strategic guidelines a course matches.
export interface MatchGuideline {
   vision: boolean;
   nurse: boolean;
   teaching: boolean;
   research: boolean;
   academic: boolean;
   profession: boolean;
   management: boolean;
   other: boolean;
   otherRemark?: string;
}

export interface TrainingForm {
   educationYearId: number;
   dateTrainingStart: string;
   dateTrainingEnd: string;
   duration: string;
   course: string;
   trainingPaymentTypeId: number;
   files: any[];
   budgetYearId: number;
   subject: string;
   trainingTypeId: number;
   institution: string;
   location: string;
   lecturer: string;
   matchGuideline: MatchGuideline;
   objective: string;
   detail: string;
   summary: string;
   apply: string;
   evaluation: string;
   suggestion: string;
   trainingPayment: string;
}

export interface TrainingUpdateForm extends TrainingForm {
   id: number;
   filesDelete: any[];
}
