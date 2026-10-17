import type { ListFilters, WorkMember } from "~/models/common";

export interface BookListFilters extends ListFilters {
   recordYear: any[];
   textbookOwner: any[];
}

export interface BookAuthor {
   personnelType?: number;
   prefix: number;
   userId: number;
   authorName?: string;
}

export interface BookForm {
   datePublish: string;
   author: BookAuthor;
   members: WorkMember[];
   name: string;
   files: any[];
   publisher: string;
   impactFactorId: number;
   experts: WorkMember[];
   funding: string;
}

export interface BookUpdateForm extends BookForm {
   id: number;
   filesDelete: any[];
}
