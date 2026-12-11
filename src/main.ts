import { app, BrowserWindow, Tray, Menu, dialog, ipcMain, nativeImage } from "electron";
import * as fs from "node:fs";
import * as path from "node:path";
import { buildCsv, buildRenamePreview, sortFiles, type FileEntry } from "./lib/files";

let win: BrowserWindow | null = null;
let tray: Tray | null = null;

function createWindow(): void {
  win = new BrowserWindow({
    width: 900,
    height: 640,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.loadFile(path.join(__dirname, "renderer", "index.html"));
  win.on("closed", () => {
    win = null;
  });
}

function createTray(): void {
  // Empty 16x16 icon: tray still works, no asset file needed for the demo.
  const icon = nativeImage.createEmpty();
  tray = new Tray(icon);
  tray.setToolTip("FileTool — folder file lister");
  tray.setContextMenu(
    Menu.buildFromTemplate([
      {
        label: "Show FileTool",
        click: () => {
          if (win) win.show();
          else createWindow();
        },
      },
      { type: "separator" },
      { label: "Quit", click: () => app.quit() },
    ]),
  );
  tray.on("click", () => {
    if (win) win.show();
  });
}

function listFiles(folder: string): FileEntry[] {
  const names = fs.readdirSync(folder);
  const entries: FileEntry[] = names.map((name) => {
    const stat = fs.statSync(path.join(folder, name));
    return {
      name,
      size: stat.isDirectory() ? 0 : stat.size,
      mtimeMs: stat.mtimeMs,
      isDirectory: stat.isDirectory(),
    };
  });
  return sortFiles(entries);
}

app.whenReady().then(() => {
  createWindow();
  createTray();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  // Keep the app alive in the tray on macOS, quit elsewhere.
  if (process.platform !== "darwin") app.quit();
});

ipcMain.handle("pick-folder", async () => {
  if (!win) return null;
  const result = await dialog.showOpenDialog(win, {
    properties: ["openDirectory"],
  });
  return result.canceled ? null : result.filePaths[0] ?? null;
});

ipcMain.handle("list-files", (_event, folder: string) => {
  try {
    return listFiles(folder);
  } catch {
    return [];
  }
});

ipcMain.handle("export-csv", async (_event, folder: string) => {
  if (!win) return null;
  const files = listFiles(folder);
  const csv = buildCsv(files);
  const result = await dialog.showSaveDialog(win, {
    defaultPath: path.join(folder, "file-list.csv"),
    filters: [{ name: "CSV", extensions: ["csv"] }],
  });
  if (result.canceled || !result.filePath) return null;
  fs.writeFileSync(result.filePath, csv, "utf-8");
  return result.filePath;
});

ipcMain.handle(
  "apply-rename",
  async (_event, folder: string, from: string, to: string) => {
    try {
      const preview = buildRenamePreview(listFiles(folder));
      const match = preview.find((p) => p.from === from && p.to === to);
      if (!match || !match.changed) return false;
      fs.renameSync(path.join(folder, from), path.join(folder, to));
      return true;
    } catch {
      return false;
    }
  },
);
