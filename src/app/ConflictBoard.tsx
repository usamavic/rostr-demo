"use client";

import { useMemo, useState } from "react";
import * as XLSX from "xlsx";
import config from "../../rules.config.json";
import { buildWorkbook, type RosterRow } from "../import/parse";
import {
  analyzeSwaps,
  REST_LOOKUP_HOURS,
  runRules,
  type Flag,
  type SwapAnalysis,
  type SwapCandidate,
  type SwapLogEntry,
} from "../rules";
import {
  formatBlockingReason,
  formatFlagMath,
  posLabel,
  ruleTitle,
  shiftLabel,
  STRINGS,
  type Lang,
} from "./i18n";
import type { Step } from "./RostrApp";

const SHIFT_ORDER = Object.keys(config.shifts) as Array<keyof typeof config.shifts>;
const RULE_IDS = Object.keys(config.rules);

const cellKey = (date: string, shift: string, position: string) => `${date}|${shift}|${position}`;
const flagCell = (f: Flag) => cellKey(f.date, f.shift, f.position);
const sameFlag = (a: Flag, b: Flag) =>
  a.ruleId === b.ruleId &&
  a.staff_id === b.staff_id &&
  a.date === b.date &&
  a.shift === b.shift &&
  a.position === b.position;

function sortFlags(flags: Flag[]): Flag[] {
  return [...flags].sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      SHIFT_ORDER.indexOf(a.shift as keyof typeof config.shifts) -
        SHIFT_ORDER.indexOf(b.shift as keyof typeof config.shifts) ||
      a.position.localeCompare(b.position) ||
      a.ruleId.localeCompare(b.ruleId),
  );
}

interface ConflictBoardProps {
  lang: Lang;
  mode: "check" | "fix";
  rows: RosterRow[];
  swapLog: SwapLogEntry[];
  sourceName: string;
  selectedFlag: Flag | null;
  onSelectFlag: (flag: Flag | null) => void;
  onApplySwap: (
    target: Flag,
    staff: { staff_id: string; name: string; qualifications: string[] },
  ) => void;
  onUndo: () => void;
  onFixFlag: (flag: Flag) => void;
  onGoToStep: (step: Step) => void;
}

