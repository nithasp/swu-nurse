import { config } from '../config';
import { PERMISSION_TREE } from '../constants/permissions';
import pool, { withTransaction } from '../database';
import { hashPassword } from '../services/password.service';
import { Queryable } from '../types/database.types';
import { BUDGET_SOURCES, MASTER_LISTS, MasterSeed, PROVINCES } from './seed/masterData';
import {
  ACADEMIC_PROJECTS,
  ARTICLE_TITLES,
  EXTERNAL_PEOPLE,
  PEOPLE,
  PUBLISHERS,
  RESEARCH_TITLES,
  TEXTBOOK_PUBLISHERS,
  TEXTBOOK_TITLES,
  TRAINING_COURSES,
} from './seed/people';
import { addDays, addYears, createRandom } from './seed/random';

const PERSONNEL_PASSWORD = 'Swu@12345678';

type Ids = Record<string, number>;
type Master = Record<string, Ids>;

interface SeededUser {
  id: number;
  firstname: string;
  lastname: string;
  gender: 'female' | 'male';
  academic: boolean;
  agencyCode: string;
  academicPositionCode: string;
  startedAt: Date;
  birth: Date;
}

const rnd = createRandom(20240614);

const TRUNCATE = `
  TRUNCATE TABLE activity_logs, sessions, entity_files, files, work_members, textbooks, articles, researches,
    academic_services, personnel_trainings, personnel_leaves, personnel_contracts,
    personnel_education_additional_progress, personnel_education_additionals, personnel_educations,
    personnel_currencies, personnel_addresses, personnel_emergency_contacts, personnel_current_address,
    personnel_history, personnel_info, user_roles, role_permissions, users, roles, master_data
  RESTART IDENTITY CASCADE`;

async function insertMaster(
  db: Queryable,
  type: string,
  items: MasterSeed[],
  parentId: number | null = null,
): Promise<Ids> {
  const ids: Ids = {};
  for (const [index, item] of items.entries()) {
    const { rows } = await db.query(
      `INSERT INTO master_data (type, code, name_th, name_en, parent_id, parent_code, amount, sort_order, extra)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
      [
        type,
        item.code ?? null,
        item.nameTh,
        item.nameEn ?? null,
        parentId,
        item.parentCode ?? null,
        item.amount ?? null,
        index + 1,
        JSON.stringify(item.extra ?? {}),
      ],
    );
    ids[item.code ?? item.nameTh] = rows[0].id as number;
  }
  return ids;
}

async function seedPermissions(db: Queryable): Promise<Ids> {
  const ids: Ids = {};
  let order = 0;
  for (const module of PERMISSION_TREE) {
    order += 1;
    const { rows } = await db.query(
      `INSERT INTO permissions (code, name, parent_id, sort_order) VALUES ($1, $2, NULL, $3)
       ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name, parent_id = NULL, sort_order = EXCLUDED.sort_order RETURNING id`,
      [module.code, module.name, order],
    );
    ids[module.code] = rows[0].id as number;
    for (const child of module.children ?? []) {
      order += 1;
      const { rows: childRows } = await db.query(
        `INSERT INTO permissions (code, name, parent_id, sort_order) VALUES ($1, $2, $3, $4)
         ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name, parent_id = EXCLUDED.parent_id, sort_order = EXCLUDED.sort_order RETURNING id`,
        [child.code, child.name, ids[module.code], order],
      );
      ids[child.code] = childRows[0].id as number;
    }
  }
  return ids;
}

async function seedMasterData(db: Queryable): Promise<Master> {
  const master: Master = {};
  // Budget sources go first so they take ids 1, 2 and 3, which the academic form relies on.
  master.budgetSource = await insertMaster(db, 'budgetSource', BUDGET_SOURCES);
  for (const [type, items] of Object.entries(MASTER_LISTS))
    master[type] = await insertMaster(db, type, items);

  master.province = {};
  master.district = {};
  master.subdistrict = {};
  for (const province of PROVINCES) {
    const provinceIds = await insertMaster(db, 'province', [{ nameTh: province.name }]);
    const provinceId = provinceIds[province.name]!;
    master.province[province.name] = provinceId;
    for (const district of province.districts) {
      const districtIds = await insertMaster(db, 'district', [{ nameTh: district.name }], provinceId);
      const districtId = districtIds[district.name]!;
      master.district[`${province.name}/${district.name}`] = districtId;
      const subs = await insertMaster(
        db,
        'subdistrict',
        district.subdistricts.map((s) => ({ nameTh: s.name, extra: { zipcodes: s.zipcode } })),
        districtId,
      );
      for (const sub of district.subdistricts)
        master.subdistrict[`${province.name}/${district.name}/${sub.name}`] = subs[sub.name]!;
    }
  }
  return master;
}

const ROLE_DEFS = [
  { key: 'admin', name: 'ผู้ดูแลระบบ', isFixed: true, isDefault: false, codes: 'ALL' as const },
  {
    key: 'executive',
    name: 'ผู้บริหาร',
    isFixed: false,
    isDefault: false,
    codes: [
      'DashboardPersonnel',
      'DashboardResearch',
      'DashboardAdministrator',
      'ReportPersonnel',
      'ReportAdministration',
      'History',
      'Account',
    ],
  },
  {
    key: 'hr',
    name: 'เจ้าหน้าที่งานบุคคล',
    isFixed: false,
    isDefault: false,
    codes: ['DashboardPersonnel', 'PersonnelOverview', 'ReportPersonnel', 'Master', 'Account'],
  },
  {
    key: 'research',
    name: 'เจ้าหน้าที่งานวิจัย',
    isFixed: false,
    isDefault: false,
    codes: [
      'DashboardResearch',
      'ResearchOverview',
      'ResearchArticle',
      'ResearchDocument',
      'ResearchTextBook',
      'Account',
    ],
  },
  {
    key: 'academic',
    name: 'เจ้าหน้าที่บริการวิชาการ',
    isFixed: false,
    isDefault: false,
    codes: ['DashboardAdministrator', 'AdministrationOverview', 'ReportAdministration', 'Account'],
  },
  {
    key: 'lecturer',
    name: 'อาจารย์',
    isFixed: false,
    isDefault: true,
    codes: [
      'DashboardPersonnel',
      'DashboardResearch',
      'DashboardAdministrator',
      'ResearchOverview',
      'ResearchArticle',
      'ResearchDocument',
      'Account',
    ],
  },
];

async function seedRoles(db: Queryable, permissions: Ids): Promise<Ids> {
  const ids: Ids = {};
  for (const def of ROLE_DEFS) {
    const { rows } = await db.query(
      'INSERT INTO roles (name, enabled, is_fixed, is_default) VALUES ($1, TRUE, $2, $3) RETURNING id',
      [def.name, def.isFixed, def.isDefault],
    );
    const roleId = rows[0].id as number;
    ids[def.key] = roleId;
    const codes = def.codes === 'ALL' ? Object.keys(permissions) : withParents(def.codes);
    for (const code of codes) {
      await db.query(
        'INSERT INTO role_permissions (role_id, permission_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [roleId, permissions[code]],
      );
    }
  }
  return ids;
}

function withParents(codes: string[]): string[] {
  const out = new Set(codes);
  for (const module of PERMISSION_TREE) {
    if (module.children?.some((child) => out.has(child.code))) out.add(module.code);
  }
  return [...out];
}

async function createUser(
  db: Queryable,
  input: {
    username: string;
    passwordHash: string;
    firstTimePass: boolean;
    isDemo: boolean;
    isSystem?: boolean;
    roleIds: number[];
    firstname: string;
    lastname: string;
    firstnameEn?: string;
    lastnameEn?: string;
    prefixId?: number | null;
    gender?: string;
  },
): Promise<number> {
  const { rows } = await db.query(
    `INSERT INTO users (username, password_hash, first_time_pass, enabled, is_demo, is_system, selected_role_id)
     VALUES ($1, $2, $3, TRUE, $4, $5, $6) RETURNING id`,
    [
      input.username,
      input.passwordHash,
      input.firstTimePass,
      input.isDemo,
      input.isSystem ?? false,
      input.roleIds[0] ?? null,
    ],
  );
  const id = rows[0].id as number;
  for (const roleId of input.roleIds) {
    await db.query('INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)', [id, roleId]);
  }
  await db.query(
    `INSERT INTO personnel_info (user_id, firstname, lastname, firstname_en, lastname_en, prefix_id, gender)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      id,
      input.firstname,
      input.lastname,
      input.firstnameEn ?? null,
      input.lastnameEn ?? null,
      input.prefixId ?? null,
      input.gender ?? null,
    ],
  );
  return id;
}

