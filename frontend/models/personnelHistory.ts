export interface PersonnelHistory {
   dateOfBirth: string;
   nationalityId: number;
   religionId: number;
   ethnicityId: number;
   dateOfRetirement: string;
   maritalStatusId: number;
   numberOfSibling: number;
   bloodTypeId: number;
   bloodTypeRhId: number;
   militaryServiceStatusId: number;
   chronicDisease: string;
   orderInSibling: number;
}

export interface PersonnelCurrentAddress {
   houseNo: string;
   village: string;
   floor: string;
   soi: string;
   moo: string;
   room: string;
   street: string;
   subDistrictId: number;
   districtId: number;
   provinceId: number;
   zipcode: string;
   didNumber: string;
   tel: string;
   fax: string;
   website: string;
   universityTel: string;
   internalUniversityTel: string;
   internalUniversityTelConnect: string;
   contactTel: string;
   mobileNumber: string;
   buasriID: string;
   primaryEmail: string;
   secondaryEmail: string;
   building: string;
}

export interface PersonnelHistoryBody {
   personnelHistory: PersonnelHistory;
   currentAddress: PersonnelCurrentAddress;
}
