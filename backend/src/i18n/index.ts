import { Request } from 'express';
import { MessageRender } from '../types/i18n.types';
import { LABELS, MESSAGES, NOUNS, PERSONNEL_TYPES } from './en';

// The frontend sends its UI language; anything that is not English keeps the Thai source text.
export function prefersEnglish(req: Request | undefined): boolean {
  const header = req?.headers['accept-language'];
  return typeof header === 'string' && /^\s*en\b/i.test(header);
}

const capitalize = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);
const plural = (count: string, unit: string): string => `${count} ${unit}${count === '1' ? '' : 's'}`;

// Order matters: specific templates come before the generic `ไม่พบ${what}`.
const MESSAGE_PATTERNS: [RegExp, MessageRender][] = [
  [/^แถว (\d+): (.+)$/, (m) => `Row ${m[1]}: ${translateMessage(m[2])}`],
  [/^ข้อมูลไม่ถูกต้อง: (.+)$/, (m) => `Invalid data: ${translateProblem(m[1])}`],
  [/^นำเข้าข้อมูลสำเร็จ (\d+) รายการ$/, (m) => `Imported ${plural(m[1], 'record')}`],
  [/^อัปโหลดได้สูงสุด (\d+) ไฟล์$/, (m) => `You can upload up to ${plural(m[1], 'file')}`],
  [/^รหัสผ่านต้องมีอย่างน้อย (\d+) ตัวอักษร$/, (m) => `Password must be at least ${m[1]} characters`],
  [/^รหัสผ่านต้องไม่เกิน (\d+) ตัวอักษร$/, (m) => `Password must be at most ${m[1]} characters`],
  [/^ต้องไม่เกิน (\d+) ตัวอักษร$/, (m) => `must be at most ${m[1]} characters`],
  [/^ไม่พบเส้นทาง (\S+) (.+)$/, (m) => `Route ${m[1]} ${m[2]} not found`],
  [/^ไม่พบแหล่งที่มาของงบประมาณ "(.*)"$/, (m) => `Budget source "${m[1]}" not found`],
  [/^ประเภทข้อมูลพื้นฐาน (\S+) ไม่สามารถแก้ไขได้$/, (m) => `Master data type ${m[1]} cannot be edited`],
  [/^(.+) "(.*)" มีอยู่ในระบบแล้ว$/, (m) => `${capitalize(NOUNS[m[1]] ?? m[1])} "${m[2]}" already exists`],
  [/^ไม่พบรายการ (.+)$/, (m) => `List ${m[1]} not found`],
  [/^ไม่พบข้อมูลพื้นฐาน (.+)$/, (m) => `Master data type ${m[1]} not found`],
  [/^ไม่พบ(.+)$/, (m) => (NOUNS[m[1]] ? `${capitalize(NOUNS[m[1]])} not found` : `Not found: ${m[1]}`)],
];

export function translateMessage(message: string): string {
  const exact = MESSAGES[message];
  if (exact) return exact;
  for (const [pattern, render] of MESSAGE_PATTERNS) {
    const match = message.match(pattern);
    if (match) return render(match);
  }
  return message;
}

// Validation problems look like "<field path> <message>" (see utils/validation.ts).
function translateProblem(problem: string): string {
  const whole = translateMessage(problem);
  if (whole !== problem) return whole;
  const space = problem.indexOf(' ');
  if (space > 0) {
    const rest = problem.slice(space + 1);
    const translated = translateMessage(rest);
    if (translated !== rest) return `${problem.slice(0, space)} ${translated}`;
  }
  return problem;
}

const DURATION = /^(?:(\d+) ปี)?(?: ?(\d+) เดือน)?$/;
const DASHBOARD_TITLES: [RegExp, string][] = [
  [/^ข้อมูลระดับวุฒิการศึกษา(.+)$/, 'Qualification levels'],
  [/^ข้อมูลตำแหน่งวิชาการ(.+)$/, 'Academic positions'],
];

function translateLabel(value: string): string {
  const exact = LABELS[value];
  if (exact) return exact;
  const duration = value.match(DURATION);
  if (duration && (duration[1] || duration[2])) {
    return [duration[1] && plural(duration[1], 'year'), duration[2] && plural(duration[2], 'month')]
      .filter(Boolean)
      .join(' ');
  }
  for (const [pattern, title] of DASHBOARD_TITLES) {
    const match = value.match(pattern);
    if (match) return `${title} (${PERSONNEL_TYPES[match[1]] ?? match[1]})`;
  }
  return value;
}

const isPlainObject = (value: unknown): value is Record<string, unknown> => {
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
};

// Returns a translated copy; shared constants such as the permission tree must never be mutated.
export function translateData<T>(value: T): T {
  if (typeof value === 'string') return translateLabel(value) as T;
  if (Array.isArray(value)) return value.map((item) => translateData(item)) as T;
  if (isPlainObject(value)) {
    const copy: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) copy[key] = translateData(item);
    return copy as T;
  }
  return value;
}
