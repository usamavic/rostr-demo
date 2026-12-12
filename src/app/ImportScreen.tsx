"use client";

import { useCallback, useRef, useState } from "react";
import { DEMO_CSV } from "../demo/demoRoster";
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
import { STRINGS, type Lang } from "./i18n";

interface ImportScreenProps {
  lang: Lang;
  currentSourceName: string;
  onRosterReady: (rows: RosterRow[], sourceName: string) => void;
  onContinueExisting?: () => void;
}

export default function ImportScreen({
  lang,
  currentSourceName,
  onRosterReady,
  onContinueExisting,
}: ImportScreenProps) {
  const [fileName, setFileName] = useState("");
  const [table, setTable] = useState<RawTable | null>(null);
  const [mapping, setMapping] = useState<Mapping | null>(null);
  const [fileError, setFileError] = useState("");
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const t = STRINGS[lang].import;

  const loadDemo = () => {
    setFileError("");
    setTable(null);
    setMapping(null);
    const parsed = parseCsvText(DEMO_CSV);
    onRosterReady(parsed.rows, "Demo Handling");
  };

  const load = useCallback(
    async (file: File) => {
      setFileError("");
      setTable(null);
      setMapping(null);
      setFileName(file.name);
      if (!/\.(xlsx|csv)$/i.test(file.name)) {
        setFileError(t.unsupportedType);
        return;
      }
      try {
        const raw = await readTable(file);
        setTable(raw);
        setMapping(autoMap(raw.headers));
      } catch (e) {
        setFileError(`${t.readError}: ${e instanceof Error ? e.message : "unknown error"}`);
      }
    },
    [t.readError, t.unsupportedType],
  );

  const missing = mapping ? missingColumns(mapping) : [];
  const result = table && mapping && missing.length === 0 ? parseRows(table, mapping) : null;
  const needsMapping = !!mapping && missing.length > 0;

  return (
    <section aria-label={t.title}>
      <div className="section-header">
        <div>
          <h2 className="section-title">{t.title}</h2>
          <p className="section-subtitle">{t.subtitle}</p>
        </div>

        {onContinueExisting && !table && (
          <button type="button" className="btn btn-primary" onClick={onContinueExisting}>
            {t.continueToCheck} {lang === "ar" ? "←" : "→"}
          </button>
        )}
      </div>

      {currentSourceName && !table && (
        <div className="action-bar" style={{ marginBottom: 18 }}>
          <span className="status-pill clear">
            <span>✓</span>
            <span>
              {t.loadedReady} (<span className="ltr-code">{currentSourceName}</span>)
            </span>
          </span>
        </div>
      )}

      <div style={{ display: "grid", gap: 16 }}>
        <button type="button" className="btn btn-primary btn-hero" onClick={loadDemo}>
          <span>{t.loadDemo}</span>
          <span className="btn-hero-sub">{t.loadDemoHint}</span>
        </button>

        <div
          role="button"
          tabIndex={0}
          className={`dropzone ${drag ? "drag" : ""}`}
          onClick={() => input.current?.click()}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            const f = e.dataTransfer.files[0];
            if (f) load(f);
          }}
        >
          <div className="dropzone-title">{t.dropTitle}</div>
          <div className="dropzone-sub">{t.dropSub}</div>
          {fileName && (
            <div style={{ color: "var(--accent)", marginTop: 10, fontWeight: 600 }}>
              {t.selectedFile}: <span className="ltr-code">{fileName}</span>
            </div>
          )}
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

        {fileError && (
          <div className="panel" style={{ borderColor: "var(--bad-border)", color: "var(--bad-text)" }}>
            {fileError}
          </div>
        )}

        {table && mapping && (
          <section className="panel">
            <h3 style={{ marginTop: 0, marginBottom: 8, fontSize: 18 }}>{t.columnMapping}</h3>
            {needsMapping ? (
              <p style={{ color: "var(--bad-text)", marginTop: 0 }}>
                {t.missingCols}: <span className="ltr-code">{missing.join(", ")}</span>. {t.missingColsHint}
              </p>
            ) : (
              <p style={{ color: "var(--ok-text)", marginTop: 0 }}>{t.allColsFound}</p>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 12 }}>
              {EXPECTED_COLUMNS.map((key) => (
                <label key={key} style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 14 }}>
                  <span className="ltr-code" style={{ color: mapping[key] < 0 ? "var(--bad-text)" : "var(--muted)", fontWeight: 600 }}>
                    {key}
                  </span>
                  <select
                    value={mapping[key]}
                    onChange={(e) => setMapping({ ...mapping, [key]: Number(e.target.value) })}
                    className={`select-input ${mapping[key] < 0 ? "error" : ""}`}
                  >
                    <option value={-1}>{t.notMapped}</option>
                    {table.headers.map((h, i) => (
                      <option key={i} value={i}>
                        {h || `(${t.columnFallback} ${i + 1}, ${t.noHeader})`}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          </section>
        )}

        {result && (
          <section className="panel">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 18 }}>{t.resultTitle}</h3>
                <p style={{ margin: "6px 0 0", fontSize: 15 }}>
                  <span style={{ color: "var(--ok-text)", fontWeight: 600 }}>{t.rowsRead(result.rows.length)}</span>
                  {" · "}
                  <span style={{ color: result.errors.length ? "var(--bad-text)" : "var(--muted)" }}>
                    {t.rowsFailed(result.errors.length)}
                  </span>
                </p>
              </div>

              {result.rows.length > 0 && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onRosterReady(result.rows, fileName || "Uploaded roster")}
                >
                  {t.continueToCheck} {lang === "ar" ? "←" : "→"}
                </button>
              )}
            </div>

            {result.errors.length > 0 && (
              <div style={{ overflowX: "auto", marginTop: 14 }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{t.line}</th>
                      <th>{t.reason}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.errors.map((e) => (
                      <tr key={e.line}>
                        <td className="ltr-code" style={{ color: "var(--bad-text)", fontWeight: 700 }}>
                          {e.line}
                        </td>
                        <td style={{ whiteSpace: "normal" }}>{e.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {table && (
          <section className="panel">
            <h3 style={{ marginTop: 0, marginBottom: 12, fontSize: 18 }}>
              {t.previewTitle} ({t.previewCount(Math.min(20, table.rows.length), table.rows.length)})
            </h3>
            <div style={{ overflowX: "auto" }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    {table.headers.map((h, i) => (
                      <th key={i}>{h || `(${t.columnFallback} ${i + 1})`}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.slice(0, 20).map((r, ri) => (
                    <tr key={ri}>
                      <td className="ltr-code" style={{ color: "var(--muted)" }}>
                        {ri + 2}
                      </td>
                      {r.map((c, ci) => (
                        <td key={ci} className="ltr-code">
                          {c}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </section>
  );
}
