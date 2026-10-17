export interface StoredFile {
  id: number;
  filename: string;
  storageKey: string;
  storageDriver: string;
  url: string | null;
  mimeType: string | null;
  sizeBytes: number | null;
  uploadedBy: number | null;
  createdAt: Date;
}

export interface FileRef {
  fileId: number;
  filename: string;
  url: string;
  link: string;
  add: boolean;
  delete: boolean;
}

export interface FileChange {
  fileId: number;
  add?: boolean | undefined;
  delete?: boolean | undefined;
}

export interface UploadedObject {
  key: string;
  url: string | null;
}

export interface StorageDriver {
  readonly name: string;
  upload(key: string, body: Buffer, mimeType: string): Promise<UploadedObject>;
  remove(key: string): Promise<void>;
  download(key: string): Promise<Buffer>;
  publicUrl(key: string, storedUrl: string | null): Promise<string>;
}

export interface UploadInput {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  size: number;
  uploadedBy: number | null;
  folder?: string;
}

export interface UploadedFile extends StoredFile {
  publicUrl: string;
}

export interface FileContents {
  file: StoredFile;
  buffer: Buffer;
}
