import { contextBridge, ipcRenderer } from "electron";
import type { FileEntry } from "./types";

contextBridge.exposeInMainWorld("fileTool", {
  pickFolder: (): Promise<string | null> =>
    ipcRenderer.invoke("pick-folder"),
  listFiles: (folder: string): Promise<FileEntry[]> =>
    ipcRenderer.invoke("list-files", folder),
  exportCsv: (folder: string): Promise<string | null> =>
    ipcRenderer.invoke("export-csv", folder),
  applyRename: (folder: string, from: string, to: string): Promise<boolean> =>
    ipcRenderer.invoke("apply-rename", folder, from, to),
});
