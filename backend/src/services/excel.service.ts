import ExcelJS from 'exceljs';
import { Row } from '../types/database.types';
import { BUDDHIST_OFFSET, thaiDate } from '../utils/dates';

export interface SheetColumn {
  header: string;
  key: string;
  width?: number;
}

export async function buildWorkbook(sheetName: string, columns: SheetColumn[], rows: Row[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'SWU Nurse Database';
  const sheet = workbook.addWorksheet(sheetName.slice(0, 31));
  sheet.columns = columns.map((c) => ({
    header: c.header,
    key: c.key,
    width: c.width ?? Math.max(14, c.header.length + 4),
  }));
  sheet.getRow(1).font = { bold: true };
  sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFE4D6' } };
  for (const row of rows) sheet.addRow(row);
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
  const out = await workbook.xlsx.writeBuffer();
  return Buffer.from(out as ArrayBuffer);
}

// Rows of the first sheet keyed by the header text of row 1; empty rows are skipped.
export async function parseWorkbook(buffer: Buffer): Promise<Row[]> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer as unknown as ArrayBuffer);
  const sheet = workbook.worksheets[0];
  if (!sheet) return [];
  const headers: string[] = [];
  sheet.getRow(1).eachCell({ includeEmpty: true }, (cell, col) => {
    headers[col] = String(cellText(cell.value)).trim();
  });
  const rows: Row[] = [];
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const record: Row = {};
    let hasValue = false;
    row.eachCell({ includeEmpty: true }, (cell, col) => {
      const header = headers[col];
      if (!header) return;
      const value = cellText(cell.value);
      if (value !== '') hasValue = true;
      record[header] = value;
    });
    if (hasValue) rows.push(record);
  });
  return rows;
}

function cellText(value: ExcelJS.CellValue): string | number | Date {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return value;
  if (typeof value === 'object') {
    const obj = value as unknown as Record<string, unknown>;
    if (Array.isArray(obj.richText)) return (obj.richText as { text: string }[]).map((r) => r.text).join('');
    if ('result' in obj) return cellText(obj.result as ExcelJS.CellValue);
    if (typeof obj.text === 'string') return obj.text;
    if (typeof obj.hyperlink === 'string') return obj.hyperlink;
    return '';
  }
  return value as string | number;
}

// Accepts DD/MM/YYYY in Buddhist or Christian years, ISO strings, Excel dates and serial numbers.
export function parseThaiDate(value: unknown): Date | null {
  if (value === null || value === undefined || value === '') return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value === 'number') {
    const date = new Date(Math.round((value - 25_569) * 86_400_000));
    return Number.isNaN(date.getTime()) ? null : date;
  }
  const text = String(value).trim();
  const match = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/.exec(text);
  if (match) {
    const day = Number(match[1]);
    const month = Number(match[2]);
    let year = Number(match[3]);
    if (year > 2400) year -= BUDDHIST_OFFSET;
    const date = new Date(year, month - 1, day, 12);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  const parsed = new Date(text);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export const cellDate = (value: unknown): string => thaiDate(value as Date | string | null);

export const cellText2 = (value: unknown): string =>
  value === null || value === undefined ? '' : String(value);
