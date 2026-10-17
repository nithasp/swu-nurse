export interface ContractForm {
   contractNo: string;
   dateContract: string;
   dateHired: string;
   dateContractExpired: string;
   dateContractCancel: string;
   detail: string;
   files: any[];
   contractTypeId: number;
   cancelContract: boolean;
}

export interface ContractUpdateForm extends ContractForm {
   id: number;
   filesDelete: any[];
}
