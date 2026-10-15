export interface MasterSeed {
  nameTh: string;
  nameEn?: string;
  code?: string;
  amount?: number;
  parentCode?: string;
  extra?: Record<string, unknown>;
}

export interface ProvinceSeed {
  name: string;
  districts: { name: string; subdistricts: { name: string; zipcode: string }[] }[];
}

export const BUDGET_SOURCES: MasterSeed[] = [
  { nameTh: 'เงินรายได้', nameEn: 'Income budget', code: 'income' },
  { nameTh: 'เงินแผ่นดิน', nameEn: 'Government budget', code: 'national' },
  { nameTh: 'ค่าลงทะเบียน', nameEn: 'Registration fee', code: 'registration' },
];

export const MASTER_LISTS: Record<string, MasterSeed[]> = {
  prefix: [
    { nameTh: 'นาย', nameEn: 'Mr.', code: 'mr' },
    { nameTh: 'นาง', nameEn: 'Mrs.', code: 'mrs' },
    { nameTh: 'นางสาว', nameEn: 'Miss', code: 'miss' },
    { nameTh: 'ดร.', nameEn: 'Dr.', code: 'dr' },
    { nameTh: 'ผศ.', nameEn: 'Asst. Prof.', code: 'asst' },
    { nameTh: 'ผศ.ดร.', nameEn: 'Asst. Prof. Dr.', code: 'asst_dr' },
    { nameTh: 'รศ.', nameEn: 'Assoc. Prof.', code: 'assoc' },
    { nameTh: 'รศ.ดร.', nameEn: 'Assoc. Prof. Dr.', code: 'assoc_dr' },
    { nameTh: 'ศ.', nameEn: 'Prof.', code: 'prof' },
    { nameTh: 'ศ.ดร.', nameEn: 'Prof. Dr.', code: 'prof_dr' },
  ],
  internalPrefix: [
    { nameTh: 'อาจารย์', nameEn: 'Lecturer', code: 'lecturer' },
    { nameTh: 'ผู้ช่วยศาสตราจารย์', nameEn: 'Assistant Professor', code: 'asst' },
    { nameTh: 'รองศาสตราจารย์', nameEn: 'Associate Professor', code: 'assoc' },
    { nameTh: 'ศาสตราจารย์', nameEn: 'Professor', code: 'prof' },
    { nameTh: 'นาย', nameEn: 'Mr.', code: 'mr' },
    { nameTh: 'นาง', nameEn: 'Mrs.', code: 'mrs' },
    { nameTh: 'นางสาว', nameEn: 'Miss', code: 'miss' },
  ],
  personnelType: [
    { nameTh: 'สายวิชาการ', nameEn: 'Academic staff', code: 'academic' },
    { nameTh: 'สายสนับสนุนวิชาการ', nameEn: 'Support staff', code: 'support' },
  ],
  personnelStatus: [
    { nameTh: 'ปฏิบัติงาน', nameEn: 'Active', code: 'active' },
    { nameTh: 'ลาศึกษาต่อ', nameEn: 'On study leave', code: 'study' },
    { nameTh: 'ลาออก', nameEn: 'Resigned', code: 'resigned' },
    { nameTh: 'เกษียณอายุ', nameEn: 'Retired', code: 'retired' },
    { nameTh: 'โอนย้าย', nameEn: 'Transferred', code: 'transferred' },
  ],
  workBranch: [
    { nameTh: 'งานบริหารและธุรการ', code: 'admin' },
    { nameTh: 'งานการเงินและพัสดุ', code: 'finance' },
    { nameTh: 'งานบริการการศึกษา', code: 'education' },
    { nameTh: 'งานวิจัยและบริการวิชาการ', code: 'research' },
    { nameTh: 'งานเทคโนโลยีสารสนเทศ', code: 'it' },
    { nameTh: 'งานนโยบายและแผน', code: 'planning' },
    { nameTh: 'งานการเรียนการสอน', code: 'teaching' },
  ],
  agency: [
    { nameTh: 'สาขาวิชาการพยาบาลผู้ใหญ่และผู้สูงอายุ', code: 'adult', amount: 16 },
    { nameTh: 'สาขาวิชาการพยาบาลเด็ก', code: 'child', amount: 10 },
    { nameTh: 'สาขาวิชาการพยาบาลมารดา ทารก และการผดุงครรภ์', code: 'maternal', amount: 10 },
    { nameTh: 'สาขาวิชาการพยาบาลจิตเวชและสุขภาพจิต', code: 'mental', amount: 8 },
    { nameTh: 'สาขาวิชาการพยาบาลชุมชน', code: 'community', amount: 10 },
    { nameTh: 'สำนักงานคณบดี', code: 'office', amount: 18 },
  ],
  position: [
    { nameTh: 'อาจารย์', code: 'lecturer' },
    { nameTh: 'นักวิชาการศึกษา', code: 'edu_officer' },
    { nameTh: 'นักวิชาการเงินและบัญชี', code: 'finance_officer' },
    { nameTh: 'เจ้าหน้าที่บริหารงานทั่วไป', code: 'general_officer' },
    { nameTh: 'นักวิชาการคอมพิวเตอร์', code: 'it_officer' },
    { nameTh: 'นักวิเคราะห์นโยบายและแผน', code: 'planner' },
    { nameTh: 'นักวิทยาศาสตร์', code: 'scientist' },
    { nameTh: 'พนักงานบริการ', code: 'service' },
  ],
  academicPosition: [
    { nameTh: 'อาจารย์', nameEn: 'Lecturer', code: 'lecturer' },
    { nameTh: 'ผู้ช่วยศาสตราจารย์', nameEn: 'Assistant Professor', code: 'asst' },
    { nameTh: 'รองศาสตราจารย์', nameEn: 'Associate Professor', code: 'assoc' },
    { nameTh: 'ศาสตราจารย์', nameEn: 'Professor', code: 'prof' },
  ],
  contractType: [
    { nameTh: 'สัญญาจ้างพนักงานมหาวิทยาลัย', code: 'university' },
    { nameTh: 'สัญญาจ้างพนักงานราชการ', code: 'government' },
    { nameTh: 'สัญญาจ้างลูกจ้างชั่วคราว', code: 'temporary' },
    { nameTh: 'สัญญาจ้างผู้มีความรู้ความสามารถพิเศษ', code: 'expert' },
  ],
  leaveType: [
    { nameTh: 'ลาป่วย', code: 'sick', parentCode: 'annualLeave' },
    { nameTh: 'ลากิจส่วนตัว', code: 'personal', parentCode: 'annualLeave' },
    { nameTh: 'ลาพักผ่อน', code: 'vacation', parentCode: 'annualLeave' },
    { nameTh: 'ลาคลอดบุตร', code: 'maternity', parentCode: 'annualLeave' },
    { nameTh: 'ลาอุปสมบท', code: 'ordination', parentCode: 'annualLeave' },
    { nameTh: 'ลาศึกษาต่อภายในประเทศ', code: 'study_domestic', parentCode: 'educationalLeave' },
    { nameTh: 'ลาศึกษาต่อต่างประเทศ', code: 'study_abroad', parentCode: 'educationalLeave' },
    { nameTh: 'ลาฝึกอบรม/ดูงาน', code: 'study_training', parentCode: 'educationalLeave' },
  ],
  trainingType: [
    { nameTh: 'อบรมเชิงปฏิบัติการ', code: 'workshop' },
    { nameTh: 'สัมมนาวิชาการ', code: 'seminar' },
    { nameTh: 'ประชุมวิชาการ', code: 'conference' },
    { nameTh: 'ศึกษาดูงาน', code: 'study_visit' },
    { nameTh: 'อบรมออนไลน์', code: 'online' },
  ],
  educationLevel: [
    { nameTh: 'ปริญญาตรี', nameEn: "Bachelor's degree", code: 'bachelor' },
    { nameTh: 'ประกาศนียบัตรบัณฑิต', nameEn: 'Graduate diploma', code: 'diploma' },
    { nameTh: 'ปริญญาโท', nameEn: "Master's degree", code: 'master' },
    { nameTh: 'ปริญญาเอก', nameEn: 'Doctoral degree', code: 'doctoral' },
    { nameTh: 'หลังปริญญาเอก', nameEn: 'Post-doctoral', code: 'postdoc' },
  ],
  educationCertification: [
    { nameTh: 'พยาบาลศาสตรบัณฑิต (พย.บ.)', code: 'bns' },
    { nameTh: 'พยาบาลศาสตรมหาบัณฑิต (พย.ม.)', code: 'mns' },
    { nameTh: 'ปรัชญาดุษฎีบัณฑิต (ปร.ด.)', code: 'phd' },
    { nameTh: 'สาธารณสุขศาสตรมหาบัณฑิต (ส.ม.)', code: 'mph' },
    { nameTh: 'วิทยาศาสตรมหาบัณฑิต (วท.ม.)', code: 'msc' },
    { nameTh: 'ศึกษาศาสตรมหาบัณฑิต (ศษ.ม.)', code: 'med' },
    { nameTh: 'บริหารธุรกิจบัณฑิต (บธ.บ.)', code: 'bba' },
    { nameTh: 'วิทยาศาสตรบัณฑิต (วท.บ.)', code: 'bsc' },
  ],
  educationalBranchGroup: [
    { nameTh: 'วิทยาศาสตร์สุขภาพ', code: 'health' },
    { nameTh: 'สังคมศาสตร์', code: 'social' },
    { nameTh: 'มนุษยศาสตร์', code: 'humanities' },
  ],
  educationalBranch: [
    { nameTh: 'การพยาบาลผู้ใหญ่และผู้สูงอายุ', code: 'adult' },
    { nameTh: 'การพยาบาลเด็ก', code: 'child' },
    { nameTh: 'การผดุงครรภ์', code: 'midwifery' },
    { nameTh: 'การพยาบาลจิตเวชและสุขภาพจิต', code: 'mental' },
    { nameTh: 'การพยาบาลชุมชน', code: 'community' },
    { nameTh: 'การบริหารการพยาบาล', code: 'management' },
    { nameTh: 'สาธารณสุขศาสตร์', code: 'public_health' },
    { nameTh: 'พยาบาลศาสตร์', code: 'nursing' },
    { nameTh: 'วิทยาการคอมพิวเตอร์', code: 'computer' },
    { nameTh: 'การบัญชี', code: 'accounting' },
  ],
  educationalInstitution: [
    { nameTh: 'มหาวิทยาลัยศรีนครินทรวิโรฒ', nameEn: 'Srinakharinwirot University', code: 'swu' },
    { nameTh: 'มหาวิทยาลัยมหิดล', nameEn: 'Mahidol University', code: 'mu' },
    { nameTh: 'จุฬาลงกรณ์มหาวิทยาลัย', nameEn: 'Chulalongkorn University', code: 'cu' },
    { nameTh: 'มหาวิทยาลัยเชียงใหม่', nameEn: 'Chiang Mai University', code: 'cmu' },
    { nameTh: 'มหาวิทยาลัยขอนแก่น', nameEn: 'Khon Kaen University', code: 'kku' },
    { nameTh: 'มหาวิทยาลัยสงขลานครินทร์', nameEn: 'Prince of Songkla University', code: 'psu' },
    { nameTh: 'มหาวิทยาลัยบูรพา', nameEn: 'Burapha University', code: 'buu' },
    { nameTh: 'มหาวิทยาลัยธรรมศาสตร์', nameEn: 'Thammasat University', code: 'tu' },
    { nameTh: 'University of Melbourne', nameEn: 'University of Melbourne', code: 'unimelb' },
    { nameTh: 'Johns Hopkins University', nameEn: 'Johns Hopkins University', code: 'jhu' },
  ],
  reportTopic: [
    { nameTh: 'รายงานความก้าวหน้าประจำภาคเรียน', code: 'semester' },
    { nameTh: 'รายงานผลการสอบวัดคุณสมบัติ', code: 'qualifying' },
    { nameTh: 'รายงานความก้าวหน้าวิทยานิพนธ์', code: 'thesis' },
    { nameTh: 'รายงานการสำเร็จการศึกษา', code: 'graduation' },
  ],
  impactFactor: [
    { nameTh: 'TCI กลุ่ม 1', code: 'tci1' },
    { nameTh: 'TCI กลุ่ม 2', code: 'tci2' },
    { nameTh: 'Scopus Q1', code: 'scopus_q1' },
    { nameTh: 'Scopus Q2', code: 'scopus_q2' },
    { nameTh: 'Scopus Q3', code: 'scopus_q3' },
    { nameTh: 'ISI / Web of Science', code: 'isi' },
    { nameTh: 'วารสารระดับชาติอื่น ๆ', code: 'national_other' },
  ],
  textbookImpactFactor: [
    { nameTh: 'ตำราระดับชาติ', code: 'national' },
    { nameTh: 'ตำราระดับนานาชาติ', code: 'international' },
    { nameTh: 'หนังสือวิชาการ', code: 'academic_book' },
    { nameTh: 'เอกสารประกอบการสอน', code: 'teaching_material' },
  ],
  inventionType: [
    { nameTh: 'สิทธิบัตร', code: 'patent' },
    { nameTh: 'อนุสิทธิบัตร', code: 'petty_patent' },
    { nameTh: 'ลิขสิทธิ์', code: 'copyright' },
    { nameTh: 'นวัตกรรมทางการพยาบาล', code: 'nursing_innovation' },
  ],
  bloodType: [
    { nameTh: 'A', code: 'A' },
    { nameTh: 'B', code: 'B' },
    { nameTh: 'AB', code: 'AB' },
    { nameTh: 'O', code: 'O' },
  ],
  bloodTypeRh: [
    { nameTh: 'Rh+', code: 'positive' },
    { nameTh: 'Rh-', code: 'negative' },
  ],
  ethnicity: [
    { nameTh: 'ไทย', code: 'thai' },
    { nameTh: 'จีน', code: 'chinese' },
    { nameTh: 'อื่น ๆ', code: 'other' },
  ],
  nationality: [
    { nameTh: 'ไทย', nameEn: 'Thai', code: 'thai' },
    { nameTh: 'อื่น ๆ', nameEn: 'Other', code: 'other' },
  ],
  religion: [
    { nameTh: 'พุทธ', code: 'buddhism' },
    { nameTh: 'คริสต์', code: 'christianity' },
    { nameTh: 'อิสลาม', code: 'islam' },
    { nameTh: 'อื่น ๆ', code: 'other' },
  ],
  maritalStatus: [
    { nameTh: 'โสด', code: 'single' },
    { nameTh: 'สมรส', code: 'married' },
    { nameTh: 'หย่าร้าง', code: 'divorced' },
    { nameTh: 'หม้าย', code: 'widowed' },
  ],
  militaryServiceStatus: [
    { nameTh: 'ไม่เกี่ยวข้อง', code: 'na' },
    { nameTh: 'ได้รับการยกเว้น', code: 'exempt' },
    { nameTh: 'ผ่านการเกณฑ์ทหารแล้ว', code: 'completed' },
    { nameTh: 'ยังไม่ได้เกณฑ์ทหาร', code: 'pending' },
  ],
  currency: Array.from({ length: 24 }, (_, i) => ({
    nameTh: `(1) 7-${String(1001 + i).padStart(4, '0')}`,
    code: `rate-${1001 + i}`,
  })),
  budgetType: [
    { nameTh: 'เงินงบประมาณแผ่นดิน', code: 'government' },
    { nameTh: 'เงินรายได้มหาวิทยาลัย', code: 'university' },
    { nameTh: 'เงินรายได้คณะ', code: 'faculty' },
  ],
  division: [
    { nameTh: 'คณะพยาบาลศาสตร์', code: 'faculty' },
    { nameTh: 'สำนักงานคณบดี คณะพยาบาลศาสตร์', code: 'dean_office' },
    { nameTh: 'ศูนย์วิจัยและบริการวิชาการ', code: 'research_center' },
  ],
  addressType: [
    { nameTh: 'ที่อยู่ตามทะเบียนบ้าน', code: 'registered' },
    { nameTh: 'ที่อยู่ปัจจุบัน', code: 'current' },
    { nameTh: 'ที่อยู่ที่ทำงาน', code: 'work' },
  ],
  country: [
    { nameTh: 'ไทย', nameEn: 'Thailand', code: 'TH' },
    { nameTh: 'สหรัฐอเมริกา', nameEn: 'United States', code: 'US' },
    { nameTh: 'สหราชอาณาจักร', nameEn: 'United Kingdom', code: 'GB' },
    { nameTh: 'ออสเตรเลีย', nameEn: 'Australia', code: 'AU' },
    { nameTh: 'ญี่ปุ่น', nameEn: 'Japan', code: 'JP' },
    { nameTh: 'สิงคโปร์', nameEn: 'Singapore', code: 'SG' },
  ],
  articleType: [
    { nameTh: 'บทความวิจัย', nameEn: 'Research article', code: 'research' },
    { nameTh: 'บทความวิชาการ', nameEn: 'Academic article', code: 'academic' },
    { nameTh: 'บทความปริทัศน์', nameEn: 'Review article', code: 'review' },
  ],
  funding: [
    { nameTh: 'ทุนวิจัยเงินรายได้คณะพยาบาลศาสตร์', code: 'faculty_income', extra: { scope: 'internal' } },
    { nameTh: 'ทุนวิจัยเงินรายได้มหาวิทยาลัย', code: 'university_income', extra: { scope: 'internal' } },
    { nameTh: 'ทุนพัฒนานักวิจัยรุ่นใหม่ มศว', code: 'new_researcher', extra: { scope: 'internal' } },
    { nameTh: 'สำนักงานการวิจัยแห่งชาติ (วช.)', code: 'nrct', extra: { scope: 'external' } },
    {
      nameTh: 'สำนักงานกองทุนสนับสนุนการสร้างเสริมสุขภาพ (สสส.)',
      code: 'thaihealth',
      extra: { scope: 'external' },
    },
    { nameTh: 'สถาบันวิจัยระบบสาธารณสุข (สวรส.)', code: 'hsri', extra: { scope: 'external' } },
    {
      nameTh: 'กองทุนส่งเสริมวิทยาศาสตร์ วิจัยและนวัตกรรม (ววน.)',
      code: 'tsri',
      extra: { scope: 'external' },
    },
  ],
  personnelInExternal: [
    { nameTh: 'บุคลากรภายใน', nameEn: 'Internal personnel', code: 'internal' },
    { nameTh: 'บุคลากรภายนอก', nameEn: 'External personnel', code: 'external' },
  ],
  educationYear: Array.from({ length: 18 }, (_, i) => ({ nameTh: String(2555 + i), code: String(2555 + i) })),
  budgetYear: Array.from({ length: 18 }, (_, i) => ({ nameTh: String(2555 + i), code: String(2555 + i) })),
};