export default function ConflictBoard({
  lang,
  mode,
  rows,
  swapLog,
  sourceName,
  selectedFlag,
  onSelectFlag,
  onApplySwap,
  onUndo,
  onFixFlag,
  onGoToStep,
}: ConflictBoardProps) {
  const swapsApplied = swapLog.length;
  const [ruleFilter, setRuleFilter] = useState("");
  const [posFilter, setPosFilter] = useState("");
  const [mobileFlagsOpen, setMobileFlagsOpen] = useState(false);

  const t = STRINGS[lang].board;
  const arrowForward = lang === "ar" ? "←" : "→";
  const arrowBack = lang === "ar" ? "→" : "←";

  const flags = useMemo(() => sortFlags(runRules(rows, config)), [rows]);
  const uncovered = flags.filter((f) => f.ruleId === "R05").length;
  const conflicts = flags.length - uncovered;
  const staffAffected = useMemo(
    () => new Set(flags.map((f) => f.staff_id).filter((id): id is string => Boolean(id))).size,
    [flags],
  );
  const rulesChecked = RULE_IDS.length;

  const dates = useMemo(() => [...new Set(rows.map((r) => r.date))].sort(), [rows]);

  const flagsByCell = useMemo(() => {
    const m = new Map<string, Flag[]>();
    for (const f of flags) {
      const k = flagCell(f);
      m.set(k, [...(m.get(k) ?? []), f]);
    }
    return m;
  }, [flags]);

  const staffByCell = useMemo(() => {
    const m = new Map<string, RosterRow[]>();
    for (const r of rows) {
      const k = cellKey(r.date, r.shift, r.position);
      m.set(k, [...(m.get(k) ?? []), r]);
    }
    return m;
  }, [rows]);

  const visible = flags.filter(
    (f) => (!ruleFilter || f.ruleId === ruleFilter) && (!posFilter || f.position === posFilter),
  );

  // Ensure selectedFlag still exists in current flags (e.g. after undo/apply)
  const activeFlag = useMemo(() => {
    if (!selectedFlag) return null;
    return flags.find((f) => sameFlag(f, selectedFlag)) ?? null;
  }, [flags, selectedFlag]);

  const swapAnalysis: SwapAnalysis | null = useMemo(
    () => (mode === "fix" && activeFlag ? analyzeSwaps(rows, activeFlag, config) : null),
    [mode, rows, activeFlag],
  );
  const candidates: SwapCandidate[] = swapAnalysis?.candidates ?? [];
  const blockingReasons = swapAnalysis?.blockingReasons ?? [];

  const selectedCellFlags = activeFlag ? (flagsByCell.get(flagCell(activeFlag)) ?? []) : [];

  function openCell(cellFlags: Flag[] | undefined) {
    if (cellFlags && cellFlags.length) {
      onSelectFlag(cellFlags[0]);
    }
  }

  function apply(c: SwapCandidate) {
    if (!activeFlag) return;
    const mine = rows.filter((r) => r.staff_id === c.staff_id);
    const qualifications = mine.length ? mine[mine.length - 1].qualifications : [];
    onApplySwap(activeFlag, { staff_id: c.staff_id, name: c.name, qualifications });
    onSelectFlag(null);
  }

  const exportXlsx = () => XLSX.writeFile(buildWorkbook(rows), "rostr-demo-fixed.xlsx");

  function renderFlagListContent(closeDrawerOnSelect: boolean) {
    return (
      <>
        <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
          <select
            aria-label={t.filterByRule}
            value={ruleFilter}
            onChange={(e) => setRuleFilter(e.target.value)}
            className="select-input"
            style={{ flex: "1 1 130px" }}
          >
            <option value="">{t.allRules}</option>
            {RULE_IDS.map((r) => (
              <option key={r} value={r}>
                {r} — {ruleTitle(lang, r)}
              </option>
            ))}
          </select>
          <select
            aria-label={t.filterByPosition}
            value={posFilter}
            onChange={(e) => setPosFilter(e.target.value)}
            className="select-input"
            style={{ flex: "1 1 140px" }}
          >
            <option value="">{t.allPositions}</option>
            {config.positions.map((p) => (
              <option key={p} value={p}>
                {posLabel(lang, p)}
              </option>
            ))}
          </select>
        </div>

        <div style={{ color: "var(--muted)", fontSize: 13, marginBottom: 10 }}>
          {t.flagsCount(visible.length, flags.length)}
        </div>

        {visible.length === 0 && (
          <div
            style={{
              color: "var(--ok-text)",
              background: "var(--ok-bg)",
              border: "1px solid var(--ok-border)",
              borderRadius: 8,
              padding: 12,
              fontSize: 14,
            }}
          >
            ✓ {t.noFlags}
          </div>
        )}

        {visible.map((f, i) => {
          const isUncov = f.ruleId === "R05";
          const isSelected = activeFlag && sameFlag(activeFlag, f);
          const shiftInfo = config.shifts[f.shift as keyof typeof config.shifts];
          return (
            <div
              key={`${f.ruleId}-${f.date}-${f.shift}-${f.position}-${f.staff_id ?? "none"}-${i}`}
              role="button"
              tabIndex={0}
              onClick={() => {
                onSelectFlag(f);
                if (closeDrawerOnSelect) setMobileFlagsOpen(false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectFlag(f);
                  if (closeDrawerOnSelect) setMobileFlagsOpen(false);
                }
              }}
              className={`flag-card ${isSelected ? "selected" : ""}`}
            >
              <div className="flag-card-head">
                <span className={`cell-badge ${isUncov ? "uncovered" : "conflict"}`}>
                  {isUncov ? "✕" : "!"}
                </span>
                <span className="ltr-code" style={{ color: isUncov ? "var(--uncov-text)" : "var(--bad-text)" }}>
                  {f.ruleId}
                </span>
                <span>
                  {f.name ? (
                    <>
                      {f.name}{" "}
                      {f.staff_id && (
                        <span className="ltr-code" style={{ color: "var(--muted)", fontWeight: 500 }}>
                          ({f.staff_id})
                        </span>
                      )}
                    </>
                  ) : (
                    t.nobodyAssigned
                  )}
                </span>
              </div>

              <div className="flag-card-meta">
                <span>{posLabel(lang, f.position)}</span>
                {" · "}
                <span className="ltr-code">{f.date}</span>
                {" · "}
                <span>{t.shiftLabel} </span>
                <span className="ltr-code">
                  {f.shift} ({shiftInfo.start}–{shiftInfo.end})
                </span>
              </div>

              <div className="flag-card-reason">
                {formatFlagMath(lang, f)}
              </div>
            </div>
          );
        })}
      </>
    );
  }

  return (
    <section aria-label={mode === "check" ? t.checkTitle : t.fixTitle}>
      {/* Step Header */}
      <div className="section-header">
        <div>
          <h2 className="section-title">{mode === "check" ? t.checkTitle : t.fixTitle}</h2>
          <p className="section-subtitle">
            {mode === "check" ? t.checkSubtitle : t.fixSubtitle}
            {sourceName && (
              <>
                {" · "}
                <span className="ltr-code" style={{ color: "var(--text)", fontWeight: 600 }}>
                  {sourceName}
                </span>
              </>
            )}
          </p>
        </div>

        <div className="action-bar-group">
          {mode === "check" ? (
            <>
              <button type="button" className="btn" onClick={() => onGoToStep(1)}>
                {arrowBack} {t.backToImport}
              </button>
              <button type="button" className="btn btn-primary" onClick={() => onGoToStep(3)}>
                {t.proceedToFix} {arrowForward}
              </button>
            </>
          ) : (
            <button type="button" className="btn" onClick={() => onGoToStep(2)}>
              {arrowBack} {t.backToCheck}
            </button>
          )}
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="summary-grid" data-testid="summary">
        <div className={`summary-card ${conflicts > 0 ? "alert" : "ok"}`}>
          <div className="summary-value ltr-code" style={{ color: conflicts > 0 ? "var(--bad-text)" : "var(--ok-text)" }}>
            {conflicts}
          </div>
          <div className="summary-label">{t.cards.conflicts}</div>
          <div className="summary-desc">{t.cards.conflictsDesc}</div>
        </div>

        <div className={`summary-card ${uncovered > 0 ? "uncov-alert" : "ok"}`}>
          <div className="summary-value ltr-code" style={{ color: uncovered > 0 ? "var(--uncov-text)" : "var(--ok-text)" }}>
            {uncovered}
          </div>
          <div className="summary-label">{t.cards.uncovered}</div>
          <div className="summary-desc">{t.cards.uncoveredDesc}</div>
        </div>

        <div className={`summary-card ${staffAffected > 0 ? "alert" : "ok"}`}>
          <div className="summary-value ltr-code" style={{ color: staffAffected > 0 ? "var(--text)" : "var(--ok-text)" }}>
            {staffAffected}
          </div>
          <div className="summary-label">{t.cards.staffAffected}</div>
          <div className="summary-desc">{t.cards.staffAffectedDesc}</div>
        </div>

        <div className="summary-card">
          <div className="summary-value ltr-code" style={{ color: "var(--accent)" }}>
            {rulesChecked}
          </div>
          <div className="summary-label">{t.cards.rulesChecked}</div>
          <div className="summary-desc">{t.cards.rulesCheckedDesc}</div>
        </div>
      </div>

      {/* Step 3 Action Bar (What-if, Undo, Export) + Applied Swaps Session Log */}
      {mode === "fix" && (
        <>
          <div className="action-bar">
            <div className="action-bar-group">
              {flags.length === 0 ? (
                <span className="status-pill clear">
                  <span>✓</span>
                  <span>{t.allClearBanner}</span>
                </span>
              ) : swapsApplied > 0 ? (
                <span className="status-pill whatif">{t.whatIfMode(swapsApplied)}</span>
              ) : (
                <span style={{ color: "var(--muted)", fontSize: 14 }}>{t.clickCellHint}</span>
              )}
            </div>

            <div className="action-bar-group">
              <button type="button" className="btn" disabled={swapsApplied === 0} onClick={onUndo}>
                {t.undo}
              </button>
              <button type="button" className="btn btn-primary" onClick={exportXlsx}>
                {t.exportXlsx}
              </button>
            </div>
          </div>

          {swapLog.length > 0 && (
            <div className="swap-log-panel" aria-label={t.swapLogTitle(swapLog.length)}>
              <div className="swap-log-header">
                <strong style={{ fontSize: 14 }}>{t.swapLogTitle(swapLog.length)}</strong>
                <button type="button" className="btn btn-sm" onClick={onUndo}>
                  {t.undoLastSwap}
                </button>
              </div>
              <ul className="swap-log-list">
                {swapLog.map((entry, idx) => {
                  const replacedLabel = entry.replacedStaffName
                    ? `${entry.replacedStaffName} (${entry.replacedStaffId})`
                    : null;
                  const replacementLabel = `${entry.replacementStaffName} (${entry.replacementStaffId})`;
                  return (
                    <li key={entry.id} className="swap-log-item">
                      <span className="swap-log-num ltr-code">{idx + 1}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>
                          {t.swapLogReplaced(replacementLabel, replacedLabel)}
                        </div>
                        <div style={{ color: "var(--muted)", fontSize: 13 }}>
                          {posLabel(lang, entry.position)} · <span className="ltr-code">{entry.date}</span> ·{" "}
                          {t.shiftLabel} <span className="ltr-code">{entry.shift}</span>
                        </div>
                      </div>
                      <span className="fit-pill ok ltr-code">{t.swapLogResolved(entry.ruleResolved)}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </>
      )}

      {/* Colour & Icon Legend */}
      <div className="legend-bar" aria-label={t.legend.title}>
        <div className="legend-items">
          <span style={{ color: "var(--muted)", fontSize: 13, fontWeight: 700 }}>{t.legend.title}:</span>
          <span className="legend-item">
            <span className="status-badge ok" aria-hidden="true">✓</span>
            <strong>{t.legend.ok}</strong>
            <span style={{ color: "var(--muted)" }}>— {t.legend.okDesc}</span>
          </span>
          <span className="legend-item">
            <span className="status-badge conflict" aria-hidden="true">!</span>
            <strong>{t.legend.conflict}</strong>
            <span style={{ color: "var(--muted)" }}>— {t.legend.conflictDesc}</span>
          </span>
          <span className="legend-item">
            <span className="status-badge uncovered" aria-hidden="true">✕</span>
            <strong>{t.legend.uncovered}</strong>
            <span style={{ color: "var(--muted)" }}>— {t.legend.uncoveredDesc}</span>
          </span>
        </div>
        {mode === "check" && (
          <span style={{ color: "var(--muted)", fontSize: 13 }}>{t.clickCellHint}</span>
        )}
      </div>

      {/* Mobile button to open Flags & Filters bottom sheet */}
      <button
        type="button"
        className="btn mobile-flags-trigger"
        onClick={() => setMobileFlagsOpen(true)}
      >
        <span>{t.openFlagsDrawer(flags.length)}</span>
      </button>

      {/* Main Grid + Desktop Side Panel */}
      <div className="board-layout">
        <div className="grid-wrap">
          <table className="roster-table">
            <thead>
              <tr>
                <th className="sticky-col">{t.shiftPositionCol}</th>
                {dates.map((d) => (
                  <th key={d} className="ltr-code">
                    {d.slice(5)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SHIFT_ORDER.map((s) => {
                const shiftInfo = config.shifts[s];
                return config.positions.map((p, pi) => (
                  <tr key={s + p} className={pi === 0 ? "shift-divider" : undefined}>
                    <td className="sticky-col">
                      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                        <div style={{ fontWeight: 700, fontSize: 13 }}>
                          <span className="ltr-code" style={{ color: "var(--accent)" }}>
                            {s}
                          </span>{" "}
                          · {posLabel(lang, p)}
                        </div>
                        <div style={{ color: "var(--muted)", fontSize: 11 }}>
                          {shiftLabel(lang, s)}{" "}
                          <span className="ltr-code">
                            {shiftInfo.start}–{shiftInfo.end}
                          </span>
                        </div>
                      </div>
                    </td>

                    {dates.map((d) => {
                      const k = cellKey(d, s, p);
                      const cf = flagsByCell.get(k);
                      const assigned = staffByCell.get(k) ?? [];
                      const isUncov = !!cf?.some((f) => f.ruleId === "R05");
                      const isConflict = !!cf?.length && !isUncov;
                      const statusClass = isUncov ? "uncovered" : isConflict ? "conflict" : "ok";
                      const badge = isUncov ? "✕" : isConflict ? "!" : "✓";
                      const isSel = activeFlag && flagCell(activeFlag) === k;
                      const ruleTags = cf ? [...new Set(cf.map((f) => f.ruleId))].join(", ") : "";

                      return (
                        <td
                          key={d}
                          data-cell={k}
                          data-status={isUncov ? "uncovered" : isConflict ? "red" : "green"}
                          title={
                            cf?.map((f) => `${f.ruleId}: ${f.reason}`).join("\n") ??
                            assigned.map((r) => `${r.name} (${r.staff_id})`).join(", ")
                          }
                          onClick={() => cf?.length && openCell(cf)}
                          className={`cell-status ${statusClass} ${isSel ? "selected" : ""}`}
                        >
                          <div className="cell-inner">
                            <span className={`cell-badge ${statusClass}`} aria-hidden="true">
                              {badge}
                            </span>
                            <div className="cell-text">
                              <span>
                                {assigned.length
                                  ? assigned.map((r) => r.name).join(", ")
                                  : isUncov
                                    ? t.uncoveredCell
                                    : "—"}
                              </span>
                              {ruleTags && <span className="cell-rule-tag ltr-code">{ruleTags}</span>}
                            </div>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ));
              })}
            </tbody>
          </table>
        </div>

        {/* Desktop Flags Side Panel */}
        <aside className="flags-aside desktop-only" aria-label={t.flagsPanelTitle}>
          <h3 style={{ margin: "0 0 12px", fontSize: 17 }}>{t.flagsPanelTitle}</h3>
          {renderFlagListContent(false)}
        </aside>
      </div>

      {/* Mobile Flags Bottom Sheet */}
      {mobileFlagsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.flagsPanelTitle}
          className="sheet-backdrop"
          onClick={() => setMobileFlagsOpen(false)}
        >
          <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" aria-hidden="true" />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <h3 style={{ margin: 0, fontSize: 18 }}>{t.flagsPanelTitle}</h3>
              <button type="button" className="btn" onClick={() => setMobileFlagsOpen(false)}>
                {t.close}
              </button>
            </div>
            {renderFlagListContent(true)}
          </div>
        </div>
      )}

      {/* Flag Inspection (Step 2) / Swap Panel (Step 3) Modal & Mobile Bottom Sheet */}
      {activeFlag && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={mode === "fix" ? t.findSwap : activeFlag.ruleId}
          className="sheet-backdrop"
          onClick={() => onSelectFlag(null)}
        >
          <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" aria-hidden="true" />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
              <h3 style={{ margin: 0, fontSize: 19 }}>
                {mode === "fix" ? t.findSwap : `${activeFlag.ruleId} — ${ruleTitle(lang, activeFlag.ruleId)}`}
              </h3>
              <button type="button" className="btn" onClick={() => onSelectFlag(null)}>
                {t.close}
              </button>
            </div>

            {selectedCellFlags.length > 1 && (
              <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
                {selectedCellFlags.map((f, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`btn ${sameFlag(f, activeFlag) ? "btn-primary" : ""}`}
                    onClick={() => onSelectFlag(f)}
                  >
                    <span className="ltr-code">{f.ruleId}</span> · {f.name ?? t.nobodyAssigned}
                  </button>
                ))}
              </div>
            )}

            <div
              className={`flag-detail-header ${activeFlag.ruleId === "R05" ? "uncovered" : "conflict"}`}
              data-testid="flag-details-header"
            >
              <div className="flag-detail-rule-row">
                <span className={`status-badge ${activeFlag.ruleId === "R05" ? "uncovered" : "conflict"}`}>
                  {activeFlag.ruleId === "R05" ? "✕" : "!"}
                </span>
                <span
                  className="ltr-code"
                  style={{
                    fontWeight: 800,
                    color: activeFlag.ruleId === "R05" ? "var(--uncov-text)" : "var(--bad-text)",
                  }}
                >
                  {activeFlag.ruleId}
                </span>
                <span style={{ fontWeight: 700 }}>{ruleTitle(lang, activeFlag.ruleId)}</span>
              </div>

              <div className="flag-detail-grid">
                <div>
                  <div className="flag-detail-label">{t.affectedPersonLabel}</div>
                  <div className="flag-detail-value">
                    {activeFlag.name ? (
                      <>
                        {activeFlag.name}{" "}
                        {activeFlag.staff_id && (
                          <span className="ltr-code" style={{ color: "var(--muted)", fontWeight: 500 }}>
                            ({activeFlag.staff_id})
                          </span>
                        )}
                      </>
                    ) : (
                      t.nobodyAssigned
                    )}
                  </div>
                </div>

                <div>
                  <div className="flag-detail-label">{t.positionLabel}</div>
                  <div className="flag-detail-value">{posLabel(lang, activeFlag.position)}</div>
                </div>

                <div>
                  <div className="flag-detail-label">{t.dateShiftLabel}</div>
                  <div className="flag-detail-value">
                    <span className="ltr-code">{activeFlag.date}</span> · {shiftLabel(lang, activeFlag.shift)}{" "}
                    <span className="ltr-code">
                      ({activeFlag.shift}{" "}
                      {config.shifts[activeFlag.shift as keyof typeof config.shifts].start}–
                      {config.shifts[activeFlag.shift as keyof typeof config.shifts].end})
                    </span>
                  </div>
                </div>
              </div>

              <div className="flag-detail-math">
                <div className="flag-detail-label">{t.ruleMathLabel}</div>
                <div style={{ fontSize: 14, marginTop: 2 }}>{formatFlagMath(lang, activeFlag)}</div>
              </div>
            </div>

            {mode === "check" ? (
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, flexWrap: "wrap" }}>
                <button type="button" className="btn btn-primary" onClick={() => onFixFlag(activeFlag)}>
                  {t.fixInStep3} {arrowForward}
                </button>
              </div>
            ) : (
              <>
                {candidates.length === 0 ? (
                  <div className="no-safe-swap-box" data-testid="no-safe-swap">
                    <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{t.noSafeSwapTitle}</div>
                    <div style={{ fontSize: 14, opacity: 0.92 }}>{t.noSafeSwapSub}</div>
                    {blockingReasons.length > 0 && (
                      <div style={{ marginTop: 12 }}>
                        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6 }}>{t.blockingReasonsTitle}</div>
                        <ul className="blocking-reasons-list">
                          {blockingReasons.map((b) => (
                            <li key={b.code}>
                              {formatBlockingReason(lang, b, activeFlag.position, config)}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "var(--muted)", marginBottom: 8 }}>
                      {t.safeSwapsHeading(candidates.length)}
                    </div>
                    {candidates.map((c, i) => (
                      <div key={c.staff_id} className="swap-candidate">
                        <span className="swap-rank ltr-code">{i + 1}</span>
                        <div style={{ flex: 1, minWidth: 0, fontSize: 14 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                            <span style={{ fontWeight: 700 }}>
                              {c.name}{" "}
                              <span className="ltr-code" style={{ color: "var(--muted)", fontWeight: 500 }}>
                                ({c.staff_id})
                              </span>
                            </span>
                            <span className="zero-problems-badge">✓ {t.zeroNewProblems}</span>
                          </div>
                          <div className="fit-pills">
                            <span className={`fit-pill ${c.samePosition ? "primary" : ""}`}>
                              {c.samePosition ? t.samePositionFit : t.crossTrainedFit(posLabel(lang, c.position))}
                            </span>
                            <span className="fit-pill ok">✓ {t.qualifiedFit}</span>
                            <span className="fit-pill">
                              {t.restAvailable(c.restHours, REST_LOOKUP_HOURS)}
                            </span>
                          </div>
                        </div>
                        <button type="button" className="btn btn-primary" onClick={() => apply(c)}>
                          {t.apply}
                        </button>
                      </div>
                    ))}
                  </>
                )}
                <div style={{ color: "var(--muted)", fontSize: 13, marginTop: 10 }}>{t.whatIfNote}</div>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
