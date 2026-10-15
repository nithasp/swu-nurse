export interface PermissionDef {
  code: string;
  name: string;
  children?: PermissionDef[];
}

// The menu tree the frontend sidebar is built from (`GET /account/permission`). Codes must stay
// in sync with components/sidebar.vue.
export const PERMISSION_TREE: PermissionDef[] = [
  {
    code: 'Dashboard',
    name: 'Dashboard',
    children: [
      { code: 'DashboardPersonnel', name: 'Dashboard งานบุคคล' },
      { code: 'DashboardResearch', name: 'Dashboard งานวิจัย' },
      { code: 'DashboardAdministrator', name: 'Dashboard งานบริการวิชาการ' },
    ],
  },
  {
    code: 'Personnel',
    name: 'งานบุคคล',
    children: [
      { code: 'PersonnelOverview', name: 'รายงานบุคลากร' },
      { code: 'PersonnelRoleManagement', name: 'จัดการสิทธิ์ผู้ใช้งาน' },
    ],
  },
  {
    code: 'Research',
    name: 'งานวิจัย',
    children: [
      { code: 'ResearchOverview', name: 'งานวิจัย' },
      { code: 'ResearchArticle', name: 'บทความวิจัย/วิชาการ' },
      { code: 'ResearchDocument', name: 'หนังสือ/ตำรา' },
      { code: 'ResearchTextBook', name: 'ทรัพย์สินทางปัญญา' },
    ],
  },
  {
    code: 'Administrator',
    name: 'งานบริการวิชาการ',
    children: [{ code: 'AdministrationOverview', name: 'บันทึกงานบริการวิชาการ' }],
  },
  {
    code: 'Report',
    name: 'รายงาน',
    children: [
      { code: 'ReportPersonnel', name: 'รายงานงานบุคคล' },
      { code: 'ReportAdministration', name: 'รายงานงานบริการวิชาการ' },
    ],
  },
  { code: 'Master', name: 'กำหนดค่าพื้นฐาน' },
  { code: 'History', name: 'ประวัติการใช้งาน' },
  { code: 'Account', name: 'ข้อมูลของฉัน' },
];

export const ALL_PERMISSION_CODES: string[] = PERMISSION_TREE.flatMap((module) => [
  module.code,
  ...(module.children ?? []).map((child) => child.code),
]);

export const PERMISSION_NAMES: Record<string, string> = Object.fromEntries(
  PERMISSION_TREE.flatMap((module) => [
    [module.code, module.name],
    ...(module.children ?? []).map((child) => [child.code, child.name] as const),
  ]),
);

export const PARENT_OF: Record<string, string> = Object.fromEntries(
  PERMISSION_TREE.flatMap((module) =>
    (module.children ?? []).map((child) => [child.code, module.code] as const),
  ),
);
