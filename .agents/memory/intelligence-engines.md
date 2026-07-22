---
name: Intelligence engines
description: Recovery Engine and Progression Engine — algorithms, file locations, and wiring notes
---

## Files
- `src/types/intelligence.ts` — shared types for both engines
- `src/lib/services/recovery.service.ts` — Recovery Engine, exports `getRecoveryReport(userId)`
- `src/lib/services/progression.service.ts` — Progression Engine, exports `getProgressionReport(userId)`
- `src/app/api/intelligence/recovery/route.ts` — GET endpoint (auth-guarded)
- `src/app/api/intelligence/progression/route.ts` — GET endpoint (auth-guarded)
- `src/components/dashboard/recovery-panel.tsx` — RecoveryPanel, RecoveryPanelEmpty (client)
- `src/components/dashboard/progression-panel.tsx` — ProgressionPanel, ProgressionPanelEmpty (client)

## Data flow
Both engines are called server-side from `dashboard/page.tsx` inside a `Promise.all`.
Components receive pre-computed reports as props (no client-side fetching needed for dashboard).

## Recovery Engine key constants
- REFERENCE_LOAD = 350 (logistic midpoint for fatigue normalisation)
- READINESS_THRESHOLD = 70 (min readiness to recommend next session)
- Compound half-life = 60h, Isolation = 48h
- Muscle weights: LEGS/BACK=3, CHEST/SHOULDERS/GLUTES=2, BI/TRI=1, CALVES/FOREARMS/CORE=0.5

## Progression Engine key constants
- e1RM formula: Epley — weight × (1 + reps/30)
- RIR-adjusted e1RM: weight × (1 + (reps + rir)/30)
- IMPROVED threshold: Δe1RM ≥ 2.5% OR ΔVol ≥ 5%
- REGRESSED threshold: Δe1RM ≤ −2.5% OR ΔVol ≤ −10%
- Strength score benchmarks in EXERCISE_BENCHMARKS map (9 key compound lifts)

**Why:** Both engines are pure functions over DB data — no stored state. Re-running always produces the same output for the same input (deterministic). This means reports can be regenerated on demand without caching concerns.