const email = (firstnameEn: string, lastnameEn: string): string =>
  `${firstnameEn.toLowerCase()}.${lastnameEn.slice(0, 2).toLowerCase()}@swu.ac.th`;

async function seedUsers(db: Queryable, roles: Ids, master: Master): Promise<SeededUser[]> {
  const sharedHash = await hashPassword(PERSONNEL_PASSWORD);
  const adminHash = await hashPassword(config.adminSeed.password);
  const demoHash = await hashPassword(config.demo.password);

  await createUser(db, {
    username: config.adminSeed.username,
    passwordHash: adminHash,
    firstTimePass: true,
    isDemo: false,
    isSystem: true,
    roleIds: [roles.admin!],
    firstname: 'ผู้ดูแล',
    lastname: 'ระบบ',
    firstnameEn: 'System',
    lastnameEn: 'Administrator',
    prefixId: master.prefix!.mr!,
    gender: 'male',
  });

  await createUser(db, {
    username: config.demo.username,
    passwordHash: demoHash,
    firstTimePass: true,
    isDemo: true,
    isSystem: true,
    roleIds: [roles.admin!, roles.executive!],
    firstname: 'ผู้เยี่ยมชม',
    lastname: 'ระบบสาธิต',
    firstnameEn: 'Demo',
    lastnameEn: 'Visitor',
    prefixId: null,
    gender: 'female',
  });

  const agencyCodes = ['adult', 'child', 'maternal', 'mental', 'community'];
  const users: SeededUser[] = [];
  for (const [index, person] of PEOPLE.entries()) {
    const academic = index < 27;
    const academicPositionCode = academic
      ? rnd.pick(['lecturer', 'lecturer', 'lecturer', 'asst', 'asst', 'assoc', 'prof'])
      : 'lecturer';
    const hasDoctorate = academic && rnd.chance(0.6);
    const prefixCode = academic
      ? academicPositionCode === 'lecturer'
        ? hasDoctorate
          ? 'dr'
          : person.gender === 'male'
            ? 'mr'
            : 'miss'
        : `${academicPositionCode}${hasDoctorate ? '_dr' : ''}`
      : person.gender === 'male'
        ? 'mr'
        : rnd.pick(['miss', 'mrs']);
    const roleIds = academic
      ? [roles.lecturer!, ...(rnd.chance(0.25) ? [roles.research!] : [])]
      : [rnd.pick([roles.hr!, roles.academic!, roles.research!])];
    if (index === 0) roleIds.push(roles.executive!);
    const id = await createUser(db, {
      username: email(person.firstnameEn, person.lastnameEn),
      passwordHash: sharedHash,
      firstTimePass: index < PEOPLE.length - 2,
      isDemo: false,
      roleIds,
      firstname: person.firstname,
      lastname: person.lastname,
      firstnameEn: person.firstnameEn,
      lastnameEn: person.lastnameEn,
      prefixId: master.prefix![prefixCode] ?? null,
      gender: person.gender,
    });
    users.push({
      id,
      firstname: person.firstname,
      lastname: person.lastname,
      gender: person.gender,
      academic,
      agencyCode: academic ? agencyCodes[index % agencyCodes.length]! : 'office',
      academicPositionCode,
      startedAt: rnd.date(2004, 2023),
      birth: rnd.date(1966, 1995),
    });
  }
  return users;
}

