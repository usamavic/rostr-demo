# RULES.md — Rostr Operations Rules (v1 Demo)
**Last Updated:** 2026-12-11
**Config File:** All numbers below must live in `rules.config.json`, never hardcoded.

---

## R01 — Minimum Rest Between Shifts
* **Rule:** A staff member must have at least 12 hours of rest between the end of one shift and the start of the next shift.
* **Setting:** `MIN_REST_HOURS = 12`
* **Source:** `TODO-ASK` (e.g., Station Ops Manual / ECAA / Labour Law — section & page)
* **Pass Example:** Shift 1 (M) ends `2026-01-01 14:00`, Shift 2 (M) starts `2026-01-02 06:00`. Rest = `16 hours` (`16 >= 12` → PASS).
* **Fail Example:** Shift 1 (E) ends `2026-01-01 22:00`, Shift 2 (M) starts `2026-01-02 06:00`. Rest = `8 hours` (`8 < 12` → FAIL).

---

## R02 — Maximum Duty Per Shift
* **Rule:** A single shift must not exceed 12 hours of duty.
* **Setting:** `MAX_DUTY_HOURS = 12`
* **Source:** `TODO-ASK` (e.g., Station Ops Manual / ECAA / Labour Law — section & page)
* **Pass Example:** Shift M `06:00–14:00`. Duty = `8 hours` (`8 <= 12` → PASS).
* **Fail Example:** Extended shift `06:00–19:00`. Duty = `13 hours` (`13 > 12` → FAIL).

---

## R03 — Qualified for the Position
* **Rule:** A staff member assigned to a restricted position must hold the required qualification for that position.
* **Setting:** `RESTRICTED_POSITIONS = ["Load Control"]`
* **Source:** `TODO-ASK` (e.g., ISAGO / Station Training Manual — section & page)
* **Pass Example:** Staff assigned to `Load Control` with qualifications `["Load Control", "Flight Control"]` → PASS.
* **Fail Example:** Staff assigned to `Load Control` with qualifications `["Check-in Counter", "Gate Control"]` (missing `Load Control`) → FAIL.

---

## R04 — No Double Booking
* **Rule:** A staff member cannot be assigned to two shifts at the same time or to overlapping shifts.
* **Setting:** `ALLOW_DOUBLE_BOOKING = false`
* **Source:** `TODO-ASK` (Operational standard)
* **Pass Example:** Staff `S01` assigned to `2026-01-01` Shift M (`06:00–14:00`) at `Check-in Counter` only → `1` shift (PASS).
* **Fail Example:** Staff `S01` assigned to `2026-01-01` Shift M (`06:00–14:00`) at `Check-in Counter` AND `Gate Control` → `2` overlapping shifts (FAIL).

---

## R05 — Every Position Covered
* **Rule:** Every active position must have at least 1 staff member assigned in each shift (M, E, N).
* **Setting:** `MIN_STAFF_PER_POSITION_PER_SHIFT = 1`
* **Positions (8):** `Check-in Counter`, `Check-out`, `Check Visa`, `Baggage Services`, `Gate Control`, `Flight Control`, `Load Control`, `Transfer Desk`
* **Source:** `TODO-ASK` (Station Minimum Manning Table)
* **Pass Example:** On `2026-01-01` Shift M, all 8 positions have `1` staff member each (`1 >= 1` for all → PASS).
* **Fail Example:** On `2026-01-01` Shift M, `Baggage Services` has `0` staff assigned (`0 < 1` → FAIL).

---

## R06 — Maximum Weekly Working Hours
* **Rule:** A staff member must not work more than 40 hours in a 7-day calendar week.
* **Setting:** `MAX_WEEKLY_HOURS = 40`
* **Source:** `TODO-ASK` (e.g., Station Ops Manual / Egyptian Labour Law — section & page)
* **Pass Example:** 5 shifts of 8 hours in one week = `5 × 8 = 40 hours` (`40 <= 40` → PASS).
* **Fail Example:** 6 shifts of 8 hours in one week = `6 × 8 = 48 hours` (`48 > 40` → FAIL).

---

## R07 — Maximum Consecutive Night Shifts
* **Rule:** A staff member must not work more than 2 consecutive Night (N) shifts.
* **Setting:** `MAX_CONSECUTIVE_NIGHTS = 2`
* **Source:** `TODO-ASK` (e.g., Station Ops Manual / Fatigue Risk Rules — section & page)
* **Pass Example:** Night shifts on `2026-01-01` (N) and `2026-01-02` (N), followed by a day off on `2026-01-03` = `2 consecutive nights` (`2 <= 2` → PASS).
* **Fail Example:** Night shifts on `2026-01-01` (N), `2026-01-02` (N), and `2026-01-03` (N) = `3 consecutive nights` (`3 > 2` → FAIL).