"use client";

import { useMemo, useState } from "react";
import config from "../../rules.config.json";
import * as XLSX from "xlsx";
import { buildWorkbook, type RosterRow } from "../import/parse";
import { applySwap, runRules, suggestSwaps, type Flag, type SwapCandidate } from "../rules";

const C = {
  bg: "#0f1115",
  panel: "#171a21",
  border: "#2a2f3a",
  text: "#e6e6e6",
  muted: "#8b93a3",
  accent: "#3b82f6",
  okBg: "#14532d",
  ok: "#22c55e",
  badBg: "#7f1d1d",
  bad: "#ef4444",
};

const SHIFT_ORDER = Object.keys(config.shifts);
const RULE_IDS = Object.keys(config.rules);
const cellKey = (date: string, shift: string, position: string) => `${date}|${shift}|${position}`;
const flagCell = (f: Flag) => cellKey(f.date, f.shift, f.position);
const sameFlag = (a: Flag, b: Flag) =>
  a.ruleId === b.ruleId && a.staff_id === b.staff_id && a.date === b.date && a.shift === b.shift && a.position === b.position;

function sortFlags(flags: Flag[]): Flag[] {
  return [...flags].sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      SHIFT_ORDER.indexOf(a.shift) - SHIFT_ORDER.indexOf(b.shift) ||
      a.position.localeCompare(b.position) ||
      a.ruleId.localeCompare(b.ruleId),
  );
}

const btn: React.CSSProperties = {
  background: C.bg,
  color: C.text,
  border: `1px solid ${C.border}`,
  borderRadius: 6,
  padding: "6px 12px",
  cursor: "pointer",
  fontSize: 14,
};

