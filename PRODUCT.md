# PRODUCT.md — Rostr (Public Demo v1)
**Last Updated:** 2026-12-11
**Language:** English UI only
**Demo Company:** Demo Handling (100% invented data)

---

## 1. Who It Is For
* **Primary User & Buyer:** Operations Managers (and Duty/Shift Supervisors) at ground handlers, charter operators, and small airlines.
* **Scope (v1 Demo):** Station and ground operations covering 8 positions:
  * Check-in Counter, Check-out, Check Visa, Baggage Services
  * Gate Control, Flight Control, Load Control, Transfer Desk
* **Shift Pattern:** Standard 3-shift rotation — Morning (M: 06:00–14:00), Evening (E: 14:00–22:00), Night (N: 22:00–06:00).

---

## 2. The Problem (In Their Words)
* "When flights are delayed or boarding gates change, staff assignments clash and I sometimes have to rebuild the roster from scratch."
* "I discover rest-rule breaks and uncovered shifts too late—right in the middle of the operation."
* "I dread compliance audits like ISAGO and ECAA because checking Excel sheets manually always leaves blind spots."

---

## 3. What Version 1 Must Do
All processing runs locally in the browser (no server, no data leaves the page):
1. **Import:** Drop an `.xlsx` or `.csv` roster file (via SheetJS), preview the first 20 rows, map columns if headers differ, and list unreadable rows with clear reasons.
2. **Check Rules:** Run the rules engine against `rules.config.json` (sourced from `RULES.md`) and flag every conflict with rule ID, staff, date, shift, and a plain-English reason.
3. **Conflict Board:** Display a dark-theme, readable schedule grid (green/red cells), a time-sorted side list of flags, filters by rule/position, and a summary header (`X conflicts, Y uncovered shifts`).
4. **Safe Swap Suggestion:** Clicking "Find a swap" on any red or uncovered cell lists up to 5 staff who can take the shift with **zero new rule breaks**, ranked by:
   1. Same position (and qualified)
   2. Most rest hours available
   * Applying a swap is "what-if" only, with an Undo option.
5. **Export:** Export the fixed roster back to Excel (`.xlsx`).
6. **Demo Mode:** Include a one-click "Load demo data" button and a visible banner on every screen: *"Demo. Invented data only."*

---

## 4. What It Must Never Do
1. **Never use real data:** No real airlines, ground handlers, crew names, flight numbers, or internal company files.
2. **Never decide for the manager:** Rostr flags and suggests; the Ops Manager always makes the final call.
3. **Never publish a roster by itself:** No automatic emails, messages, or live publishing to staff.

---

## 5. What "Done" Means for the Public Demo
* Live public URL works cleanly on both desktop and mobile.
* One-click "Load demo data" loads the invented "Demo Handling" roster immediately.
* All automated Vitest checks against `/tests/rosters` and `expected.json` pass (100% green).
* An Ops Manager can spot a red conflict, click "Find a swap," apply a safe replacement, turn the board green in under 30 seconds, and export the updated Excel file.