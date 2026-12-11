import test from "node:test";
import assert from "node:assert/strict";
import {
  buildCsv,
  buildRenamePreview,
  cleanFilename,
  formatSize,
  sortFiles,
  type FileEntry,
} from "./files";

test("formatSize uses B / KB / MB", () => {
  assert.equal(formatSize(0), "0 B");
  assert.equal(formatSize(512), "512 B");
  assert.equal(formatSize(2048), "2.0 KB");
  assert.equal(formatSize(5 * 1024 * 1024), "5.0 MB");
});

test("cleanFilename removes unsafe chars and normalises spaces", () => {
  assert.equal(cleanFilename("My  Photo (1).JPG"), "My-Photo-(1).jpg");
  assert.equal(cleanFilename("a<b>c:d?.txt"), "abcd.txt");
  assert.equal(cleanFilename("   "), "untitled");
  assert.equal(cleanFilename("report FINAL.PDF"), "report-FINAL.pdf");
});

test("buildRenamePreview flags only changed names", () => {
  const files: FileEntry[] = [
    { name: "clean.txt", size: 1, mtimeMs: 0, isDirectory: false },
    { name: "My File.TXT", size: 1, mtimeMs: 0, isDirectory: false },
  ];
  const preview = buildRenamePreview(files);
  assert.equal(preview[0].changed, false);
  assert.equal(preview[1].to, "My-File.txt");
  assert.equal(preview[1].changed, true);
});

test("sortFiles puts directories first, then by name", () => {
  const files: FileEntry[] = [
    { name: "z.txt", size: 1, mtimeMs: 0, isDirectory: false },
    { name: "a-dir", size: 0, mtimeMs: 0, isDirectory: true },
    { name: "a.txt", size: 1, mtimeMs: 0, isDirectory: false },
  ];
  assert.deepEqual(
    sortFiles(files).map((f) => f.name),
    ["a-dir", "a.txt", "z.txt"],
  );
});

test("buildCsv has a header and one row per file", () => {
  const files: FileEntry[] = [
    { name: "a.txt", size: 10, mtimeMs: 0, isDirectory: false },
    { name: 'b,"c".txt', size: 20, mtimeMs: 0, isDirectory: false },
  ];
  const csv = buildCsv(files);
  const lines = csv.trim().split("\n");
  assert.equal(lines[0], "name,size_bytes,size,modified_iso,is_directory");
  assert.equal(lines.length, 3);
  assert.ok(lines[1].startsWith("a.txt,10,10 B,"));
  assert.ok(lines[2].startsWith('"b,""c"".txt",20,20 B,'));
});