export default function ConflictBoard({ rows: initialRows }: { rows: RosterRow[] }) {
  // history[last] = current roster (what-if). Index 0 = imported roster.
  const [history, setHistory] = useState<RosterRow[][]>([initialRows]);
  const rows = history[history.length - 1];
  const [selected, setSelected] = useState<Flag | null>(null);
  const [ruleFilter, setRuleFilter] = useState("");
  const [posFilter, setPosFilter] = useState("");

  const flags = useMemo(() => sortFlags(runRules(rows, config)), [rows]);
  const uncovered = flags.filter((f) => f.ruleId === "R05").length;
  const conflicts = flags.length - uncovered;

  const dates = useMemo(() => [...new Set(rows.map((r) => r.date))].sort(), [rows]);
  const flagsByCell = useMemo(() => {
    const m = new Map<string, Flag[]>();
    for (const f of flags) m.set(flagCell(f), [...(m.get(flagCell(f)) ?? []), f]);
    return m;
  }, [flags]);
  const staffByCell = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const r of rows) {
      const k = cellKey(r.date, r.shift, r.position);
      m.set(k, [...(m.get(k) ?? []), r.name]);
    }
    return m;
  }, [rows]);

  const visible = flags.filter((f) => (!ruleFilter || f.ruleId === ruleFilter) && (!posFilter || f.position === posFilter));

  const candidates: SwapCandidate[] = useMemo(() => (selected ? suggestSwaps(rows, selected, config) : []), [rows, selected]);

  function open(cellFlags: Flag[] | undefined) {
    if (cellFlags && cellFlags.length) setSelected(cellFlags[0]);
  }

  function apply(c: SwapCandidate) {
    if (!selected) return;
    const mine = rows.filter((r) => r.staff_id === c.staff_id);
    const qualifications = mine.length ? mine[mine.length - 1].qualifications : [];
    const next = applySwap(rows, selected, { staff_id: c.staff_id, name: c.name, qualifications }, config);
    setHistory([...history, next]);
    setSelected(null);
  }
  const undo = () => setHistory((h) => (h.length > 1 ? h.slice(0, -1) : h));

  const exportXlsx = () => XLSX.writeFile(buildWorkbook(rows), "rostr-demo-fixed.xlsx");

  const selectedCellFlags = selected ? (flagsByCell.get(flagCell(selected)) ?? []) : [];

  return (
    <section style={{ marginTop: 24 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 12 }}>
        <h2 style={{ margin: 0, fontSize: 22 }} data-testid="summary">
          {conflicts} conflicts, {uncovered} uncovered shifts
        </h2>
        {history.length > 1 && <span style={{ color: C.accent }}>What-if mode: {history.length - 1} swap(s) applied, not saved</span>}
        <button style={{ ...btn, opacity: history.length > 1 ? 1 : 0.4, cursor: history.length > 1 ? "pointer" : "default" }} disabled={history.length <= 1} onClick={undo}>
          Undo
        </button>
        <button style={{ ...btn, background: C.accent, borderColor: C.accent, color: "#fff" }} onClick={exportXlsx}>
          Export to Excel (.xlsx)
        </button>
      </div>

      <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
        {/* Grid */}
        <div style={{ flex: "3 1 560px", minWidth: 0, overflowX: "auto", background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10 }}>
          <table style={{ borderCollapse: "collapse", fontSize: 12, width: "100%" }}>
            <thead>
              <tr>
                <th style={{ ...th, position: "sticky", left: 0, background: C.panel }}>Shift / Position</th>
                {dates.map((d) => (
                  <th key={d} style={th}>{d.slice(5)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SHIFT_ORDER.map((s) =>
                config.positions.map((p, pi) => (
                  <tr key={s + p}>
                    <td style={{ ...td, position: "sticky", left: 0, background: C.panel, whiteSpace: "nowrap", borderTop: pi === 0 ? `2px solid ${C.border}` : undefined }}>
                      <b>{s}</b> · {p}
                    </td>
                    {dates.map((d) => {
                      const k = cellKey(d, s, p);
                      const cf = flagsByCell.get(k);
                      const names = staffByCell.get(k) ?? [];
                      const bad = !!cf?.length;
                      const isSel = selected && flagCell(selected) === k;
                      return (
                        <td
                          key={d}
                          data-cell={k}
                          data-status={bad ? "red" : "green"}
                          title={cf?.map((f) => `${f.ruleId}: ${f.reason}`).join("\n") ?? names.join(", ")}
                          onClick={() => bad && open(cf)}
                          style={{
                            ...td,
                            background: bad ? C.badBg : C.okBg,
                            color: bad ? "#fecaca" : "#bbf7d0",
                            cursor: bad ? "pointer" : "default",
                            outline: isSel ? `2px solid ${C.accent}` : undefined,
                            borderTop: pi === 0 ? `2px solid ${C.border}` : undefined,
                            minWidth: 90,
                          }}
                        >
                          {names.length ? names.join(", ") : bad ? "UNCOVERED" : "—"}
                        </td>
                      );
                    })}
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>

        {/* Side panel */}
        <aside style={{ flex: "1 1 300px", background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, padding: 12, maxHeight: 640, overflowY: "auto" }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
            <select aria-label="Filter by rule" value={ruleFilter} onChange={(e) => setRuleFilter(e.target.value)} style={sel}>
              <option value="">All rules</option>
              {RULE_IDS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            <select aria-label="Filter by position" value={posFilter} onChange={(e) => setPosFilter(e.target.value)} style={{ ...sel, flex: 1 }}>
              <option value="">All positions</option>
              {config.positions.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div style={{ color: C.muted, fontSize: 13, marginBottom: 8 }}>
            {visible.length} of {flags.length} flags
          </div>
          {visible.length === 0 && <div style={{ color: C.ok }}>No flags to show.</div>}
          {visible.map((f, i) => (
            <div
              key={i}
              onClick={() => setSelected(f)}
              style={{ border: `1px solid ${selected && sameFlag(selected, f) ? C.accent : C.border}`, borderRadius: 8, padding: 8, marginBottom: 8, cursor: "pointer", fontSize: 13 }}
            >
              <div>
                <b style={{ color: C.bad }}>{f.ruleId}</b> · {f.name ?? "Nobody assigned"} · {f.position}
              </div>
              <div style={{ color: C.muted }}>{f.date} · shift {f.shift}</div>
              <div>{f.reason}</div>
            </div>
          ))}
        </aside>
      </div>

      {/* Swap modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Find a swap"
          onClick={() => setSelected(null)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 10 }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20, width: "min(640px, 100%)", maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0 }}>Find a swap</h3>
              <button style={btn} onClick={() => setSelected(null)}>Close</button>
            </div>
            {selectedCellFlags.length > 1 && (
              <div style={{ marginTop: 10, display: "flex", gap: 6, flexWrap: "wrap" }}>
                {selectedCellFlags.map((f, i) => (
                  <button key={i} style={{ ...btn, borderColor: sameFlag(f, selected) ? C.accent : C.border }} onClick={() => setSelected(f)}>
                    {f.ruleId} · {f.name ?? "Nobody"}
                  </button>
                ))}
              </div>
            )}
            <p style={{ margin: "12px 0" }}>
              <b style={{ color: C.bad }}>{selected.ruleId}</b> · {selected.name ?? "Nobody assigned"} · {selected.position} · {selected.date} · shift {selected.shift}
              <br />
              <span style={{ color: C.muted }}>{selected.reason}</span>
            </p>
            {candidates.length === 0 ? (
              <div style={{ border: `1px solid ${C.bad}`, color: "#fecaca", borderRadius: 8, padding: 12 }}>
                No safe swap exists for this shift. Every other person would break at least one rule. The final call is yours.
              </div>
            ) : (
              candidates.map((c, i) => (
                <div key={c.staff_id} style={{ display: "flex", alignItems: "center", gap: 12, border: `1px solid ${C.border}`, borderRadius: 8, padding: 10, marginBottom: 8 }}>
                  <div style={{ color: C.muted, width: 18 }}>{i + 1}</div>
                  <div style={{ flex: 1, fontSize: 14 }}>
                    <b>{c.name}</b> <span style={{ color: C.muted }}>({c.staff_id})</span>
                    <div style={{ color: C.muted }}>{c.reason}</div>
                  </div>
                  <button style={{ ...btn, background: C.accent, borderColor: C.accent, color: "#fff" }} onClick={() => apply(c)}>
                    Apply
                  </button>
                </div>
              ))
            )}
            <div style={{ color: C.muted, fontSize: 12, marginTop: 8 }}>What-if only. Nothing is published. You can undo after applying.</div>
          </div>
        </div>
      )}
    </section>
  );
}

const th: React.CSSProperties = { padding: "6px 8px", textAlign: "left", color: C.muted, borderBottom: `1px solid ${C.border}`, whiteSpace: "nowrap" };
const td: React.CSSProperties = { padding: "4px 8px", border: `1px solid ${C.bg}`, verticalAlign: "top" };
const sel: React.CSSProperties = { background: C.bg, color: C.text, border: `1px solid ${C.border}`, borderRadius: 6, padding: 6 };
