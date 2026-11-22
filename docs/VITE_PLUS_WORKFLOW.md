# Vite+ Toolchain & Agent Workflow (`docs/VITE_PLUS_WORKFLOW.md`)

This repository uses the project-local **Vite+** toolchain (`vite-plus@1.7.0`). Do **not** run `vp create`, `vp migrate`, or global CLI installers unless an explicit toolchain upgrade is requested by the owner.

---

## 1. Installed Toolchain as of November 22, 2026

| Component                     | Version / Config                                                                                               | Role                                                                                                                      |
| :---------------------------- | :------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------ |
| **Node.js**                   | `26.x` (`.nvmrc` / `.node-version`: `26.13.0`)                                                                 | Local development, build, and CLI runtime (Vercel functions target `nodejs24.x`)                                          |
| **`pnpm`**                    | `pnpm@12.16.1`                                                                                                 | Sole package manager (`scripts/check-package-manager.mjs` blocks `npm`, `yarn`, `bun`)                                    |
| **Svelte**                    | `svelte@5.59.1`, `@sveltejs/kit@3.4.0`, `@sveltejs/vite-plugin-svelte@7.3.1`, `@sveltejs/adapter-vercel@7.0.5` | Runes, typed routes, SSR and prerendering, and the Vercel adapter                                                         |
| **Vite+**                     | `vite-plus@1.7.0` (`pnpm exec vp`)                                                                             | Unified CLI orchestrating Vite, Rolldown, Vitest, Oxlint, and Oxfmt                                                       |
| **`vite` alias**              | `npm:@voidzero-dev/vite-plus-core@8.3.8000`                                                                    | Mapped via `pnpm-workspace.yaml` `catalog:` (Vite `8.3.8`, Rolldown `1.2.19`)                                             |
| **Vitest**                    | `vitest@5.1.0` + `@vitest/browser-playwright@5.1.0`                                                            | `server` (Node) + `client` (headless Chromium) test projects (`maxWorkers: 4`)                                            |
| **TypeScript & Svelte Check** | `typescript@6.0.3`, `@typescript/native` aliased to `npm:typescript@7.0.2`, `svelte-check@4.7.8`               | TypeScript 6 supplies the JavaScript compiler API. `pnpm check:native` uses the native TypeScript 7 compiler.             |
| **Linting**                   | Oxlint `1.94.0`, ESLint `10.15.0`, `eslint-plugin-svelte@3.24.1`, `typescript-eslint@8.72.2`                   | Vite+ runs native Oxlint rules with `typeCheck: false`. ESLint runs the Vite+ import policy and 37 explicit Svelte rules. |
| **Formatting**                | Oxfmt `0.79.0`                                                                                                 | Configured in the `vite.config.ts` `fmt` block (tabs, single quotes, `printWidth: 100`, Svelte plugin)                    |

SvelteKit is configured in [`vite.config.ts`](../vite.config.ts) through `sveltekit({ compilerOptions, adapter, extensions, experimental })`. The `mdsvex@1.0.1` Vite plugin runs before `sveltekit()`. [`package.json`](../package.json), [`pnpm-workspace.yaml`](../pnpm-workspace.yaml), and [`pnpm-lock.yaml`](../pnpm-lock.yaml) define the package versions.

---

## 2. Project Command Contract (`pnpm` Scripts vs. `pnpm exec vp`)

Always prefer the `package.json` `pnpm` scripts for repository gates:

