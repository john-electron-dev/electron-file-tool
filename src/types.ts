export interface FileEntry {
  name: string;
  size: number;
  mtimeMs: number;
  isDirectory: boolean;
}

export interface FileToolApi {
  pickFolder: () => Promise<string | null>;
  listFiles: (folder: string) => Promise<FileEntry[]>;
  exportCsv: (folder: string) => Promise<string | null>;
  applyRename: (folder: string, from: string, to: string) => Promise<boolean>;
}

declare global {
  interface Window {
    fileTool: FileToolApi;
  }
}
