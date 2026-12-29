# Vite+ Toolchain & Agent Workflow (`docs/VITE_PLUS_WORKFLOW.md`)

This repository uses the project-local **Vite+** toolchain (`vite-plus@1.12.0`). Do **not** run `vp create`, `vp migrate`, or global CLI installers unless an explicit toolchain upgrade is requested by the owner.

---

## 1. Installed Toolchain as of December 29, 2026

| Component                     | Version / Config                                                                                               | Role                                                                                                                      |
| :---------------------------- | :------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------ |
| **Node.js**                   | `26.x` (`.nvmrc` / `.node-version`: `26.15.1`)                                                                 | Local development, build, and CLI runtime (Vercel functions target `nodejs26.x`)                                          |
| **`pnpm`**                    | `pnpm@12.31.0`                                                                                                 | Sole package manager (`scripts/check-package-manager.mjs` blocks `npm`, `yarn`, `bun`)                                    |
| **Svelte**                    | `svelte@5.63.0`, `@sveltejs/kit@3.7.0`, `@sveltejs/vite-plugin-svelte@7.4.0`, `@sveltejs/adapter-vercel@7.0.5` | Runes, typed routes, SSR and prerendering, and the Vercel adapter                                                         |
| **Vite+**                     | `vite-plus@1.12.0` (`pnpm exec vp`)                                                                            | Unified CLI orchestrating Vite, Rolldown, Vitest, Oxlint, and Oxfmt                                                       |
| **`vite` alias**              | `npm:@voidzero-dev/vite-plus-core@8.4.5000`                                                                    | Mapped via `pnpm-workspace.yaml` `catalog:` (Vite `8.4.5`, Rolldown `1.5.1`)                                              |
| **Vitest**                    | `vitest@5.1.2` + `@vitest/browser-playwright@5.1.2`                                                            | `server` (Node) + `client` (headless Chromium) test projects (`maxWorkers: 4`)                                            |
| **TypeScript & Svelte Check** | `@typescript/typescript6@6.0.2`, `@typescript/native` aliased to `npm:typescript@7.1.2`, `svelte-check@4.8.2`  | TypeScript 6 supplies the JavaScript compiler API. `pnpm check:native` uses the native TypeScript 7 compiler.             |
| **Linting**                   | Oxlint `1.99.0`, ESLint `10.17.0`, `eslint-plugin-svelte@3.24.1`, `typescript-eslint@8.79.0`                   | Vite+ runs native Oxlint rules with `typeCheck: false`. ESLint runs the Vite+ import policy and 37 explicit Svelte rules. |
| **Formatting**                | Oxfmt `0.84.0`                                                                                                 | Configured in the `vite.config.ts` `fmt` block (tabs, single quotes, `printWidth: 100`, Svelte formatting)                |

SvelteKit is configured in [`vite.config.ts`](../vite.config.ts) through `sveltekit({ compilerOptions, adapter, extensions, experimental })`. The `mdsvex@1.2.0` Vite plugin runs before `sveltekit()`. [`package.json`](../package.json), [`pnpm-workspace.yaml`](../pnpm-workspace.yaml), and [`pnpm-lock.yaml`](../pnpm-lock.yaml) define the package versions.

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
| `pnpm check:native`    | `svelte-kit sync && svelte-check --tsconfig ./tsconfig.native.json --tsgo`                                                          | Generates Kit route types and checks TypeScript with the native 7.1.2 compiler through Svelte Check.                                                                                           |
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

The Playwright preview uses `memory://e2e` by default. Seventeen admin and CMS cases require a seeded admin and `E2E_ADMIN_EMAIL` and `E2E_ADMIN_PASSWORD`. When both credentials are set, Playwright uses one worker so that the image flow can remove its temporary published post before the sitemap inventory check. Two concept-preview cases remain skipped while `CONCEPT_PREVIEW` is `false`.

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

The `typescript` alias supplies [Microsoft's TypeScript 6 compatibility API](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/#running-side-by-side-with-typescript-6.0) for `pnpm check` and `typescript-eslint@8.79.0`. See the [registry evidence](../DEPENDENCY_AUDIT.md) for the compiler versions and aliases.

`pnpm check:native` uses Svelte Check’s `--tsgo` mode with TypeScript 7.1.2. [tsconfig.native.json](../tsconfig.native.json) extends the standard configuration and registers `@sveltejs/ts-content-mapper` only for application sources. This keeps the mapper out of Oxlint’s default TypeScript configuration.

[SvelteKit 3.7.0 release notes](https://github.com/sveltejs/kit/releases/tag/%40sveltejs%2Fkit%403.7.0) · [Svelte Check native TypeScript setup](https://github.com/sveltejs/language-tools/blob/master/packages/svelte-check/README.md#typescript-7-supports)

Generated `$types` imports (`./$types`) live under `.svelte-kit/types` and are created by `svelte-kit sync`. If an IDE or fresh checkout reports missing `./$types` or `#lib/*` resolutions:

```sh
pnpm exec svelte-kit sync
pnpm check
```

Keep `ssr.noExternal: ['sanitize-html', 'htmlparser2']` and `ssr.optimizeDeps.include: ['sanitize-html']` in `vite.config.ts` to bundle the CommonJS sanitizer with its ESM parser for serverless deployments.

---

## 5. Explicit Toolchain Upgrade Procedure (Only When Requested)

Never upgrade `vite-plus` opportunistically during feature work. When the owner explicitly asks for a toolchain upgrade:

1. Check the published peer ranges for `@sveltejs/kit`, `svelte-check`, `typescript-eslint`, and `@vitest/browser-playwright`. Check the native Svelte Check integration before changing `@typescript/native`.
2. Set the `pnpm-workspace.yaml` catalog’s `vite` alias to the `@voidzero-dev/vite-plus-core` version declared by `vite-plus`. Keep `vitest` and `@vitest/browser-playwright` aligned with the version bundled by Vite+.
3. Run `pnpm install`, inspect `pnpm exec vp toolchain`, run the verification sequence in [AGENTS.md](../AGENTS.md) §5, and run `pnpm check:native`.

The `@mapbox/node-pre-gyp@2.0.3>tar` override applies only to the Vercel dependency tracer. Remove it and the matching release-age exception when the tracer resolves a patched tar release on its own. Recheck `pnpm audit` and `pnpm build` after changes to that chain.