| Command                | Underlying Execution                                                                                                                | What It Verifies                                                                                                                                                                               |
| :--------------------- | :---------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`             | `vp dev`                                                                                                                            | Local SvelteKit + Vite+ dev server (`http://localhost:5173`) with immutable `/fonts/*` cache middleware                                                                                        |
| `pnpm build`           | `node scripts/check-hosted-database.ts && vp build && node scripts/maintenance-build.mjs && node scripts/verify-server-runtime.mjs` | Checks hosted database configuration, builds SvelteKit and Vercel output, generates maintenance and brand artifacts, and verifies native `sharp` and offline email from the packaged function. |
| `pnpm preview`         | `vp preview`                                                                                                                        | Serves SvelteKit build output locally (does not emulate Vercel `.vercel/output/config.json` routing)                                                                                           |
| `pnpm check:css`       | `node scripts/check-css-tokens.mjs`                                                                                                 | Verifies all `var(--token)` references, 3-font token usage, and zero font `<link href>` violations                                                                                             |
| `pnpm check`           | `svelte-kit sync && svelte-check --tsconfig ./tsconfig.json`                                                                        | TypeScript 6 and Svelte compiler, accessibility, and unused CSS diagnostics (`0` errors, `0` warnings required)                                                                                |
| `pnpm check:native`    | `svelte-kit sync && svelte-check --tsconfig ./tsconfig.json --tsgo-experimental-api`                                                | Generates Kit route types and checks TypeScript with the native 7.0.2 compiler through Svelte Check.                                                                                           |
| `pnpm typecheck`       | `pnpm check`                                                                                                                        | Type-check alias for the standard Svelte diagnostics command                                                                                                                                   |
| `pnpm format`          | `vp fmt .`                                                                                                                          | Formats repository files with Oxfmt (`retired/`, `blogs/`, `drizzle/`, `static/`, `pnpm-lock.yaml` ignored)                                                                                    |
| `pnpm lint`            | `vp fmt --check . && vp lint . && eslint .`                                                                                         | Formatting, native Oxlint rules, and ESLint for the Vite+ import policy and Svelte rules including `svelte/no-navigation-without-resolve`                                                      |
| `pnpm test:unit --run` | `vp test --run`                                                                                                                     | Runs all `server` (`*.spec.ts`) and `client` (`*.svelte.spec.ts`) Vitest suites once                                                                                                           |
| `pnpm check:pages`     | `node scripts/check-prerendered-pages.mjs`                                                                                          | Audits all `99` prerendered HTML files (`<h1>`, `.skip` link, canonical/`noindex`, JSON-LD parse & FAQ parity)                                                                                 |
| `pnpm test:seo`        | `playwright test tests/seo/seo-standard.spec.ts`                                                                                    | Runs the Playwright SEO Standard spec against `docs/seo/audit/02-inventory.json`                                                                                                               |
| `pnpm test:e2e`        | `playwright install && playwright test`                                                                                             | Installs Playwright browsers if missing and runs E2E suites (use `pnpm exec playwright test` when browsers exist)                                                                              |

### Why Bare `vp` Commands Do Not Replace Project Scripts

1. **Never substitute `pnpm exec vp build` for `pnpm build`:** bare `vp build` skips `scripts/maintenance-build.mjs`, leaving `.vercel/output` without `/maintenance-state.json`, `/brand-ui.css`, and packaged native `sharp` checks.
2. **Never substitute `pnpm exec vp check` for `pnpm check` + `pnpm lint`:** `vite.config.ts` sets `lint.options.typeCheck: false` and Oxlint does not execute `eslint-plugin-svelte` rules on `.svelte` templates.

---

## 3. Running Targeted Unit, Browser-Component & End-to-End Checks

### Single Unit or Component Spec

```sh
pnpm exec vp test run src/lib/seo/structured-data.spec.ts
pnpm exec vp test run src/routes/live-trading-rooms/page.svelte.spec.ts
```

- **Imports Enforced by Lint:** Import test primitives from `vite-plus/test` (`describe`, `it`, `expect`, `vi`, `beforeEach`, `afterEach`) and browser helpers from `vite-plus/test/browser` (`page`, `userEvent`). Never import directly from `'vitest'` or `'vite'` (`vite-plus/prefer-vite-plus-imports`).
- **Async `render()`:** In `vitest-browser-svelte`, `render()` returns a `Promise` — always `await render(...)`. If a component declares a prop literally named `intro`, pass `await render(Component, { props: { intro: '...' } })` so it does not collide with Svelte's `mount()` `intro` option.

