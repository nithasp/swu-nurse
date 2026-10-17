import type { ListFilters, WorkMember } from "~/models/common";

export interface ArticleListFilters extends ListFilters {
   recordYear: any[];
   authorId: any[];
   articleType: any[];
   dataTypeId: any[];
}

export interface ArticleAuthor {
   personnelType?: number;
   prefix: number;
   userId: number;
   nameAuthor?: string;
}

export interface ArticleForm {
   articleType: number;
   datePublish: string;
   author: ArticleAuthor;
   members: WorkMember[];
   name: string;
   files: any[];
   publisher: string;
   impactFactorId: string;
}

export interface ArticleUpdateForm extends ArticleForm {
   id: number;
   filesDelete: any[];
}
