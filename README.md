# Rostr

Rostr reads staff rosters (Morning / Evening / Night shifts) and flags rest-rule breaks, double bookings, unqualified staff and uncovered shifts.
During IRROPS it suggests safe swaps that add zero new rule breaks; the Ops Manager always makes the final call.
Built for Operations Managers at small airlines, charter operators and ground handlers.

> **Demo. Invented data only. Runs 100% in the browser; no data is uploaded.**
> All names and the company "Demo Handling" are invented.

## Screenshots

| Import | Conflict Board | Safe Swap |
| --- | --- | --- |
| _TODO: add `docs/import.png`_ | _TODO: add `docs/conflict-board.png`_ | _TODO: add `docs/safe-swap.png`_ |

## Rules

All values live in [`rules.config.json`](rules.config.json) (never hardcoded). Sources are still `TODO-ASK`.

| ID | Rule | Setting |
| --- | --- | --- |
| R01 | Minimum Rest Between Shifts | `MIN_REST_HOURS = 12` |
| R02 | Maximum Duty Per Shift | `MAX_DUTY_HOURS = 12` |
| R03 | Qualified for the Position | `RESTRICTED_POSITIONS = ["Load Control"]` |
| R04 | No Double Booking | `ALLOW_DOUBLE_BOOKING = false` |
| R05 | Every Position Covered | `MIN_STAFF_PER_POSITION_PER_SHIFT = 1` |
| R06 | Maximum Weekly Working Hours | `MAX_WEEKLY_HOURS = 40` |
| R07 | Maximum Consecutive Night Shifts | `MAX_CONSECUTIVE_NIGHTS = 2` |

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # Vitest rule checks
npm run build    # static export to ./out
```

## Deploy

Static export (`output: 'export'`). Pushing to `main` deploys to GitHub Pages via `.github/workflows/deploy.yml`
(enable Settings → Pages → Source: GitHub Actions). It also deploys on Vercel with no extra setup.
