"use client";

import { useEffect, useState } from "react";
import type { RosterRow } from "../import/parse";
import {
  applySwapToSession,
  createSwapSession,
  undoLastSwap,
  type Flag,
  type SwapSessionState,
} from "../rules";
import config from "../../rules.config.json";
import ConflictBoard from "./ConflictBoard";
import ImportScreen from "./ImportScreen";
import { STRINGS, type Lang } from "./i18n";

export type Step = 1 | 2 | 3;

export default function RostrApp() {
  const [lang, setLang] = useState<Lang>("en");
  const [step, setStep] = useState<Step>(1);
  const [visitedStep3, setVisitedStep3] = useState(false);

  // session.history[0] = imported roster, session.history[last] = current what-if roster
  const [session, setSession] = useState<SwapSessionState>({ history: [], swapLog: [] });
  const [sourceName, setSourceName] = useState("");
  const [selectedFlag, setSelectedFlag] = useState<Flag | null>(null);

  const t = STRINGS[lang];
  const hasRoster = session.history.length > 0 && session.history[0].length > 0;
  const currentRows = session.history[session.history.length - 1] ?? [];

  useEffect(() => {
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [lang]);

  function handleRosterReady(rows: RosterRow[], name: string) {
    setSession(createSwapSession(rows));
    setSourceName(name);
    setSelectedFlag(null);
    setVisitedStep3(false);
    setStep(2);
  }

  function goToStep(next: Step) {
    if (next > 1 && !hasRoster) return;
    if (next === 3) setVisitedStep3(true);
    setStep(next);
  }

  function handleApplySwap(
    target: Flag,
    staff: { staff_id: string; name: string; qualifications: string[] },
  ) {
    setSession((prev) => applySwapToSession(prev, target, staff, config));
  }

  function handleUndo() {
    setSession((prev) => undoLastSwap(prev));
  }

  function handleFixFlag(flag: Flag) {
    setSelectedFlag(flag);
    setVisitedStep3(true);
    setStep(3);
  }

  const steps: { id: Step; label: string; completed: boolean; disabled: boolean }[] = [
    { id: 1, label: t.steps.import, completed: hasRoster && step > 1, disabled: false },
    { id: 2, label: t.steps.check, completed: hasRoster && (step > 2 || visitedStep3), disabled: !hasRoster },
    { id: 3, label: t.steps.fixExport, completed: false, disabled: !hasRoster },
  ];

  return (
    <div dir={lang === "ar" ? "rtl" : "ltr"} className="app-shell">
      <div className="demo-banner" role="banner">
        {t.banner}
      </div>

      <header className="app-header">
        <div className="app-header-inner">
          <div className="header-top-row">
            <div className="brand-block">
              <div className="brand-mark">
                <img
                  src="/logo.png"
                  alt=""
                  width={28}
                  height={28}
                  className="brand-logo"
                  aria-hidden="true"
                />
                <h1 className="brand-name">
                  Rostr<span className="brand-dot">.</span>
                </h1>
              </div>
              <span className="brand-tagline">{t.brandTagline}</span>
            </div>

            <div className="lang-switch" role="group" aria-label={t.langSwitchAria}>
              <button
                type="button"
                className={`lang-btn ${lang === "en" ? "active" : ""}`}
                aria-pressed={lang === "en"}
                onClick={() => setLang("en")}
              >
                EN
              </button>
              <button
                type="button"
                className={`lang-btn ${lang === "ar" ? "active" : ""}`}
                aria-pressed={lang === "ar"}
                onClick={() => setLang("ar")}
              >
                عربي
              </button>
            </div>
          </div>

          <nav className="stepper" aria-label={t.stepAria}>
            {steps.map((s) => {
              const isActive = step === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  disabled={s.disabled}
                  aria-current={isActive ? "step" : undefined}
                  className={`step-btn ${isActive ? "active" : ""} ${s.completed && !isActive ? "completed" : ""}`}
                  onClick={() => goToStep(s.id)}
                >
                  <span className="step-num ltr-code">{s.completed && !isActive ? "✓" : s.id}</span>
                  <span className="step-label">
                    <span className="ltr-code">{s.id}</span> {s.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="app-main">
        {step === 1 && (
          <ImportScreen
            lang={lang}
            currentSourceName={hasRoster ? sourceName : ""}
            onRosterReady={handleRosterReady}
            onContinueExisting={hasRoster ? () => goToStep(2) : undefined}
          />
        )}

        {(step === 2 || step === 3) && hasRoster && (
          <ConflictBoard
            lang={lang}
            mode={step === 2 ? "check" : "fix"}
            rows={currentRows}
            swapLog={session.swapLog}
            sourceName={sourceName}
            selectedFlag={selectedFlag}
            onSelectFlag={setSelectedFlag}
            onApplySwap={handleApplySwap}
            onUndo={handleUndo}
            onFixFlag={handleFixFlag}
            onGoToStep={goToStep}
          />
        )}
      </main>
    </div>
  );
}
