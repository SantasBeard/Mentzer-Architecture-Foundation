---
name: Vitest + RTL jsdom gotchas
description: Hard-won lessons from setting up Vitest component tests with React Testing Library and user-event in this project
---

## Rules

**`@vitest-environment jsdom` docblock is required.**
`environmentMatchGlobs` in vitest.config.ts did NOT work in this project — the glob never matched. Place `// @vitest-environment jsdom` at the top of every component test file.

**Why:** Vitest resolved the glob against a different base path than expected, so the environment stayed "node" for all files.

**`vi.unstubAllGlobals()` nukes jsdom's `document`.**
Never call `vi.unstubAllGlobals()` in component test teardown. It restores globals that Vitest's jsdom environment set (including `document`), making all subsequent tests crash.
Instead, restore only what you stubbed: `(global as any).fetch = original` or just reassign in `beforeEach` without cleanup.

**How to apply:** Use direct global assignment `(global as any).fetch = vi.fn()` in `beforeEach` and nothing in `afterEach`. The next `beforeEach` overwrites it.

**`vi.mock` factory variables need `vi.hoisted()`.**
Any variable referenced inside a `vi.mock()` factory must be created with `vi.hoisted()` because `vi.mock` is hoisted to the top of the file before variable declarations.

```ts
const { mockPush } = vi.hoisted(() => ({ mockPush: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush }) }));
```

**RTL auto-registers cleanup — do NOT double-cleanup.**
`@testing-library/react` v16 registers `afterEach(cleanup)` automatically via vitest globals. Adding an explicit `afterEach(cleanup)` call runs cleanup twice and corrupts React's fiber state, making `userEvent.setup()` crash with `Symbol(Node prepared with document state workarounds)` on subsequent tests.

**`getByLabelText(/password/i)` collides with aria-label.**
`getByLabelText` matches both form elements labeled "Password" AND buttons with `aria-label="Show password"`. Use exact string `getByLabelText("Password")` to avoid "Found multiple elements" errors.

**jsdom native HTML constraint validation blocks form submit.**
Typing a non-email string into a `type="email"` input, then clicking submit, does NOT fire the form's `submit` event in jsdom (native constraint validation prevents it). Test email validation errors by leaving the field empty instead — empty string fails zod's `.email()` but passes native HTML required-check (since no `required` attr).

**Coverage `include` patterns need `**/*.service.ts` (not `src/lib/services/**`).**
The v8 coverage provider resolves globs differently. `src/lib/services/**` matched zero files. `**/*.service.ts` works correctly.

**Playwright in Replit: use Nix Chromium, disable video.**
- Executable: `/nix/store/5afrhwm7zqn1vb7p5z1mc2rkh2grsfgz-ungoogled-chromium-138.0.7204.100/bin/chromium`  
- Args: `["--no-sandbox", "--disable-setuid-sandbox"]`
- Set `video: process.env.CI ? "retain-on-failure" : "off"` — ffmpeg is not installed locally.
- `playwright install` with `--with-deps` fails in Replit; use existing Nix binary.
