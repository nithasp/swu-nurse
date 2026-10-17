import type { ListFilters } from "~/models/common";

export interface PersonnelListFilters extends ListFilters {
   agencyIds: number;
   personnelStatusIds: number;
   dateStartedAtSwuA: string;
   dateStartedAtSwuB: string;
}

export type PersonnelShortFilters = ListFilters;

export interface PersonnelInfo {
   prefixId: number;
   internalPrefixId: number;
   firstname: string;
   middlename: string;
   lastname: string;
   firstnameEn: string;
   middlenameEn: string;
   lastnameEn: string;
   gender: string;
   citizenId: string;
   dateStarted: string;
   dateStartedGov: string;
   personnelStatusIds: number;
   professtionalLicenseNo: string;
   dateOfRetirement: string;
   passportNo: string;
   dateStartedAtSwu: string;
   personnelTypeId: number;
   dateReportToWork: string;
   nursingMembershipNo: string;
   dateNursingMembershipExpired: string;
   reasonForRetirement: string;
   detailForRetirement: string;
   imageId: number;
   nursingAssociationNo: string;
   nursingAssociationExpireType: number;
   dateNursingAssociationExpired: string;
}

export interface PersonnelBody {
   username: string;
   password: string;
   enabled: boolean | number;
   roles: number[];
   info: PersonnelInfo;
}

// The password is only sent when the editor chose to reset it.
export interface PersonnelUpdateBody extends Omit<PersonnelBody, "password"> {
   password?: string;
}

export interface ChangePasswordBody {
   password: string;
   confirmPassword: string;
}
