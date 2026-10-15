export interface MasterTypeDef {
  // The `type` column value in master_data
  type: string;
  // Route segment under /masterManagement/<path>/
  path: string;
  // Keys the frontend reads: list under `listKey`, single item under `itemKey`
  listKey: string;
  itemKey: string;
  label: string;
  // Extra editable fields beyond nameTh
  fields: ('nameEn' | 'amount' | 'parent')[];
}

// Lookup lists that have their own management screen (/master page).
export const MANAGED_MASTER_TYPES: MasterTypeDef[] = [
  {
    type: 'prefix',
    path: 'prefix',
    listKey: 'prefix',
    itemKey: 'prefix',
    label: 'คำนำหน้าชื่อ',
    fields: ['nameEn'],
  },
  {
    type: 'personnelType',
    path: 'personnelType',
    listKey: 'personnelTypeList',
    itemKey: 'personnelType',
    label: 'ประเภทบุคลากร',
    fields: [],
  },
  {
    type: 'personnelStatus',
    path: 'personnelStatus',
    listKey: 'personnelStatusList',
    itemKey: 'personnelStatus',
    label: 'สถานภาพบุคลากร',
    fields: [],
  },
  {
    type: 'workBranch',
    path: 'workBranch',
    listKey: 'workBranchList',
    itemKey: 'workBranch',
    label: 'งาน',
    fields: [],
  },
  {
    type: 'agency',
    path: 'agency',
    listKey: 'agencyList',
    itemKey: 'agency',
    label: 'หน่วยงานที่ปฏิบัติงาน',
    fields: ['amount'],
  },
  {
    type: 'position',
    path: 'position',
    listKey: 'positionList',
    itemKey: 'position',
    label: 'ตำแหน่งงาน',
    fields: [],
  },
  {
    type: 'academicPosition',
    path: 'academicPosition',
    listKey: 'academicList',
    itemKey: 'academicPosition',
    label: 'ตำแหน่งทางวิชาการ',
    fields: [],
  },
  {
    type: 'contractType',
    path: 'contractType',
    listKey: 'contractTypeList',
    itemKey: 'contractType',
    label: 'ประเภทสัญญา',
    fields: [],
  },
  {
    type: 'leaveType',
    path: 'leaveType',
    listKey: 'leaveTypeList',
    itemKey: 'leaveType',
    label: 'ประเภทการลา',
    fields: ['parent'],
  },
  {
    type: 'trainingType',
    path: 'trainingType',
    listKey: 'trainingType',
    itemKey: 'trainingType',
    label: 'ประเภทการฝึกอบรม',
    fields: [],
  },
  {
    type: 'educationLevel',
    path: 'educationLevel',
    listKey: 'educationLevel',
    itemKey: 'educationLevel',
    label: 'ระดับการศึกษา',
    fields: [],
  },
  {
    type: 'educationCertification',
    path: 'educationCert',
    listKey: 'educationCertificationList',
    itemKey: 'educationCert',
    label: 'วุฒิการศึกษา',
    fields: [],
  },
  {
    type: 'educationalBranch',
    path: 'educationBranch',
    listKey: 'educationalBranchList',
    itemKey: 'educationalBranch',
    label: 'สาขาวิชา',
    fields: [],
  },
  {
    type: 'educationalInstitution',
    path: 'educationInstitution',
    listKey: 'educationalInstitutionList',
    itemKey: 'educationalInstitution',
    label: 'สถาบันการศึกษา',
    fields: [],
  },
  {
    type: 'reportTopic',
    path: 'reportTopic',
    listKey: 'reportTopicList',
    itemKey: 'reportTopic',
    label: 'หัวข้อรายงานการศึกษาต่อ',
    fields: [],
  },
  {
    type: 'impactFactor',
    path: 'impactFactor',
    listKey: 'impactFactorList',
    itemKey: 'impactFactor',
    label: 'ระดับฐานข้อมูลวารสาร',
    fields: [],
  },
  {
    type: 'textbookImpactFactor',
    path: 'textbookImpactFactor',
    listKey: 'textBookImpactFactorList',
    itemKey: 'textBookImpactFactor',
    label: 'ระดับฐานข้อมูลหนังสือ/ตำรา',
    fields: [],
  },
  {
    type: 'inventionType',
    path: 'inventionType',
    listKey: 'inventionTypeList',
    itemKey: 'inventionType',
    label: 'ประเภทสิ่งประดิษฐ์',
    fields: [],
  },
];

