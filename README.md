# FileTool — tiny Electron file-tool demo

A small desktop app (Electron + TypeScript + React) that lists the files in a
folder, previews safe filename cleanup, renames one file at a time, and exports
the list as CSV. It also lives in the system tray.

## What it proves

- Electron main process with `contextIsolation` + preload bridge (no `nodeIntegration`)
- Folder picker, file listing with size / modified date (Node `fs`)
- Pure, tested filename logic: `cleanFilename`, rename preview, CSV export
- System tray with Show / Quit menu
- `electron-builder` packaging config (Windows / macOS / Linux)

## Screenshot (description)

The main window shows a **Pick folder** button, a file table (name, size,
modified date), a **Show rename preview** toggle that lists `From → To` for
filenames that would change, and an **Export CSV** button. A tray icon keeps
the app reachable after the window is closed.

## How to run

```bash
npm install
npm test        # builds main code and runs the unit tests
npm run build   # compiles main (tsc) and bundles the React renderer (esbuild)
npm run dev     # builds, then launches Electron
```

Packaging (needs a desktop OS with Electron; not tested on this headless VM):

```bash
npm run package
```

## How to test

```bash
npm test
```

Expected: 5 tests pass (size formatting, filename cleaning, rename preview,
sorting, CSV output).

## Project layout

```text
src/
  main.ts                  Electron window, tray, IPC handlers
  preload.ts               contextBridge API (window.fileTool)
  types.ts                 shared FileEntry / API types
  lib/files.ts             pure logic (tested)
  lib/files.test.ts        node:test unit tests
  renderer/index.html      renderer shell
  renderer/renderer.tsx    React UI
```

## Demo video script (60–90 seconds)

1. (0:00) Launch the app, say: “FileTool lists a folder and cleans filenames.”
2. (0:10) Click **Pick folder**, choose a folder with a few messy filenames.
3. (0:25) Point at the file table — size and modified date are shown.
4. (0:35) Click **Show rename preview** — show a `My File.TXT → My-File.txt` row.
5. (0:50) Click **Apply first rename**, then **Export CSV**, open the CSV.
6. (1:05) Close the window, click the tray icon, choose **Show FileTool**.
7. (1:15) End on the README: “Source + installer delivered, tests included.”

## License

MIT
