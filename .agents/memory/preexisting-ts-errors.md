---
name: Pre-existing TypeScript errors in shadcn components
description: Known scaffold TS errors that are not regressions
---

## Affected files (artifacts/mentzer-hd/src/components/ui/)
- calendar.tsx — missing `react-day-picker` types
- carousel.tsx — missing `embla-carousel-react` types  
- chart.tsx — missing `recharts` types
- drawer.tsx — missing `vaul` types
- input-otp.tsx — missing `input-otp` types
- resizable.tsx — missing `react-resizable-panels` types

**Why:** These packages are in the workspace's devDependencies but not installed for the mentzer-hd artifact. They were in the original scaffold but are not used in the current UI.

**How to apply:** When running `tsc --noEmit`, filter these files out to see only real errors:
```bash
npx tsc --noEmit 2>&1 | grep -v "calendar\|carousel\|chart\|drawer\|input-otp\|resizable"
```

Do NOT delete these files — they are shadcn primitives that future features may use. Fix by installing the relevant packages when a feature needs them.
