import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { buildRenamePreview, formatSize } from "../lib/files";
import type { FileEntry } from "../types";

function App(): React.ReactElement {
  const [folder, setFolder] = useState<string>("");
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [message, setMessage] = useState<string>("");
  const [showPreview, setShowPreview] = useState<boolean>(false);

  const refresh = async (dir: string): Promise<void> => {
    const listed = await window.fileTool.listFiles(dir);
    setFiles(listed);
  };

  const pick = async (): Promise<void> => {
    const dir = await window.fileTool.pickFolder();
    if (!dir) return;
    setFolder(dir);
    setShowPreview(false);
    await refresh(dir);
  };

  const preview = buildRenamePreview(files);
  const changed = preview.filter((p) => p.changed);

  const applyFirst = async (): Promise<void> => {
    if (!folder || changed.length === 0) return;
    const first = changed[0];
    const ok = await window.fileTool.applyRename(folder, first.from, first.to);
    setMessage(ok ? `Renamed ${first.from} → ${first.to}` : "Rename failed.");
    await refresh(folder);
  };

  const exportCsv = async (): Promise<void> => {
    if (!folder) return;
    const saved = await window.fileTool.exportCsv(folder);
    setMessage(saved ? `CSV saved to ${saved}` : "CSV export cancelled.");
  };

  return (
    <div className="wrap">
      <h1>FileTool</h1>
      <p className="muted">
        Pick a folder to list its files, preview filename cleanup, and export a CSV.
      </p>
      <button onClick={pick}>Pick folder</button>
      <button onClick={() => setShowPreview((v) => !v)} disabled={files.length === 0}>
        {showPreview ? "Hide rename preview" : "Show rename preview"}
      </button>
      <button onClick={exportCsv} disabled={!folder}>
        Export CSV
      </button>
      {folder && <p className="muted">Folder: {folder}</p>}
      {message && <p>{message}</p>}
      {showPreview && (
        <div>
          <h2>Rename preview ({changed.length} changed)</h2>
          {changed.length === 0 ? (
            <p>All filenames are already clean.</p>
          ) : (
            <>
              <table>
                <thead>
                  <tr><th>From</th><th>To</th></tr>
                </thead>
                <tbody>
                  {changed.map((p) => (
                    <tr key={p.from}><td>{p.from}</td><td>{p.to}</td></tr>
                  ))}
                </tbody>
              </table>
              <p><button onClick={applyFirst}>Apply first rename</button></p>
            </>
          )}
        </div>
      )}
      <table>
        <thead>
          <tr><th>Name</th><th>Size</th><th>Modified</th></tr>
        </thead>
        <tbody>
          {files.map((f) => (
            <tr key={f.name}>
              <td>{f.isDirectory ? `📁 ${f.name}` : f.name}</td>
              <td>{f.isDirectory ? "—" : formatSize(f.size)}</td>
              <td>{new Date(f.mtimeMs).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {files.length === 0 && <p className="muted">No folder selected yet.</p>}
    </div>
  );
}

createRoot(document.getElementById("root") as HTMLElement).render(<App />);
