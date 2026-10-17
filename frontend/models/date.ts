// Input of `genTextDate`, which converts between Buddhist and Christian years.
export interface TextDateInput {
   date: any;
   format: string;
   oldFormat?: string;
   isBuddhistYear: boolean;
}
