import { SheetColumn } from '../services/excel.service';

// Column headers of the Excel templates. The same headers are read back by the import routes.
export const PERSONNEL_TEMPLATE: SheetColumn[] = [
  { header: 'อีเมล (ชื่อผู้ใช้งาน)*', key: 'username', width: 28 },
  { header: 'รหัสผ่านเริ่มต้น', key: 'password', width: 18 },
  { header: 'คำนำหน้า (ไทย)', key: 'prefix', width: 14 },
  { header: 'ชื่อ (ไทย)*', key: 'firstname', width: 18 },
  { header: 'นามสกุล (ไทย)*', key: 'lastname', width: 18 },
  { header: 'ชื่อ (อังกฤษ)', key: 'firstnameEn', width: 18 },
  { header: 'นามสกุล (อังกฤษ)', key: 'lastnameEn', width: 18 },
  { header: 'เพศ (ชาย/หญิง)', key: 'gender', width: 12 },
  { header: 'เลขประจำตัวประชาชน', key: 'citizenId', width: 20 },
  { header: 'ประเภทบุคลากร', key: 'personnelType', width: 20 },
  { header: 'สถานภาพบุคลากร', key: 'personnelStatus', width: 18 },
  { header: 'วันที่เริ่มงาน (วว/ดด/ปปปป พ.ศ.)', key: 'dateStartedAtSwu', width: 24 },
  { header: 'หน่วยงานที่ปฏิบัติงาน', key: 'agency', width: 30 },
  { header: 'ตำแหน่ง', key: 'position', width: 18 },
  { header: 'ตำแหน่งทางวิชาการ', key: 'academicPosition', width: 20 },
];

export const PERSONNEL_EXPORT: SheetColumn[] = [
  { header: 'ลำดับ', key: 'order', width: 8 },
  { header: 'ชื่อ-นามสกุล (ไทย)', key: 'fullname', width: 30 },
  { header: 'ชื่อ-นามสกุล (อังกฤษ)', key: 'fullnameEn', width: 30 },
  { header: 'เลขประจำตัวประชาชน', key: 'citizenId', width: 20 },
  { header: 'อายุ (ปี)', key: 'age', width: 10 },
  { header: 'วันที่เริ่มงาน', key: 'dateStartedAtSwu', width: 16 },
  { header: 'อายุงาน', key: 'durationSinceStart', width: 16 },
  { header: 'สถานภาพการปฏิบัติ', key: 'personnelStatus', width: 18 },
  { header: 'ประเภทบุคลากร', key: 'personnelType', width: 18 },
  { header: 'หน่วยงาน', key: 'agency', width: 30 },
  { header: 'ตำแหน่ง', key: 'position', width: 18 },
  { header: 'ตำแหน่งทางวิชาการ', key: 'academicPosition', width: 20 },
  { header: 'อีเมล', key: 'username', width: 28 },
];

export const RESEARCH_TEMPLATE: SheetColumn[] = [
  { header: 'ชื่อบทความวิจัย*', key: 'name', width: 40 },
  { header: 'วันที่เผยแพร่ (วว/ดด/ปปปป พ.ศ.)', key: 'datePublish', width: 24 },
  { header: 'อีเมลเจ้าของงานวิจัย', key: 'ownerEmail', width: 28 },
  { header: 'ชื่อเจ้าของงานวิจัย (กรณีบุคคลภายนอก)', key: 'ownerName', width: 30 },
  { header: 'ผู้ร่วมวิจัย (คั่นด้วย ;)', key: 'members', width: 30 },
  { header: 'เลขที่สัญญา', key: 'contractNumber', width: 16 },
  { header: 'แหล่งทุน', key: 'funding', width: 24 },
  { header: 'งบประมาณ (บาท)', key: 'budgetAmount', width: 16 },
  { header: 'ระดับฐานข้อมูลวารสาร', key: 'impactFactor', width: 20 },
  { header: 'สำนักพิมพ์/วารสาร', key: 'publisher', width: 24 },
];

