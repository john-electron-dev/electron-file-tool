/** Pure, Electron-free file helpers. These are what the tests cover. */

export interface FileEntry {
  name: string;
  size: number;
  mtimeMs: number;
  isDirectory: boolean;
}

export function formatSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return unit === 0 ? `${value} B` : `${value.toFixed(1)} ${units[unit]}`;
}

/**
 * Clean a filename for safe, readable use:
 * - trim, collapse spaces, replace spaces with `-`
 * - drop characters that are unsafe on Windows/macOS
 * - keep the extension, lower-case it, collapse repeated `-` / `_`
 * - never return an empty name
 */
export function cleanFilename(name: string): string {
  const dot = name.lastIndexOf(".");
  const hasExt = dot > 0 && dot < name.length - 1;
  const stem = hasExt ? name.slice(0, dot) : name;
  const ext = hasExt ? name.slice(dot + 1) : "";

  let cleaned = stem
    .trim()
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/_+/g, "_")
    .replace(/^-+|-+$/g, "")
    .replace(/^_+/g, "");

  if (!cleaned) cleaned = "untitled";
  return ext ? `${cleaned}.${ext.toLowerCase()}` : cleaned;
}

export function buildRenamePreview(
  files: FileEntry[],
): { from: string; to: string; changed: boolean }[] {
  return files
    .filter((f) => !f.isDirectory)
    .map((f) => {
      const to = cleanFilename(f.name);
      return { from: f.name, to, changed: to !== f.name };
    });
}

export function sortFiles(files: FileEntry[]): FileEntry[] {
  return [...files].sort((a, b) => {
    if (a.isDirectory !== b.isDirectory) return a.isDirectory ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}

function csvCell(value: string | number): string {
  const s = String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function buildCsv(files: FileEntry[]): string {
  const lines = ["name,size_bytes,size,modified_iso,is_directory"];
  for (const f of sortFiles(files)) {
    lines.push(
      [
        csvCell(f.name),
        csvCell(f.size),
        csvCell(formatSize(f.size)),
        csvCell(new Date(f.mtimeMs).toISOString()),
        csvCell(f.isDirectory ? "yes" : "no"),
      ].join(","),
    );
  }
  return lines.join("\n") + "\n";
}