export const MANAGED_BY_PATH: Record<string, MasterTypeDef> = Object.fromEntries(
  MANAGED_MASTER_TYPES.map((def) => [def.path, def]),
);

// Read-only lookup lists under /master/<path>, with the key the frontend expects.
export const LOOKUP_LISTS: Record<string, { type: string; key: string }> = {
  prefix: { type: 'prefix', key: 'prefixList' },
  internalPrefix: { type: 'internalPrefix', key: 'internalPrefixList' },
  personnelStatus: { type: 'personnelStatus', key: 'personnelStatusList' },
  personnelType: { type: 'personnelType', key: 'personnelTypeList' },
  agency: { type: 'agency', key: 'agencyList' },
  bloodType: { type: 'bloodType', key: 'bloodTypeList' },
  bloodTypeRh: { type: 'bloodTypeRh', key: 'bloodTypeRhList' },
  ethnicity: { type: 'ethnicity', key: 'ethnicityList' },
  militaryServiceStatus: { type: 'militaryServiceStatus', key: 'militaryServiceStatusList' },
  nationality: { type: 'nationality', key: 'prefixesList' },
  religion: { type: 'religion', key: 'religionList' },
  maritalStatus: { type: 'maritalStatus', key: 'maritalStatusList' },
  province: { type: 'province', key: 'provinceList' },
  district: { type: 'district', key: 'districtList' },
  subdistrict: { type: 'subdistrict', key: 'subDistrictList' },
  currency: { type: 'currency', key: 'currencyList' },
  budgetType: { type: 'budgetType', key: 'budgetTypeList' },
  position: { type: 'position', key: 'positionList' },
  workBranch: { type: 'workBranch', key: 'workBranchList' },
  academicPosition: { type: 'academicPosition', key: 'academicPositionList' },
  division: { type: 'division', key: 'divisionList' },
  addressType: { type: 'addressType', key: 'addressTypeList' },
  educationLevel: { type: 'educationLevel', key: 'educationLevelList' },
  educationCertification: { type: 'educationCertification', key: 'educationCertificationList' },
  educationalInstitution: { type: 'educationalInstitution', key: 'educationalInstitutionList' },
  educationalBranchGroup: { type: 'educationalBranchGroup', key: 'educationalBranchGroupList' },
  educationalBranch: { type: 'educationalBranch', key: 'educationalBranchList' },
  country: { type: 'country', key: 'countryList' },
  leaveType: { type: 'leaveType', key: 'leaveTypeList' },
  reportTopic: { type: 'reportTopic', key: 'reportTopicList' },
  trainingPaymentType: { type: 'trainingPaymentType', key: 'trainingPaymentTypeList' },
  trainingType: { type: 'trainingType', key: 'trainingTypeList' },
  contractType: { type: 'contractType', key: 'contractTypeList' },
  budgetSource: { type: 'budgetSource', key: 'budgetSourceList' },
  textbookImpactFactor: { type: 'textbookImpactFactor', key: 'textBookImpactFactorList' },
  impactFactor: { type: 'impactFactor', key: 'impactFactorList' },
  inventionType: { type: 'inventionType', key: 'inventionTypeList' },
  articleType: { type: 'articleType', key: 'articleTypesList' },
  funding: { type: 'funding', key: 'fundingsList' },
  personnelInExternal: { type: 'personnelInExternal', key: 'personnelList' },
  educationYear: { type: 'educationYear', key: 'educationYearList' },
  budgetYear: { type: 'budgetYear', key: 'budgetYearList' },
};

// The training form hardcodes id 1 as "paid", and the academic form hardcodes budget-source ids
// 1/2/3, so training payment types are a fixed enum rather than master_data rows.
export const TRAINING_PAYMENT_TYPES = [
  { id: 1, name: 'มีค่าใช้จ่าย', nameTh: 'มีค่าใช้จ่าย', code: 'paid' },
  { id: 2, name: 'ไม่มีค่าใช้จ่าย', nameTh: 'ไม่มีค่าใช้จ่าย', code: 'free' },
];

export const ALL_MASTER_TYPES: string[] = [
  ...new Set([...MANAGED_MASTER_TYPES.map((d) => d.type), ...Object.values(LOOKUP_LISTS).map((l) => l.type)]),
];