export const PROVINCES: ProvinceSeed[] = [
  {
    name: 'กรุงเทพมหานคร',
    districts: [
      {
        name: 'เขตวัฒนา',
        subdistricts: [
          { name: 'คลองเตยเหนือ', zipcode: '10110' },
          { name: 'คลองตันเหนือ', zipcode: '10110' },
          { name: 'พระโขนงเหนือ', zipcode: '10110' },
        ],
      },
      {
        name: 'เขตพระนคร',
        subdistricts: [
          { name: 'พระบรมมหาราชวัง', zipcode: '10200' },
          { name: 'วังบูรพาภิรมย์', zipcode: '10200' },
        ],
      },
      {
        name: 'เขตบางกะปิ',
        subdistricts: [
          { name: 'คลองจั่น', zipcode: '10240' },
          { name: 'หัวหมาก', zipcode: '10240' },
        ],
      },
      {
        name: 'เขตจตุจักร',
        subdistricts: [
          { name: 'จตุจักร', zipcode: '10900' },
          { name: 'ลาดยาว', zipcode: '10900' },
          { name: 'จันทรเกษม', zipcode: '10900' },
        ],
      },
      {
        name: 'เขตบางเขน',
        subdistricts: [
          { name: 'อนุสาวรีย์', zipcode: '10220' },
          { name: 'ท่าแร้ง', zipcode: '10220' },
        ],
      },
    ],
  },
  {
    name: 'นครนายก',
    districts: [
      {
        name: 'เมืองนครนายก',
        subdistricts: [
          { name: 'นครนายก', zipcode: '26000' },
          { name: 'ท่าช้าง', zipcode: '26000' },
          { name: 'บ้านใหญ่', zipcode: '26000' },
        ],
      },
      {
        name: 'องครักษ์',
        subdistricts: [
          { name: 'องครักษ์', zipcode: '26120' },
          { name: 'ทรายมูล', zipcode: '26120' },
          { name: 'บางปลากด', zipcode: '26120' },
        ],
      },
      {
        name: 'บ้านนา',
        subdistricts: [
          { name: 'บ้านนา', zipcode: '26110' },
          { name: 'พิกุลออก', zipcode: '26110' },
        ],
      },
      {
        name: 'ปากพลี',
        subdistricts: [
          { name: 'ปากพลี', zipcode: '26130' },
          { name: 'เกาะหวาย', zipcode: '26130' },
        ],
      },
    ],
  },
  {
    name: 'นนทบุรี',
    districts: [
      {
        name: 'เมืองนนทบุรี',
        subdistricts: [
          { name: 'สวนใหญ่', zipcode: '11000' },
          { name: 'บางกระสอ', zipcode: '11000' },
        ],
      },
      {
        name: 'ปากเกร็ด',
        subdistricts: [
          { name: 'ปากเกร็ด', zipcode: '11120' },
          { name: 'บางพูด', zipcode: '11120' },
        ],
      },
      {
        name: 'บางใหญ่',
        subdistricts: [
          { name: 'บางใหญ่', zipcode: '11140' },
          { name: 'เสาธงหิน', zipcode: '11140' },
        ],
      },
    ],
  },
  {
    name: 'ปทุมธานี',
    districts: [
      {
        name: 'เมืองปทุมธานี',
        subdistricts: [
          { name: 'บางปรอก', zipcode: '12000' },
          { name: 'บ้านกลาง', zipcode: '12000' },
        ],
      },
      {
        name: 'คลองหลวง',
        subdistricts: [
          { name: 'คลองหนึ่ง', zipcode: '12120' },
          { name: 'คลองสอง', zipcode: '12120' },
        ],
      },
      {
        name: 'ธัญบุรี',
        subdistricts: [
          { name: 'ประชาธิปัตย์', zipcode: '12130' },
          { name: 'รังสิต', zipcode: '12110' },
        ],
      },
    ],
  },
  {
    name: 'สมุทรปราการ',
    districts: [
      {
        name: 'เมืองสมุทรปราการ',
        subdistricts: [
          { name: 'ปากน้ำ', zipcode: '10270' },
          { name: 'สำโรงเหนือ', zipcode: '10270' },
        ],
      },
      {
        name: 'บางพลี',
        subdistricts: [
          { name: 'บางพลีใหญ่', zipcode: '10540' },
          { name: 'บางแก้ว', zipcode: '10540' },
        ],
      },
    ],
  },
  {
    name: 'พระนครศรีอยุธยา',
    districts: [
      {
        name: 'พระนครศรีอยุธยา',
        subdistricts: [
          { name: 'ประตูชัย', zipcode: '13000' },
          { name: 'หอรัตนไชย', zipcode: '13000' },
        ],
      },
      {
        name: 'บางปะอิน',
        subdistricts: [
          { name: 'บางปะอิน', zipcode: '13160' },
          { name: 'บ้านเลน', zipcode: '13160' },
        ],
      },
    ],
  },
  {
    name: 'ชลบุรี',
    districts: [
      {
        name: 'เมืองชลบุรี',
        subdistricts: [
          { name: 'บางปลาสร้อย', zipcode: '20000' },
          { name: 'บ้านสวน', zipcode: '20000' },
        ],
      },
      {
        name: 'ศรีราชา',
        subdistricts: [
          { name: 'ศรีราชา', zipcode: '20110' },
          { name: 'สุรศักดิ์', zipcode: '20110' },
        ],
      },
      {
        name: 'บางละมุง',
        subdistricts: [
          { name: 'นาเกลือ', zipcode: '20150' },
          { name: 'หนองปรือ', zipcode: '20150' },
        ],
      },
    ],
  },
  {
    name: 'นครราชสีมา',
    districts: [
      {
        name: 'เมืองนครราชสีมา',
        subdistricts: [
          { name: 'ในเมือง', zipcode: '30000' },
          { name: 'โพธิ์กลาง', zipcode: '30000' },
        ],
      },
      {
        name: 'ปากช่อง',
        subdistricts: [
          { name: 'ปากช่อง', zipcode: '30130' },
          { name: 'หนองสาหร่าย', zipcode: '30130' },
        ],
      },
    ],
  },
  {
    name: 'ขอนแก่น',
    districts: [
      {
        name: 'เมืองขอนแก่น',
        subdistricts: [
          { name: 'ในเมือง', zipcode: '40000' },
          { name: 'ศิลา', zipcode: '40000' },
        ],
      },
      {
        name: 'น้ำพอง',
        subdistricts: [
          { name: 'น้ำพอง', zipcode: '40140' },
          { name: 'วังชัย', zipcode: '40140' },
        ],
      },
    ],
  },
  {
    name: 'เชียงใหม่',
    districts: [
      {
        name: 'เมืองเชียงใหม่',
        subdistricts: [
          { name: 'ศรีภูมิ', zipcode: '50200' },
          { name: 'สุเทพ', zipcode: '50200' },
          { name: 'ช้างคลาน', zipcode: '50100' },
        ],
      },
      {
        name: 'สันทราย',
        subdistricts: [
          { name: 'สันทรายหลวง', zipcode: '50210' },
          { name: 'หนองหาร', zipcode: '50290' },
        ],
      },
      {
        name: 'หางดง',
        subdistricts: [
          { name: 'หางดง', zipcode: '50230' },
          { name: 'หนองควาย', zipcode: '50230' },
        ],
      },
    ],
  },
  {
    name: 'เชียงราย',
    districts: [
      {
        name: 'เมืองเชียงราย',
        subdistricts: [
          { name: 'เวียง', zipcode: '57000' },
          { name: 'รอบเวียง', zipcode: '57000' },
        ],
      },
    ],
  },
  {
    name: 'สงขลา',
    districts: [
      {
        name: 'หาดใหญ่',
        subdistricts: [
          { name: 'หาดใหญ่', zipcode: '90110' },
          { name: 'คอหงส์', zipcode: '90110' },
        ],
      },
      {
        name: 'เมืองสงขลา',
        subdistricts: [
          { name: 'บ่อยาง', zipcode: '90000' },
          { name: 'เขารูปช้าง', zipcode: '90000' },
        ],
      },
    ],
  },
  {
    name: 'ภูเก็ต',
    districts: [
      {
        name: 'เมืองภูเก็ต',
        subdistricts: [
          { name: 'ตลาดใหญ่', zipcode: '83000' },
          { name: 'รัษฎา', zipcode: '83000' },
        ],
      },
      {
        name: 'กะทู้',
        subdistricts: [
          { name: 'กะทู้', zipcode: '83120' },
          { name: 'ป่าตอง', zipcode: '83150' },
        ],
      },
    ],
  },
  {
    name: 'อุบลราชธานี',
    districts: [
      {
        name: 'เมืองอุบลราชธานี',
        subdistricts: [
          { name: 'ในเมือง', zipcode: '34000' },
          { name: 'ขามใหญ่', zipcode: '34000' },
        ],
      },
    ],
  },
  {
    name: 'สุราษฎร์ธานี',
    districts: [
      {
        name: 'เมืองสุราษฎร์ธานี',
        subdistricts: [
          { name: 'ตลาด', zipcode: '84000' },
          { name: 'มะขามเตี้ย', zipcode: '84000' },
        ],
      },
    ],
  },
];
