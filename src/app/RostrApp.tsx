"use client";

import { useEffect, useState } from "react";
import type { RosterRow } from "../import/parse";
import type { Flag } from "../rules";
import ConflictBoard from "./ConflictBoard";
import ImportScreen from "./ImportScreen";
import { STRINGS, type Lang } from "./i18n";

export type Step = 1 | 2 | 3;

export default function RostrApp() {
  const [lang, setLang] = useState<Lang>("en");
  const [step, setStep] = useState<Step>(1);
  const [visitedStep3, setVisitedStep3] = useState(false);

  // history[0] = imported roster, history[last] = current what-if roster
  const [history, setHistory] = useState<RosterRow[][]>([]);
  const [sourceName, setSourceName] = useState("");
  const [selectedFlag, setSelectedFlag] = useState<Flag | null>(null);

  const t = STRINGS[lang];
  const hasRoster = history.length > 0 && history[0].length > 0;

  useEffect(() => {
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [lang]);

  function handleRosterReady(rows: RosterRow[], name: string) {
    setHistory([rows]);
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

  function handlePushRoster(nextRows: RosterRow[]) {
    setHistory((h) => [...h, nextRows]);
  }

  function handleUndo() {
    setHistory((h) => (h.length > 1 ? h.slice(0, -1) : h));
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
              <h1 className="brand-name">
                Rostr<span className="brand-dot">.</span>
              </h1>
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
            rows={history[history.length - 1]}
            swapsApplied={history.length - 1}
            sourceName={sourceName}
            selectedFlag={selectedFlag}
            onSelectFlag={setSelectedFlag}
            onApplyNextRows={handlePushRoster}
            onUndo={handleUndo}
            onFixFlag={handleFixFlag}
            onGoToStep={goToStep}
          />
        )}
      </main>
    </div>
  );
}
