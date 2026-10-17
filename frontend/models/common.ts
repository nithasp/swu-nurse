// Shapes shared by more than one API service: list paging, the file rows the upload
// components hand over, and the people a research/article/textbook record carries.

export interface Paging {
   offset: number;
   max: number;
}

export interface ListFilters extends Paging {
   keyword: string;
}

// `add` marks a file the user just chose, `delete` one they removed.
export interface FileRef {
   fileId: number;
   add: boolean;
   delete: boolean;
}

// A file already stored on the server, so it also carries its name and download link.
export interface StoredFileRef extends FileRef {
   filename?: string;
   link?: string;
}

// The academic-service forms decide `delete` only while the request is being built.
export interface SummaryFileRef extends Omit<StoredFileRef, "delete"> {
   delete?: boolean;
}

export interface WorkMember {
   personnelType?: number;
   positionId: number;
   userId: number;
   name?: string;
}