async function seedPersonnelDetails(db: Queryable, users: SeededUser[], master: Master): Promise<void> {
  const provinceNames = Object.keys(master.province!);
  const statusCodes = ['active', 'active', 'active', 'active', 'active', 'active', 'study', 'retired'];
  const internalPrefix = (u: SeededUser) =>
    u.academic
      ? master.internalPrefix![
          { lecturer: 'lecturer', asst: 'asst', assoc: 'assoc', prof: 'prof' }[u.academicPositionCode] ??
            'lecturer'
        ]
      : master.internalPrefix![u.gender === 'male' ? 'mr' : 'miss'];

  for (const [index, u] of users.entries()) {
    const statusCode = index < 30 ? 'active' : rnd.pick(statusCodes);
    const retirement = new Date(u.birth.getFullYear() + 60, 8, 30, 12);
    await db.query(
      `UPDATE personnel_info SET internal_prefix_id = $2, citizen_id = $3, date_started = $4, date_started_gov = $4,
         personnel_status_id = $5, professional_license_no = $6, date_of_retirement = $7, passport_no = $8,
         date_started_at_swu = $4, personnel_type_id = $9, date_report_to_work = $4, nursing_membership_no = $10,
         date_nursing_membership_expired = $11, nursing_association_no = $12, nursing_association_expire_type = $13,
         date_nursing_association_expired = $14
       WHERE user_id = $1`,
      [
        u.id,
        internalPrefix(u),
        `1${rnd.digits(12)}`,
        u.startedAt,
        master.personnelStatus![statusCode],
        u.academic ? `${rnd.int(4511, 4599)}${rnd.digits(6)}` : null,
        retirement,
        rnd.chance(0.3) ? `AA${rnd.digits(7)}` : null,
        master.personnelType![u.academic ? 'academic' : 'support'],
        u.academic ? `พย.${rnd.digits(6)}` : null,
        u.academic ? addYears(new Date(), rnd.int(1, 4)) : null,
        u.academic ? `สพ.${rnd.digits(5)}` : null,
        u.academic && rnd.chance(0.3) ? 2 : 1,
        u.academic ? addYears(new Date(), rnd.int(1, 5)) : null,
      ],
    );

    const provinceName = rnd.pick(provinceNames);
    const districtKey = rnd.pick(
      Object.keys(master.district!).filter((k) => k.startsWith(`${provinceName}/`)),
    );
    const subKey = rnd.pick(Object.keys(master.subdistrict!).filter((k) => k.startsWith(`${districtKey}/`)));
    const zipcode = (
      await db.query(`SELECT extra->>'zipcodes' AS zip FROM master_data WHERE id = $1`, [
        master.subdistrict![subKey],
      ])
    ).rows[0]?.zip as string;
    const addressParts = {
      houseNo: `${rnd.int(1, 299)}/${rnd.int(1, 50)}`,
      moo: String(rnd.int(1, 12)),
      soi: rnd.chance(0.5) ? `ซอย ${rnd.int(1, 40)}` : '',
      street: rnd.pick(['ถนนรังสิต-นครนายก', 'ถนนสุขุมวิท', 'ถนนพหลโยธิน', 'ถนนเพชรเกษม', 'ถนนมิตรภาพ', '']),
      subDistrictId: master.subdistrict![subKey],
      districtId: master.district![districtKey],
      provinceId: master.province![provinceName],
      zipcode,
    };

    await db.query(
      `INSERT INTO personnel_history (user_id, date_of_birth, nationality_id, religion_id, ethnicity_id, date_of_retirement,
         marital_status_id, number_of_sibling, blood_type_id, blood_type_rh_id, military_service_status_id, chronic_disease, order_in_sibling)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      [
        u.id,
        u.birth,
        master.nationality!.thai,
        master.religion![rnd.pick(['buddhism', 'buddhism', 'buddhism', 'christianity', 'islam'])],
        master.ethnicity![rnd.pick(['thai', 'thai', 'chinese'])],
        retirement,
        master.maritalStatus![rnd.pick(['single', 'married', 'married', 'divorced'])],
        rnd.int(1, 5),
        master.bloodType![rnd.pick(['A', 'B', 'AB', 'O'])],
        master.bloodTypeRh![rnd.chance(0.95) ? 'positive' : 'negative'],
        master.militaryServiceStatus![u.gender === 'male' ? rnd.pick(['exempt', 'completed']) : 'na'],
        rnd.chance(0.8) ? '-' : rnd.pick(['ความดันโลหิตสูง', 'เบาหวาน', 'ภูมิแพ้']),
        rnd.int(1, 3),
      ],
    );

    await db.query(
      `INSERT INTO personnel_current_address (user_id, house_no, village, floor, soi, moo, room, street, sub_district_id, district_id,
         province_id, zipcode, tel, mobile_number, university_tel, internal_university_tel, buasri_id, primary_email, secondary_email)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)`,
      [
        u.id,
        addressParts.houseNo,
        rnd.chance(0.4) ? rnd.pick(['หมู่บ้านสราญรมย์', 'หมู่บ้านเพอร์เฟคพาร์ค', 'หมู่บ้านชวนชื่น']) : '',
        '',
        addressParts.soi,
        addressParts.moo,
        '',
        addressParts.street,
        addressParts.subDistrictId,
        addressParts.districtId,
        addressParts.provinceId,
        addressParts.zipcode,
        `0${rnd.int(2, 5)}${rnd.digits(7)}`,
        `08${rnd.digits(8)}`,
        '02-649-5000',
        String(rnd.int(27000, 27999)),
        `${u.firstname.slice(0, 1)}${rnd.digits(4)}`,
        email(PEOPLE[index]!.firstnameEn, PEOPLE[index]!.lastnameEn),
        rnd.chance(0.5) ? `${PEOPLE[index]!.firstnameEn.toLowerCase()}${rnd.int(10, 99)}@gmail.com` : '',
      ],
    );

    if (rnd.chance(0.8)) {
      const contactName = rnd.pick(PEOPLE);
      const contactAddress = {
        ...addressParts,
        tel: `08${rnd.digits(8)}`,
        fax: '',
        building: '',
        village: '',
        floor: '',
        room: '',
      };
      await db.query(
        `INSERT INTO personnel_emergency_contacts (user_id, prefix, firstname, middlename, lastname, relationship, workplace, current_address)
         VALUES ($1, $2, $3, '', $4, $5, $6::jsonb, $7::jsonb)`,
        [
          u.id,
          contactName.gender === 'male' ? 'นาย' : 'นาง',
          contactName.firstname,
          u.lastname,
          rnd.pick(['บิดา', 'มารดา', 'คู่สมรส', 'พี่/น้อง']),
          JSON.stringify({
            ...contactAddress,
            branch: rnd.pick(['บริษัท ไทยประกันชีวิต จำกัด', 'โรงพยาบาลนครนายก', 'สำนักงานเขตวัฒนา']),
          }),
          JSON.stringify(contactAddress),
        ],
      );
    }

    for (const typeCode of ['registered', ...(rnd.chance(0.5) ? ['current'] : [])]) {
      await db.query(
        `INSERT INTO personnel_addresses (user_id, enabled, address_type_id, house_no, moo, soi, street, sub_district_id, district_id, province_id, zipcode, tel)
         VALUES ($1, TRUE, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          u.id,
          master.addressType![typeCode],
          addressParts.houseNo,
          addressParts.moo,
          addressParts.soi,
          addressParts.street,
          addressParts.subDistrictId,
          addressParts.districtId,
          addressParts.provinceId,
          addressParts.zipcode,
          `08${rnd.digits(8)}`,
        ],
      );
    }

    const positionCode = u.academic
      ? 'lecturer'
      : rnd.pick(['edu_officer', 'finance_officer', 'general_officer', 'it_officer', 'planner']);
    const workBranchCode = u.academic
      ? 'teaching'
      : rnd.pick(['admin', 'finance', 'education', 'research', 'it', 'planning']);
    const currencyCodes = Object.keys(master.currency!);
    const salaryBase = u.academic
      ? ({ lecturer: 31500, asst: 42000, assoc: 56000, prof: 72000 }[u.academicPositionCode] ?? 31500)
      : 21000;
    await db.query(
      `INSERT INTO personnel_currencies (user_id, currency_id, currency_number, budget_type_id, position_id, work_branch_id, agency_id, salary,
         experience_compensation, special_compensation, currency_type, division_id, academic_position_id, placement_date, current_level, max_level)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
      [
        u.id,
        master.currency![currencyCodes[index % currencyCodes.length]!],
        String(1001 + (index % currencyCodes.length)),
        master.budgetType![rnd.pick(['government', 'university', 'faculty'])],
        master.position![positionCode],
        master.workBranch![workBranchCode],
        master.agency![u.agencyCode],
        salaryBase + rnd.int(0, 20) * 500,
        u.academic ? rnd.int(0, 6) * 1000 : 0,
        u.academic && u.academicPositionCode !== 'lecturer' ? rnd.int(3, 8) * 1000 : 0,
        rnd.pick(['พนักงานมหาวิทยาลัย', 'พนักงานมหาวิทยาลัย', 'ข้าราชการ']),
        master.division![u.academic ? 'faculty' : 'dean_office'],
        u.academic ? master.academicPosition![u.academicPositionCode] : null,
        addDays(u.startedAt, rnd.int(0, 400)),
        String(rnd.int(1, 5)),
        '7',
      ],
    );

    const educations: { level: string; cert: string; year: number }[] = [
      {
        level: 'bachelor',
        cert: u.academic ? 'bns' : rnd.pick(['bba', 'bsc']),
        year: u.birth.getFullYear() + 22,
      },
    ];
    if (u.academic || rnd.chance(0.3))
      educations.push({
        level: 'master',
        cert: u.academic ? rnd.pick(['mns', 'mph', 'msc']) : 'med',
        year: u.birth.getFullYear() + 27,
      });
    if (u.academic && u.academicPositionCode !== 'lecturer')
      educations.push({ level: 'doctoral', cert: 'phd', year: u.birth.getFullYear() + 33 });
    for (const edu of educations) {
      const start = new Date(edu.year - 4 + (edu.level === 'bachelor' ? 0 : 2), 7, 1, 12);
      const finish = new Date(edu.year, 4, 15, 12);
      const abroad = edu.level === 'doctoral' && rnd.chance(0.3);
      await db.query(
        `INSERT INTO personnel_educations (user_id, education_year_id, education_level_id, education_institution_id, education_certification_id,
           educational_branch_id, date_start_education, course, year_finish_education_id, date_finish_education, gov_certify, evaluate, remark, country_id, avg_grade)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, TRUE, $11, '', $12, $13)`,
        [
          u.id,
          master.educationYear![String(start.getFullYear() + 543 - 1)] ?? null,
          master.educationLevel![edu.level],
          master.educationalInstitution![
            abroad
              ? rnd.pick(['unimelb', 'jhu'])
              : rnd.pick(['swu', 'mu', 'cu', 'cmu', 'kku', 'psu', 'buu', 'tu'])
          ],
          master.educationCertification![edu.cert],
          master.educationalBranch![
            u.academic
              ? rnd.pick(['adult', 'child', 'midwifery', 'mental', 'community', 'management', 'nursing'])
              : rnd.pick(['accounting', 'computer', 'public_health'])
          ],
          start,
          edu.level === 'bachelor'
            ? 'หลักสูตรพยาบาลศาสตรบัณฑิต'
            : edu.level === 'master'
              ? 'หลักสูตรพยาบาลศาสตรมหาบัณฑิต'
              : 'หลักสูตรปรัชญาดุษฎีบัณฑิต (พยาบาลศาสตร์)',
          master.educationYear![String(finish.getFullYear() + 543 - 1)] ?? null,
          finish,
          rnd.chance(0.5),
          master.country![abroad ? rnd.pick(['AU', 'US']) : 'TH'],
          (rnd.int(300, 400) / 100).toFixed(2),
        ],
      );
    }

    if (statusCode === 'study' || (u.academic && rnd.chance(0.2))) {
      const start = rnd.date(2021, 2024);
      const { rows } = await db.query(
        `INSERT INTO personnel_education_additionals (user_id, education_year_id, contract_number, education_level_id, course,
           date_leave_education_start, date_leave_education_end, implementation, leave_type_id, education_certification_id, education_institution_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING id`,
        [
          u.id,
          master.educationYear![String(start.getFullYear() + 543)] ?? null,
          `ศต.${start.getFullYear() + 543}/${rnd.int(1, 30)}`,
          master.educationLevel!.doctoral,
          'หลักสูตรปรัชญาดุษฎีบัณฑิต สาขาวิชาพยาบาลศาสตร์',
          start,
          addYears(start, 3),
          'ศึกษาต่อเต็มเวลา',
          master.leaveType![rnd.pick(['study_domestic', 'study_abroad'])],
          master.educationCertification!.phd,
          master.educationalInstitution![rnd.pick(['mu', 'cu', 'unimelb'])],
        ],
      );
      const additionalId = rows[0].id as number;
      for (let term = 1; term <= rnd.int(1, 3); term += 1) {
        await db.query(
          `INSERT INTO personnel_education_additional_progress (user_id, education_additional_id, education_year_level, date_reported, report_topic_id, detail)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [
            u.id,
            additionalId,
            term,
            addDays(start, term * 180),
            master.reportTopic![rnd.pick(['semester', 'qualifying', 'thesis'])],
            `รายงานความก้าวหน้าภาคเรียนที่ ${term}: ผลการเรียนอยู่ในเกณฑ์ดี`,
          ],
        );
      }
    }

    let contractStart = u.startedAt;
    for (let n = 0; n < rnd.int(1, 3); n += 1) {
      const years = n === 0 ? 1 : rnd.pick([3, 5]);
      const end = addYears(contractStart, years);
      await db.query(
        `INSERT INTO personnel_contracts (user_id, contract_no, date_contract, date_hired, date_contract_expired, date_contract_cancel, detail, contract_type_id, cancel_contract)
         VALUES ($1, $2, $3, $3, $4, NULL, $5, $6, FALSE)`,
        [
          u.id,
          `พม.${contractStart.getFullYear() + 543}/${rnd.int(100, 999)}`,
          contractStart,
          end,
          n === 0 ? 'สัญญาจ้างทดลองงาน 1 ปี' : `ต่อสัญญาจ้าง ${years} ปี`,
          master.contractType![
            u.academic ? 'university' : rnd.pick(['university', 'government', 'temporary'])
          ],
        ],
      );
      contractStart = end;
    }

    for (let n = 0; n < rnd.int(2, 6); n += 1) {
      const start = rnd.date(2023, 2025);
      const rangeType = rnd.pick([1, 1, 1, 2, 3]);
      const end = rangeType === 1 ? addDays(start, rnd.int(0, 3)) : start;
      if (rangeType === 2) {
        start.setHours(8, 30, 0, 0);
        end.setHours(12, 0, 0, 0);
      } else if (rangeType === 3) {
        start.setHours(13, 0, 0, 0);
        end.setHours(16, 30, 0, 0);
      } else {
        start.setHours(0, 0, 0, 0);
        end.setHours(0, 0, 0, 0);
      }
      await db.query(
        `INSERT INTO personnel_leaves (user_id, leave_type_id, leave_range_type, remark, date_leave_start, date_leave_end)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          u.id,
          master.leaveType![rnd.pick(['sick', 'sick', 'personal', 'vacation', 'vacation'])],
          rangeType,
          rnd.pick(['', '', 'ไปพบแพทย์', 'ธุระครอบครัว', 'พักผ่อนประจำปี']),
          start,
          end,
        ],
      );
    }

    for (let n = 0; n < rnd.int(2, 7); n += 1) {
      const course = rnd.pick(TRAINING_COURSES);
      const start = rnd.date(2020, 2025);
      const days = rnd.int(1, 5);
      const paid = rnd.chance(0.5);
      await db.query(
        `INSERT INTO personnel_trainings (user_id, education_year_id, date_training_start, date_training_end, duration, course, training_payment_type_id,
           budget_year_id, subject, training_type_id, institution, location, lecturer, match_guideline, objective, detail, summary, apply, evaluation, suggestion, training_payment)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14::jsonb, $15, $16, $17, $18, $19, $20, $21)`,
        [
          u.id,
          master.educationYear![String(start.getFullYear() + 543 - (start.getMonth() + 1 >= 8 ? 0 : 1))] ??
            null,
          start,
          addDays(start, days - 1),
          `${days} วัน`,
          course.course,
          paid ? 1 : 2,
          master.budgetYear![String(start.getFullYear() + 543 + (start.getMonth() + 1 >= 10 ? 1 : 0))] ??
            null,
          course.subject,
          master.trainingType![rnd.pick(['workshop', 'seminar', 'conference', 'study_visit', 'online'])],
          course.institution,
          rnd.pick(['กรุงเทพมหานคร', 'นครนายก', 'ออนไลน์', 'เชียงใหม่', 'ชลบุรี']),
          rnd.pick([
            'ศ.ดร.วิภาวี ยอดเพ็ชร',
            'รศ.ดร.ปรีชา สุวรรณทัต',
            'ดร.นฤมล จันทร์ศรี',
            'Prof. Sarah Johnson',
          ]),
          JSON.stringify({
            vision: rnd.chance(0.5),
            nurse: rnd.chance(0.6),
            teaching: u.academic && rnd.chance(0.7),
            research: u.academic && rnd.chance(0.5),
            academic: rnd.chance(0.4),
            profession: rnd.chance(0.5),
            management: !u.academic && rnd.chance(0.5),
            other: false,
            otherRemark: '',
          }),
          'เพื่อพัฒนาสมรรถนะและนำความรู้มาประยุกต์ใช้ในการปฏิบัติงาน',
          'เข้าร่วมอบรมครบตามหลักสูตรและได้รับประกาศนียบัตร',
          'ได้รับความรู้ที่ทันสมัยและสามารถนำไปใช้ในการเรียนการสอนและการปฏิบัติงานได้',
          'นำไปปรับปรุงรายวิชาและแนวปฏิบัติในหน่วยงาน',
          'ผลการประเมินอยู่ในระดับดีมาก',
          'ควรจัดอบรมอย่างต่อเนื่องทุกปี',
          paid ? rnd.int(2, 12) * 500 : 0,
        ],
      );
    }
  }
}

async function addMembers(
  db: Queryable,
  workType: string,
  workId: number,
  users: SeededUser[],
  master: Master,
  owner: SeededUser | null,
  role = 'member',
  count = rnd.int(0, 3),
): Promise<void> {
  const pool = users.filter((u) => u.academic && u.id !== owner?.id);
  const picked = rnd.sample(pool, count);
  for (const [i, member] of picked.entries()) {
    await db.query(
      `INSERT INTO work_members (work_type, work_id, member_role, user_id, position_id, personnel_type_id, name, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, NULL, $7)`,
      [workType, workId, role, member.id, master.position!.lecturer, master.personnelInExternal!.internal, i],
    );
  }
  if (rnd.chance(0.25)) {
    await db.query(
      `INSERT INTO work_members (work_type, work_id, member_role, user_id, position_id, personnel_type_id, name, sort_order)
       VALUES ($1, $2, $3, NULL, $4, $5, $6, $7)`,
      [
        workType,
        workId,
        role,
        master.position!.lecturer,
        master.personnelInExternal!.external,
        rnd.pick(EXTERNAL_PEOPLE),
        picked.length,
      ],
    );
  }
}

async function seedWorks(db: Queryable, users: SeededUser[], master: Master): Promise<void> {
  const lecturers = users.filter((u) => u.academic);
  const prefixOf = (u: SeededUser) =>
    db
      .query('SELECT prefix_id FROM personnel_info WHERE user_id = $1', [u.id])
      .then((r) => r.rows[0]?.prefix_id as number | null);
  const fundingCodes = Object.keys(master.funding!);

  for (let i = 0; i < 45; i += 1) {
    const external = rnd.chance(0.1);
    const owner = external ? null : rnd.pick(lecturers);
    const published = rnd.date(2019, 2025);
    const contractStart = addDays(published, -rnd.int(300, 700));
    const title =
      RESEARCH_TITLES[i % RESEARCH_TITLES.length]! +
      (i >= RESEARCH_TITLES.length ? ` (ระยะที่ ${Math.floor(i / RESEARCH_TITLES.length) + 1})` : '');
    const { rows } = await db.query(
      `INSERT INTO researches (name, date_publish, leader_user_id, leader_prefix_id, leader_personnel_type_id, leader_name, contract_number,
         date_contract_start, date_contract_end, funding_id, budget_sponser, budget_amount, human_ethics_certificate, publisher, impact_factor_id, weight, cost)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17) RETURNING id`,
      [
        title,
        published,
        owner?.id ?? null,
        owner ? await prefixOf(owner) : master.prefix!.dr,
        master.personnelInExternal![owner ? 'internal' : 'external'],
        owner ? null : rnd.pick(EXTERNAL_PEOPLE),
        `RS-${published.getFullYear() + 543}-${String(i + 1).padStart(3, '0')}`,
        contractStart,
        addDays(contractStart, rnd.int(300, 720)),
        master.funding![rnd.pick(fundingCodes)],
        rnd.pick(['คณะพยาบาลศาสตร์', 'มหาวิทยาลัยศรีนครินทรวิโรฒ', 'สำนักงานการวิจัยแห่งชาติ', 'สสส.']),
        rnd.int(5, 200) * 10000,
        rnd.chance(0.7) ? `SWUEC/E-${rnd.int(100, 999)}/${published.getFullYear() + 543}` : '',
        rnd.pick(PUBLISHERS),
        master.impactFactor![
          rnd.pick(['tci1', 'tci1', 'tci2', 'scopus_q1', 'scopus_q2', 'scopus_q3', 'isi'])
        ],
        rnd.pick([0.25, 0.5, 0.8, 1]),
        rnd.int(2, 60) * 10000,
      ],
    );
    await addMembers(db, 'research', rows[0].id as number, users, master, owner);
  }

  for (let i = 0; i < 32; i += 1) {
    const owner = rnd.pick(lecturers);
    const published = rnd.date(2019, 2025);
    const title =
      ARTICLE_TITLES[i % ARTICLE_TITLES.length]! + (i >= ARTICLE_TITLES.length ? ' (ตอนที่ 2)' : '');
    const { rows } = await db.query(
      `INSERT INTO articles (article_type_id, date_publish, author_user_id, author_prefix_id, author_personnel_type_id, author_name, name, publisher, impact_factor_id)
       VALUES ($1, $2, $3, $4, $5, NULL, $6, $7, $8) RETURNING id`,
      [
        master.articleType![rnd.pick(['research', 'research', 'academic', 'review'])],
        published,
        owner.id,
        await prefixOf(owner),
        master.personnelInExternal!.internal,
        title,
        rnd.pick(PUBLISHERS),
        master.impactFactor![rnd.pick(['tci1', 'tci2', 'tci2', 'scopus_q2', 'scopus_q3', 'national_other'])],
      ],
    );
    await addMembers(db, 'article', rows[0].id as number, users, master, owner, 'member', rnd.int(0, 2));
  }

  for (let i = 0; i < TEXTBOOK_TITLES.length; i += 1) {
    const owner =
      rnd.pick(lecturers.filter((u) => u.academicPositionCode !== 'lecturer')) ?? rnd.pick(lecturers);
    const published = rnd.date(2019, 2025);
    const { rows } = await db.query(
      `INSERT INTO textbooks (date_publish, author_user_id, author_prefix_id, author_personnel_type_id, author_name, name, publisher, impact_factor_id, funding)
       VALUES ($1, $2, $3, $4, NULL, $5, $6, $7, $8) RETURNING id`,
      [
        published,
        owner.id,
        await prefixOf(owner),
        master.personnelInExternal!.internal,
        TEXTBOOK_TITLES[i],
        rnd.pick(TEXTBOOK_PUBLISHERS),
        master.textbookImpactFactor![
          rnd.pick(['national', 'national', 'international', 'academic_book', 'teaching_material'])
        ],
        rnd.pick(['ทุนสนับสนุนการเขียนตำรา คณะพยาบาลศาสตร์', 'ทุนส่งเสริมการผลิตตำรา มศว', 'ทุนส่วนตัว']),
      ],
    );
    const id = rows[0].id as number;
    await addMembers(db, 'textbook', id, users, master, owner, 'member', rnd.int(1, 3));
    await addMembers(db, 'textbook', id, users, master, owner, 'expert', rnd.int(1, 2));
  }
}

async function seedAcademic(db: Queryable, users: SeededUser[], master: Master): Promise<void> {
  const lecturers = users.filter((u) => u.academic);
  const provinceNames = Object.keys(master.province!);
  for (let i = 0; i < 38; i += 1) {
    const sourceCode = rnd.pick(['income', 'income', 'national', 'registration']);
    const start = rnd.date(2020, 2025);
    const days = rnd.int(1, 5);
    const end = addDays(start, days - 1);
    const owner = rnd.pick(lecturers);
    const name = `${ACADEMIC_PROJECTS[i % ACADEMIC_PROJECTS.length]} ปี ${start.getFullYear() + 543}`;
    const provinceName = rnd.pick(provinceNames);
    const districtKey = rnd.pick(
      Object.keys(master.district!).filter((k) => k.startsWith(`${provinceName}/`)),
    );
    const subKey = rnd.pick(Object.keys(master.subdistrict!).filter((k) => k.startsWith(`${districtKey}/`)));
    const isRegistration = sourceCode === 'registration';
    const receive = isRegistration ? null : rnd.int(5, 40) * 10000;
    await db.query(
      `INSERT INTO academic_services (budget_source_id, name, date_start, date_end, owner_user_id, rounds, targets, location, sub_district_id, district_id, province_id,
         receive_budget, use_budget, objective, benefit, suggestion, satisfaction, teaching_integration, culture_integration, research_integration, reason,
         participant, revenue, receive_education_fund_count, receive_education_fund_alumni_count, training_alumni_list, training_site_count,
         operation_training_site_name, satisfaction_operation_avg, satisfaction_theory_avg, satisfaction_overall_avg, created_by)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7::jsonb, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26::jsonb, $27, $28, $29, $30, $31, $32)`,
      [
        master.budgetSource![sourceCode],
        name,
        start,
        end,
        owner.id,
        JSON.stringify(
          isRegistration
            ? []
            : [
                { no: 1, dateStart: start, dateEnd: end },
                ...(rnd.chance(0.4)
                  ? [{ no: 2, dateStart: addDays(end, 30), dateEnd: addDays(end, 30 + days) }]
                  : []),
              ],
        ),
        JSON.stringify(
          isRegistration
            ? []
            : [
                {
                  id: 1,
                  name: rnd.pick([
                    'พยาบาลวิชาชีพ',
                    'ประชาชนทั่วไป',
                    'ผู้สูงอายุในชุมชน',
                    'อาสาสมัครสาธารณสุข',
                    'นิสิตพยาบาล',
                  ]),
                  count: rnd.int(30, 120),
                },
              ],
        ),
        isRegistration
          ? null
          : rnd.pick([
              'คณะพยาบาลศาสตร์ มศว องครักษ์',
              'โรงพยาบาลส่งเสริมสุขภาพตำบล',
              'ศาลาประชาคมหมู่บ้าน',
              'โรงเรียนในเขตอำเภอองครักษ์',
            ]),
        isRegistration ? null : master.subdistrict![subKey],
        isRegistration ? null : master.district![districtKey],
        isRegistration ? null : master.province![provinceName],
        receive,
        receive ? Math.round(receive * (rnd.int(70, 100) / 100)) : null,
        'เพื่อให้บริการวิชาการแก่สังคมและพัฒนาศักยภาพกลุ่มเป้าหมายด้านสุขภาพ',
        isRegistration ? null : 'กลุ่มเป้าหมายมีความรู้และทักษะด้านสุขภาพเพิ่มขึ้น',
        isRegistration ? null : rnd.pick(['ควรขยายผลสู่ชุมชนใกล้เคียง', 'ควรเพิ่มระยะเวลาการอบรม', '']),
        isRegistration ? null : `${(rnd.int(400, 495) / 100).toFixed(2)}`,
        rnd.chance(0.7)
          ? rnd.pick([
              'รายวิชาการพยาบาลชุมชน',
              'รายวิชาการพยาบาลผู้สูงอายุ',
              'รายวิชาการพยาบาลผู้ใหญ่ 2',
              'รายวิชาการส่งเสริมสุขภาพ',
            ])
          : null,
        rnd.chance(0.4) ? 'กิจกรรมสืบสานประเพณีสงกรานต์และการดูแลสุขภาพผู้สูงอายุ' : null,
        rnd.chance(0.5) ? rnd.pick(RESEARCH_TITLES) : null,
        null,
        isRegistration ? rnd.int(30, 150) : null,
        isRegistration ? rnd.int(10, 60) * 10000 : null,
        isRegistration ? rnd.int(0, 10) : null,
        isRegistration ? rnd.int(0, 5) : null,
        JSON.stringify(
          isRegistration
            ? [
                { id: 1, name: 'โรงพยาบาลนครนายก' },
                { id: 2, name: 'โรงพยาบาลองครักษ์' },
              ].slice(0, rnd.int(0, 2))
            : [],
        ),
        isRegistration ? rnd.int(1, 4) : null,
        isRegistration
          ? rnd.pick(['โรงพยาบาลศูนย์การแพทย์สมเด็จพระเทพรัตนราชสุดาฯ', 'โรงพยาบาลนครนายก'])
          : null,
        isRegistration ? (rnd.int(400, 495) / 100).toFixed(2) : null,
        isRegistration ? (rnd.int(400, 495) / 100).toFixed(2) : null,
        isRegistration ? (rnd.int(400, 495) / 100).toFixed(2) : null,
        owner.id,
      ],
    );
  }
}

async function seedActivity(db: Queryable, users: SeededUser[], roles: Ids): Promise<void> {
  const modules = [
    ['DashboardPersonnel', 'Dashboard งานบุคคล', 'VIEW', '/dashboard/personnel/agency'],
    ['PersonnelOverview', 'รายงานบุคลากร', 'VIEW', '/personnel/list'],
    ['PersonnelOverview', 'รายงานบุคลากร', 'UPDATE', '/personnel/12'],
    ['ResearchOverview', 'งานวิจัย', 'CREATE', '/researches'],
    ['ResearchArticle', 'บทความวิจัย/วิชาการ', 'VIEW', '/article'],
    ['AdministrationOverview', 'บันทึกงานบริการวิชาการ', 'UPDATE', '/academic/5'],
    ['Master', 'กำหนดค่าพื้นฐาน', 'CREATE', '/masterManagement/agency'],
    ['ReportPersonnel', 'รายงานงานบุคคล', 'EXPORT', '/personnel/export'],
    ['Account', 'ข้อมูลของฉัน', 'LOGIN', '/auth/login'],
    ['Account', 'ข้อมูลของฉัน', 'LOGOUT', '/auth/logout'],
  ];
  const roleNames = Object.fromEntries(ROLE_DEFS.map((r) => [roles[r.key], r.name]));
  for (let i = 0; i < 80; i += 1) {
    const user = rnd.pick(users);
    const [code, moduleName, action, path] = rnd.pick(modules);
    const { rows } = await db.query('SELECT username, selected_role_id FROM users WHERE id = $1', [user.id]);
    const roleId = rows[0].selected_role_id as number;
    await db.query(
      `INSERT INTO activity_logs (created_at, user_id, username, name, role_id, role_name, module_code, module_name, action, method, path, status_code, ip_address, user_agent)
       VALUES (NOW() - ($1 || ' minutes')::interval, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 200, $12, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0')`,
      [
        String(rnd.int(10, 60 * 24 * 30)),
        user.id,
        rows[0].username,
        `${user.firstname} ${user.lastname}`,
        roleId,
        roleNames[roleId] ?? null,
        code,
        moduleName,
        action,
        action === 'VIEW' ? 'GET' : action === 'CREATE' ? 'POST' : action === 'DELETE' ? 'DELETE' : 'POST',
        `/api/v1${path}`,
        `10.${rnd.int(1, 9)}.${rnd.int(0, 255)}.${rnd.int(2, 254)}`,
      ],
    );
  }
}