### Port Override (`PLAYWRIGHT_PORT`)

Both Playwright suites use [`playwright.config.ts`](../playwright.config.ts), which starts preview on port `4173` by default. If the port is occupied, set `PLAYWRIGHT_PORT`.

```sh
PLAYWRIGHT_PORT=4273 pnpm test:seo
PLAYWRIGHT_PORT=4273 pnpm exec playwright test
```

### Authenticated Playwright Run

The Playwright preview uses `memory://e2e` by default. Seventeen admin and CMS cases require a seeded admin and `E2E_ADMIN_EMAIL` and `E2E_ADMIN_PASSWORD`. Two concept-preview cases remain skipped while `CONCEPT_PREVIEW` is `false`.

Run these commands in a disposable copy of the project with its own installed dependencies. The seed command and preview both use `.svelte-kit/pglite-blog` relative to that directory when given a `pglite://` URL. The URL suffix does not select a directory.

```sh
export DATABASE_URL="pglite://local"
export ADMIN_SEED_EMAIL="e2e-verify@example.test"
export ADMIN_SEED_PASSWORD="disposable-local-pass-99"
pnpm db:seed-admin
PLAYWRIGHT_DATABASE_URL="$DATABASE_URL" E2E_ADMIN_EMAIL="$ADMIN_SEED_EMAIL" E2E_ADMIN_PASSWORD="$ADMIN_SEED_PASSWORD" pnpm exec playwright test
pnpm db:seed-admin --revoke
```

---

## 4. TypeScript & Editor Recovery

`pnpm check` uses the TypeScript 6.0.3 JavaScript compiler API because SvelteKit, the standard Svelte Check path, and TypeScript ESLint depend on it. `pnpm check:native` uses stable TypeScript 7.0.2 through Svelte Check’s experimental native API integration. The `@typescript/native` alias lets both compilers resolve under their expected package names. TypeScript ESLint is pinned to `8.72.2` because `8.73.0` declares an optional peer on that alias for TypeScript 7.1 prereleases.

[SvelteKit 3.4.0 release notes](https://github.com/sveltejs/kit/releases/tag/%40sveltejs%2Fkit%403.4.0) · [Svelte Check native TypeScript setup](https://github.com/sveltejs/language-tools/blob/master/packages/svelte-check/README.md#typescript-7-supports)

Generated `$types` imports (`./$types`) live under `.svelte-kit/types` and are created by `svelte-kit sync`. If an IDE or fresh checkout reports missing `./$types` or `#lib/*` resolutions:

```sh
pnpm exec svelte-kit sync
pnpm check
```

Keep `ssr.noExternal: ['sanitize-html', 'htmlparser2']` and `ssr.optimizeDeps.include: ['sanitize-html']` in `vite.config.ts` — Vercel's `nodejs24.x` serverless ESM loader fails on external CommonJS-to-ESM `require()` calls in `sanitize-html` without SSR bundling.

---

## 5. Explicit Toolchain Upgrade Procedure (Only When Requested)

Never upgrade `vite-plus` opportunistically during feature work. When the owner explicitly asks for a toolchain upgrade:

1. Check the published peer ranges for `@sveltejs/kit`, `svelte-check`, `typescript-eslint`, and `@vitest/browser-playwright`. Check the native Svelte Check integration before changing `@typescript/native`.
2. Set the `pnpm-workspace.yaml` catalog’s `vite` alias to the `@voidzero-dev/vite-plus-core` version declared by `vite-plus`. Keep `vitest` and `@vitest/browser-playwright` aligned with the version bundled by Vite+.
3. Run `pnpm install`, inspect `pnpm exec vp toolchain`, run the verification sequence in [AGENTS.md](../AGENTS.md) §5, and run `pnpm check:native`.