export const ARTICLE_TEMPLATE: SheetColumn[] = [
  { header: 'ชื่อบทความ*', key: 'name', width: 40 },
  { header: 'ประเภทบทความ', key: 'articleType', width: 20 },
  { header: 'วันที่เผยแพร่ (วว/ดด/ปปปป พ.ศ.)', key: 'datePublish', width: 24 },
  { header: 'อีเมลเจ้าของบทความ', key: 'ownerEmail', width: 28 },
  { header: 'ชื่อเจ้าของบทความ (กรณีบุคคลภายนอก)', key: 'ownerName', width: 30 },
  { header: 'ผู้ร่วมแต่ง (คั่นด้วย ;)', key: 'members', width: 30 },
  { header: 'ระดับฐานข้อมูลวารสาร', key: 'impactFactor', width: 20 },
  { header: 'สำนักพิมพ์/วารสาร', key: 'publisher', width: 24 },
];

export const TEXTBOOK_TEMPLATE: SheetColumn[] = [
  { header: 'ชื่อหนังสือ/ตำรา*', key: 'name', width: 40 },
  { header: 'วันที่เผยแพร่ (วว/ดด/ปปปป พ.ศ.)', key: 'datePublish', width: 24 },
  { header: 'อีเมลผู้แต่ง', key: 'ownerEmail', width: 28 },
  { header: 'ชื่อผู้แต่ง (กรณีบุคคลภายนอก)', key: 'ownerName', width: 30 },
  { header: 'ผู้ร่วมแต่ง (คั่นด้วย ;)', key: 'members', width: 30 },
  { header: 'ระดับฐานข้อมูลหนังสือ/ตำรา', key: 'impactFactor', width: 22 },
  { header: 'สำนักพิมพ์', key: 'publisher', width: 24 },
  { header: 'แหล่งทุน', key: 'funding', width: 24 },
];

export const ACADEMIC_TEMPLATE: SheetColumn[] = [
  { header: 'ชื่อโครงการ*', key: 'name', width: 40 },
  { header: 'แหล่งที่มาของงบประมาณ* (เงินรายได้/เงินแผ่นดิน/ค่าลงทะเบียน)', key: 'budgetSource', width: 30 },
  { header: 'วันที่เริ่ม (วว/ดด/ปปปป พ.ศ.)', key: 'dateStart', width: 24 },
  { header: 'วันที่สิ้นสุด (วว/ดด/ปปปป พ.ศ.)', key: 'dateEnd', width: 24 },
  { header: 'อีเมลเจ้าของโครงการ', key: 'ownerEmail', width: 28 },
  { header: 'สถานที่จัด', key: 'location', width: 24 },
  { header: 'งบประมาณที่ได้รับ (บาท)', key: 'receiveBudget', width: 18 },
  { header: 'งบประมาณที่ใช้ (บาท)', key: 'useBudget', width: 18 },
  { header: 'จำนวนผู้เข้าร่วม', key: 'participant', width: 16 },
  { header: 'รายได้ (บาท)', key: 'revenue', width: 16 },
  { header: 'วัตถุประสงค์', key: 'objective', width: 30 },
  { header: 'การบูรณาการการเรียนการสอน', key: 'teachingIntegration', width: 30 },
  { header: 'การบูรณาการงานวิจัย', key: 'researchIntegration', width: 30 },
];

export const WORK_EXPORT: SheetColumn[] = [
  { header: 'ลำดับ', key: 'order', width: 8 },
  { header: 'ปีปฏิทิน', key: 'recordYear', width: 10 },
  { header: 'เจ้าของผลงาน', key: 'leader', width: 30 },
  { header: 'ผู้ร่วมผลงาน', key: 'memberNames', width: 40 },
  { header: 'ชื่อผลงาน', key: 'name', width: 50 },
  { header: 'ประเภท', key: 'articleType', width: 20 },
  { header: 'ระดับฐานข้อมูล', key: 'dataType', width: 20 },
  { header: 'สำนักพิมพ์/วารสาร', key: 'publisher', width: 24 },
];

export const ACADEMIC_EXPORT: SheetColumn[] = [
  { header: 'ลำดับ', key: 'order', width: 8 },
  { header: 'ปีการศึกษา', key: 'educationYearBe', width: 12 },
  { header: 'ชื่อโครงการ', key: 'name', width: 50 },
  { header: 'แหล่งที่มาของงบประมาณ', key: 'budgetSource', width: 24 },
  { header: 'เจ้าของโครงการ', key: 'owner', width: 30 },
  { header: 'วันที่เริ่ม', key: 'dateStart', width: 14 },
  { header: 'วันที่สิ้นสุด', key: 'dateEnd', width: 14 },
];