async function main(): Promise<void> {
  const started = Date.now();
  await withTransaction(async (tx) => {
    console.log('[seed] clearing tables');
    await tx.query(TRUNCATE);
    console.log('[seed] permissions');
    const permissions = await seedPermissions(tx);
    console.log('[seed] master data');
    const master = await seedMasterData(tx);
    console.log('[seed] roles');
    const roles = await seedRoles(tx, permissions);
    console.log('[seed] users and personnel');
    const users = await seedUsers(tx, roles, master);
    await seedPersonnelDetails(tx, users, master);
    console.log('[seed] researches, articles and textbooks');
    await seedWorks(tx, users, master);
    console.log('[seed] academic services');
    await seedAcademic(tx, users, master);
    console.log('[seed] usage history');
    await seedActivity(tx, users, roles);
  });
  const counts = await pool.query(`
    SELECT (SELECT COUNT(*) FROM users WHERE deleted_at IS NULL) AS users,
           (SELECT COUNT(*) FROM master_data) AS master,
           (SELECT COUNT(*) FROM researches) AS researches,
           (SELECT COUNT(*) FROM articles) AS articles,
           (SELECT COUNT(*) FROM textbooks) AS textbooks,
           (SELECT COUNT(*) FROM academic_services) AS academic,
           (SELECT COUNT(*) FROM personnel_trainings) AS trainings,
           (SELECT COUNT(*) FROM personnel_leaves) AS leaves`);
  console.log('[seed] done in', `${((Date.now() - started) / 1000).toFixed(1)}s`, counts.rows[0]);
  console.log('[seed] accounts:');
  console.log(`  admin  -> ${config.adminSeed.username} / ${config.adminSeed.password}`);
  console.log(
    `  demo   -> ${config.demo.username} / ${config.demo.password} (POST /auth/demo signs in without a password)`,
  );
  console.log(`  staff  -> <firstname>.<xx>@swu.ac.th / ${PERSONNEL_PASSWORD}  e.g. supaporn.sr@swu.ac.th`);
  console.log(
    `  first-login demo -> ${email('Surasak', 'Hongthong')} and ${email('Worawut', 'Onnom')} (asked to change password)`,
  );
}

main()
  .catch((err: Error) => {
    console.error('[seed] failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
