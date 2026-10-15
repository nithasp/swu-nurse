export const typeDefs = /* GraphQL */ `
  scalar JSON

  type Profile {
    id: Int!
    username: String!
    firstname: String!
    lastname: String!
    email: String!
    selectedRoleId: Int!
    roleName: String!
    isDemo: Boolean!
  }

  type RoleOption {
    id: Int!
    name: String!
  }

  type AuthPayload {
    token: String!
    profile: Profile!
    roles: [RoleOption!]!
    setFirstTimePass: Boolean!
  }

  type PermissionRef {
    id: Int!
    name: String!
    code: String!
  }

  type Role {
    id: Int!
    name: String!
    enabled: Boolean!
    isFixed: Boolean!
    isDefault: Boolean!
    dateUpdated: String!
    permissions: [PermissionRef!]!
  }

  type RolePage {
    roles: [Role!]!
    total: Int!
  }

  type MenuChild {
    code: String!
    name: String!
    permission: Boolean!
  }

  type Module {
    code: String!
    name: String!
    permission: Boolean!
    children: [MenuChild!]!
  }

  type MasterItem {
    id: Int!
    type: String!
    code: String
    nameTh: String!
    nameEn: String
    parentId: Int
    parentCode: String
    amount: Int
    sortOrder: Int!
    extra: JSON!
    dateUpdated: String!
  }

  type PersonnelSummary {
    id: Int!
    username: String!
    enabled: Boolean!
    fullname: String!
    fullnameEn: String!
    citizenId: String!
    age: JSON
    dateStartedAtSwu: String
    durationSinceStart: String!
    personnelStatus: String!
    personnelType: String!
    agency: String!
    position: String!
    academicPosition: String!
  }

  type PersonnelPage {
    personnels: [PersonnelSummary!]!
    total: Int!
  }

  type WorkSummary {
    id: Int!
    recordYear: String!
    leader: String!
    author: String!
    member: [WorkMember!]
    memberNames: String!
    name: String!
    dataType: String!
    articleType: String!
    publisher: String!
    datePublish: String
  }

  type WorkMember {
    member: String!
  }

  type WorkPage {
    items: [WorkSummary!]!
    total: Int!
  }

  type AcademicSummary {
    id: Int!
    educationYear: Int
    educationYearBe: Int
    name: String!
    budgetSource: String!
    budgetSourceCode: String!
    owner: String!
    dateStart: String
    dateEnd: String
  }

  type AcademicPage {
    academicServices: [AcademicSummary!]!
    total: Int!
  }

  type ActivityLog {
    id: Int!
    dateCreated: String!
    username: String
    name: String
    roleName: String
    module: String
    action: String!
    ipAddress: String
  }

  type HistoryPage {
    historyList: [ActivityLog!]!
    total: Int!
  }

  input MasterInput {
    nameTh: String!
    nameEn: String
    amount: Int
    parent: String
  }

  input RoleInput {
    name: String!
    enabled: Boolean
    permissionIds: [Int!]
  }

  input PageInput {
    offset: Int
    max: Int
  }

  type Query {
    """
    The signed-in user's profile (needs an Authorization: Bearer header).
    """
    me: Profile!
    """
    Sidebar menu with the permission flags of the selected role.
    """
    permissionMenu: [Module!]!
    roles(page: PageInput, keyword: String, enabled: Boolean): RolePage!
    """
    Any lookup list by its master_data type, e.g. agency, prefix, province, leaveType.
    """
    masterData(type: String!, parentId: Int, parentCode: String, keyword: String): [MasterItem!]!
    masterDataTypes: [String!]!
    personnelList(
      page: PageInput
      keyword: String
      agencyIds: [Int!]
      personnelStatusIds: [Int!]
    ): PersonnelPage!
    personnel(id: Int!): JSON!
    researches(page: PageInput, keyword: String, recordYears: [Int!], ownerIds: [Int!]): WorkPage!
    research(id: Int!): JSON!
    articles(page: PageInput, keyword: String, recordYears: [Int!], ownerIds: [Int!]): WorkPage!
    article(id: Int!): JSON!
    textbooks(page: PageInput, keyword: String, recordYears: [Int!], ownerIds: [Int!]): WorkPage!
    textbook(id: Int!): JSON!
    academicServices(
      page: PageInput
      keyword: String
      budgetSourceIds: [Int!]
      ownerIds: [Int!]
    ): AcademicPage!
    academicService(id: Int!): JSON!
    history(page: PageInput, keyword: String, roleIds: [Int!], moduleCodes: [String!]): HistoryPage!
    dashboardPersonnelAgency: JSON!
    dashboardPersonnelEducationLevel: JSON!
    dashboardPersonnelAcademicPosition: JSON!
    """
    yearType: calendar | education; year: Buddhist year; count: years back (default 3).
    """
    dashboardResearchPercent(yearType: String, year: Int, count: Int): JSON!
    """
    yearType: budget | education.
    """
    dashboardResearchFunding(yearType: String, year: Int, count: Int): JSON!
    dashboardAcademicBudgetSource(year: Int, count: Int): JSON!
  }

  type Mutation {
    login(username: String!, password: String!): AuthPayload!
    """
    Signs in as the shared demo account (same as POST /auth/demo).
    """
    demoLogin: AuthPayload!
    logout: Boolean!
    createMasterData(type: String!, input: MasterInput!): MasterItem!
    updateMasterData(type: String!, id: Int!, input: MasterInput!): MasterItem!
    deleteMasterData(type: String!, id: Int!): Boolean!
    createRole(input: RoleInput!): Role!
    updateRole(id: Int!, input: RoleInput!): Role!
    deleteRole(id: Int!): Boolean!
    """
    input takes the same JSON body as POST /researches.
    """
    createResearch(input: JSON!): Int!
    updateResearch(id: Int!, input: JSON!): Boolean!
    deleteResearch(id: Int!): Boolean!
    """
    input takes the same JSON body as POST /academic.
    """
    createAcademicService(input: JSON!): Int!
    updateAcademicService(id: Int!, input: JSON!): Boolean!
    deleteAcademicService(id: Int!): Boolean!
  }
`;
