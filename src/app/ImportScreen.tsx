"use client";

import { useCallback, useRef, useState } from "react";
import { DEMO_CSV } from "../demo/demoRoster";
import ConflictBoard from "./ConflictBoard";
import {
  EXPECTED_COLUMNS,
  autoMap,
  missingColumns,
  parseCsvText,
  parseRows,
  readTable,
  type Mapping,
  type RawTable,
  type RosterRow,
} from "../import/parse";

const C = {
  bg: "#0f1115",
  panel: "#171a21",
  border: "#2a2f3a",
  text: "#e6e6e6",
  muted: "#8b93a3",
  accent: "#3b82f6",
  ok: "#22c55e",
  bad: "#ef4444",
};

export default function ImportScreen() {
  const [fileName, setFileName] = useState("");
  const [table, setTable] = useState<RawTable | null>(null);
  const [mapping, setMapping] = useState<Mapping | null>(null);
  const [fileError, setFileError] = useState("");
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const [demoRows, setDemoRows] = useState<RosterRow[] | null>(null);

  const loadDemo = () => {
    setFileError("");
    setTable(null);
    setMapping(null);
    setFileName("Demo Handling (demo data)");
    setDemoRows(parseCsvText(DEMO_CSV).rows);
  };

  const load = useCallback(async (file: File) => {
    setFileError("");
    setDemoRows(null);
    setTable(null);
    setMapping(null);
    setFileName(file.name);
    if (!/\.(xlsx|csv)$/i.test(file.name)) {
      setFileError("Unsupported file type. Please use .xlsx or .csv.");
      return;
    }
    try {
      const t = await readTable(file);
      setTable(t);
      setMapping(autoMap(t.headers));
    } catch (e) {
      setFileError(`Could not read the file: ${e instanceof Error ? e.message : "unknown error"}`);
    }
  }, []);

  const missing = mapping ? missingColumns(mapping) : [];
  const result = table && mapping && missing.length === 0 ? parseRows(table, mapping) : null;
  const needsMapping = !!mapping && missing.length > 0;

  const th: React.CSSProperties = { textAlign: "left", padding: "6px 10px", color: C.muted, fontWeight: 600, borderBottom: `1px solid ${C.border}`, whiteSpace: "nowrap" };
  const td: React.CSSProperties = { padding: "6px 10px", borderBottom: `1px solid ${C.border}`, whiteSpace: "nowrap" };
  const card: React.CSSProperties = { background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, padding: 16, marginTop: 16 };

  return (
    <main style={{ maxWidth: 1500, margin: "0 auto", padding: "16px 12px" }}>
      <h1 style={{ margin: 0, fontSize: "clamp(20px, 5vw, 32px)" }}>Rostr · Import roster</h1>
      <p style={{ color: C.muted }}>
        Files are read in your browser. Nothing is uploaded and no data leaves this page.
      </p>

      <button
        onClick={loadDemo}
        style={{ width: "100%", background: C.accent, color: "#fff", border: 0, borderRadius: 12, padding: "18px 24px", fontSize: 20, fontWeight: 700, cursor: "pointer", marginBottom: 16 }}
      >
        Load demo data
      </button>

      <div
        role="button"
        tabIndex={0}
        onClick={() => input.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          const f = e.dataTransfer.files[0];
          if (f) load(f);
        }}
        style={{
          border: `2px dashed ${drag ? C.accent : C.border}`,
          background: drag ? "#1b2433" : C.panel,
          borderRadius: 12,
          padding: 32,
          textAlign: "center",
          cursor: "pointer",
        }}
      >
        <div style={{ fontSize: 18 }}>Drop an .xlsx or .csv file here, or click to select</div>
        {fileName && <div style={{ color: C.muted, marginTop: 8 }}>Selected: {fileName}</div>}
        <input
          ref={input}
          type="file"
          accept=".xlsx,.csv"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) load(f);
            e.target.value = "";
          }}
        />
      </div>

      {fileError && <div style={{ ...card, borderColor: C.bad, color: C.bad }}>{fileError}</div>}

      {table && mapping && (
        <section style={card}>
          <h2 style={{ marginTop: 0, fontSize: 18 }}>Column mapping</h2>
          {needsMapping ? (
            <p style={{ color: C.bad }}>
              Missing required column{missing.length > 1 ? "s" : ""}: {missing.join(", ")}. Choose the matching column from your file below.
            </p>
          ) : (
            <p style={{ color: C.ok }}>All 8 columns found. You can still change the mapping.</p>
          )}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 12 }}>
            {EXPECTED_COLUMNS.map((key) => (
              <label key={key} style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 14 }}>
                <span style={{ color: mapping[key] < 0 ? C.bad : C.muted }}>{key}</span>
                <select
                  value={mapping[key]}
                  onChange={(e) => setMapping({ ...mapping, [key]: Number(e.target.value) })}
                  style={{ background: C.bg, color: C.text, border: `1px solid ${mapping[key] < 0 ? C.bad : C.border}`, borderRadius: 6, padding: 8 }}
                >
                  <option value={-1}>— not mapped —</option>
                  {table.headers.map((h, i) => (
                    <option key={i} value={i}>{h || `(column ${i + 1}, no header)`}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </section>
      )}

      {table && (
        <section style={card}>
          <h2 style={{ marginTop: 0, fontSize: 18 }}>
            Preview (first {Math.min(20, table.rows.length)} of {table.rows.length} rows)
          </h2>
          <div style={{ overflowX: "auto" }}>
            <table style={{ borderCollapse: "collapse", fontSize: 14, width: "100%" }}>
              <thead>
                <tr>
                  <th style={th}>#</th>
                  {table.headers.map((h, i) => <th key={i} style={th}>{h || `(column ${i + 1})`}</th>)}
                </tr>
              </thead>
              <tbody>
                {table.rows.slice(0, 20).map((r, ri) => (
                  <tr key={ri}>
                    <td style={{ ...td, color: C.muted }}>{ri + 2}</td>
                    {r.map((c, ci) => <td key={ci} style={td}>{c}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {result && (
        <section style={card}>
          <h2 style={{ marginTop: 0, fontSize: 18 }}>Result</h2>
          <p style={{ margin: 0 }}>
            <span style={{ color: C.ok }}>{result.rows.length} rows read</span>
            {" · "}
            <span style={{ color: result.errors.length ? C.bad : C.muted }}>{result.errors.length} rows could not be read</span>
          </p>
          {result.errors.length > 0 && (
            <div style={{ overflowX: "auto", marginTop: 12 }}>
              <table style={{ borderCollapse: "collapse", fontSize: 14, width: "100%" }}>
                <thead>
                  <tr><th style={th}>Line</th><th style={th}>Reason</th></tr>
                </thead>
                <tbody>
                  {result.errors.map((e) => (
                    <tr key={e.line}>
                      <td style={{ ...td, color: C.bad }}>{e.line}</td>
                      <td style={{ ...td, whiteSpace: "normal" }}>{e.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
      {demoRows && <ConflictBoard key="demo" rows={demoRows} />}
      {!demoRows && result && result.rows.length > 0 && <ConflictBoard key={`${fileName}-${result.rows.length}`} rows={result.rows} />}
    </main>
  );
}
