---
name: Analytics Platform
description: Sprint 3 analytics — service, charts, pages, components architecture
---

## What was built
- `src/lib/services/analytics.service.ts` — `getVolumeHistory`, `getExerciseAnalytics`, `getExerciseFrequency`, `getLoggedExercises`, `getRecoveryHistory`
- Chart components in `src/components/charts/` — all `"use client"`, default exports, use raw recharts (not the shadcn chart.tsx wrapper)
- Analytics components in `src/components/analytics/`
- Pages: `/analytics`, `/analytics/exercises`, `/analytics/exercises/[id]`
- Sidebar: "Progress" nav replaced with "Analytics" (BarChart2 icon)

## Key architectural decisions

**Chart SSR**: Recharts needs `window`/ResizeObserver; use `dynamic(() => import(...), { ssr: false })` in client components that host charts. All chart files themselves are `"use client"` with default exports for easy dynamic imports. Named exports use `.then(m => ({ default: m.NamedExport }))` pattern.

**Recovery history — do NOT call recovery.service helpers**: The private functions (`computeMuscleGroupFatigue` etc.) in `recovery.service.ts` are not exported. `getRecoveryHistory` in analytics.service.ts is a **self-contained reimplementation** of the same decay math — inline constants `RH_MUSCLE_WEIGHTS`, `RH_HALF_LIFE_COMPOUND/ISOLATION`, `RH_REFERENCE_LOAD`. Do not try to import from recovery.service.

**Why:**
Any change to the decay algorithm in recovery.service must also be mirrored in the recovery history function — they are intentionally decoupled to keep the analytics service independent.

**Data flow pattern**: All analytics pages are Next.js Server Components that fetch data then pass it to a single `*Client` component (marked `"use client"`). The client component does all the dynamic chart imports. This keeps data fetching server-side and chart rendering client-side.

**Analytics types**: Added to `src/types/intelligence.ts` — `VolumeDataPoint`, `RecoveryDataPoint`, `ExerciseDataPoint`, `ExerciseFrequencyPoint`, `ExerciseAnalytics`.

## Files summary
- Charts: `weight-chart.tsx`, `volume-chart.tsx` (also exports `ExerciseVolumeChart`), `area-chart.tsx`, `frequency-chart.tsx`, `chart-skeleton.tsx`
- Components: `performance-summary.tsx`, `exercise-list-client.tsx`, `exercise-detail-client.tsx`, `analytics-overview-client.tsx`
- Pages: `analytics/page.tsx`, `analytics/exercises/page.tsx`, `analytics/exercises/[id]/page.tsx`
- API routes: `/api/analytics/volume`, `/api/analytics/exercises/[id]`
