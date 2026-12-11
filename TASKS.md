# TASKS.md — Rostr Public Demo (v1)
**Last Updated:** 2026-12-11
**Tech Stack:** Next.js + TypeScript (static export, browser-only), Vitest, SheetJS
**Demo Data:** "Demo Handling", 36 invented staff, 14 days, 3 shifts (M/E/N), 8 positions

---

## 1. Setup & Data (`data`)
1. **Initialize Next.js + TypeScript + Vitest project**
   * Set up `rostr-demo` for static export, copy in `PRODUCT.md`, `RULES.md`, `TASKS.md`, and move all rule numbers from `RULES.md` (`R01`–`R07`) into `rules.config.json`.
   * **Done when:** `npm run dev` opens the starter page cleanly and `npm test` runs without errors.
2. **Build deterministic fake-data generator (`scripts/fake-data.ts`)**
   * Generate 14-day rosters for "Demo Handling" (36 invented staff, 8 positions, 3 shifts) using a fixed random seed, plus a `--break=R01..R07` option to plant exactly one rule break.
   * **Done when:** Running the script twice produces identical CSV output and the file opens cleanly in Excel.
3. **Generate test rosters (`/tests/rosters`) & `expected.json`**
   * Generate `01_clean.csv` (0 breaks) and 7 single-break files (`R01_short_rest.csv` through `R07_consecutive_nights.csv`), plus `expected.json` listing the exact rule ID and row to flag for each file.
   * **Done when:** Every broken row is verified by hand against `RULES.md` and `expected.json` matches all 8 files.

---

## 2. Import (`import`)
4. **Build browser-only Excel/CSV parser**
   * Use SheetJS to read `.xlsx` and `.csv` files directly in the browser (no server upload) and validate required columns (`date, staff_id, name, position, qualifications, shift, start, end`).
   * **Done when:** `01_clean.csv` parses into typed roster rows in memory with zero network calls.
5. **Build Import screen with column mapping & error list**
   * Add drag-and-drop file upload, preview the first 20 rows, allow manual column mapping if headers differ, and list unreadable rows with clear reasons.
   * **Done when:** `01_clean.csv` loads cleanly, and a file with a missing column shows a clear error message.

---

## 3. Rules Engine (`rules`)
6. **Implement core rules `R01`–`R05` in `src/rules`**
   * Write one function per rule reading all thresholds from `rules.config.json`, returning `{ ruleId, staff, date, shift, reason }`.
   * **Done when:** Vitest tests for `01_clean.csv` and `R01`–`R05` files pass (100% green) without editing `expected.json`.
7. **Implement fatigue rules `R06`–`R07` in `src/rules`**
   * Add weekly hours (`MAX_WEEKLY_HOURS = 40`) and consecutive nights (`MAX_CONSECUTIVE_NIGHTS = 2`) checks reading from `rules.config.json`.
   * **Done when:** `npm test` is 100% green across all 8 test roster files.
8. **Build Safe Swap suggestion engine**
   * Given any red or uncovered cell, find up to 5 staff who can take the shift with **0 new rule breaks** (running the full engine on the candidate roster), ranked by: (1) same position & qualified, (2) most rest hours.
   * **Done when:** A Vitest test confirms every suggested swap adds 0 new flags.

---

## 4. Screens (`screens`)
9. **Build Conflict Board UI**
   * Dark-theme schedule grid (days across, shifts/staff down, green/red cells), time-sorted side list of flags with rule ID and plain-English reason, filters by rule and position, and header: `"X conflicts, Y uncovered shifts"`.
   * **Done when:** Loading `R01_short_rest.csv` highlights only that conflicting cell in red and lists it in the side panel.
10. **Connect "Find a swap" modal, What-If Apply & Undo**
    * Clicking "Find a swap" on any red/uncovered cell shows the ranked list with reasons; clicking "Apply" updates the board in what-if mode with an "Undo" button.
    * **Done when:** Applying a suggested swap turns the red cell green in under 30 seconds and Undo restores the previous state.
11. **Add Demo Mode banner, "Load demo data" button & Excel Export**
    * Add a one-click "Load demo data" button, a persistent `"Demo. Invented data only."` banner on every screen, and "Export to Excel" (`.xlsx`) for the fixed roster.
    * **Done when:** Clicking "Load demo data" populates the board immediately, and the exported `.xlsx` file opens cleanly in Excel with the applied swaps.

---

## 5. Deploy (`deploy`)
12. **Deploy static build to GitHub Pages (or Vercel) & write `README.md`**
    * Configure static export + GitHub Action on push to `main`, and write `README.md` (3-line summary, 3 screenshots, rules list, run commands, and fake-data disclaimer).
    * **Done when:** The public URL opens on a phone, loads demo data, finds and applies a swap, and exports cleanly.