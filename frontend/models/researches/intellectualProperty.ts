import type { ListFilters, WorkMember } from "~/models/common";
import type { ResearchLeader } from "~/models/researches/research";

export interface IntellectualPropertyListFilters extends ListFilters {
   recordYear: any[];
   leaderId: any[];
   dataTypeId: any[];
}

export interface IntellectualPropertyForm {
   datePublish: string;
   leader: ResearchLeader;
   members: WorkMember[];
   name: string;
   contractNumber: string;
   dateContractStart: string;
   dateContractEnd: string;
   fundingId: string;
   budgetSponser: string;
   budgetAmount: string;
   humanEthicsCertificate: string;
   files: any[];
   publisher: string;
   impactFactorId: string;
   weight: string;
   cost: string;
}

export interface IntellectualPropertyUpdateForm extends IntellectualPropertyForm {
   id: number;
   filesDelete: any[];
}
