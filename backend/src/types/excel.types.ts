import { Row } from './database.types';

export interface SheetColumn {
  header: string;
  key: string;
  width?: number;
}

// ExcelJS stores styled cell text as a list of runs.
export interface RichTextRun {
  text: string;
}

export interface WorkTemplateDef {
  columns: SheetColumn[];
  sample: Row;
  title: string;
  ownerParam: string;
}
