export interface EmergencyWorkplace {
   houseNo: string;
   village: string;
   floor: string;
   soi: string;
   moo: string;
   room: string;
   street: string;
   districtId: number;
   subDistrictId: number;
   provinceId: number;
   zipcode: string;
   branch: string;
   tel: string;
   fax: string;
   building: string;
}

export interface EmergencyCurrentAddress {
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
   branch: string;
   tel: string;
   fax: string;
   building: string;
}

export interface EmergencyContact {
   prefix: string;
   firstname: string;
   middlename: string;
   lastname: string;
   relationship: string;
   workplace: EmergencyWorkplace;
   currentAddress: EmergencyCurrentAddress;
}

export interface PersonnelEmergencyBody {
   emergencyContact: EmergencyContact;
}
