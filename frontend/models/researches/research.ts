import type { ListFilters, WorkMember } from "~/models/common";

export interface ResearchListFilters extends ListFilters {
   recordYear: any[];
   leaderId: any[];
   dataTypeId: any[];
}

export interface ResearchLeader {
   personnelType?: number;
   prefix: number;
   userId: number;
   leaderName?: string;
}

export interface ResearchForm {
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

export interface ResearchUpdateForm extends ResearchForm {
   id: number;
   filesDelete: any[];
}
