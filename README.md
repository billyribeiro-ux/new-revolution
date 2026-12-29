# Revolution Trading Pros (`new-revolution-web`)

Institutional options, futures, and equities trading education platform, live trading rooms hub, and full-stack editorial CMS built with **Svelte 5**, **SvelteKit 3**, **TypeScript**, **Vite+**, **Drizzle ORM**, **Better Auth**, and `@sveltejs/adapter-vercel`.

- **Canonical Production Origin:** `https://www.revolutiontradingpros.com`
- **Branch Policy:** Sole branch `main` locally and on GitHub (see [`docs/TEMPORARY.md`](docs/TEMPORARY.md)).
- **Package Manager:** `pnpm` **ONLY** (`pnpm@12.31.0`; `npm`, `npx`, `yarn`, and `bun` are blocked by `scripts/check-package-manager.mjs` and `.npmrc`).

---

## Verified Stack (`package.json` & `pnpm-lock.yaml`)

| Layer                         | Technology & Version                                                                                 | Notes                                                                                            |
| :---------------------------- | :--------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------- |
| **Runtime & Package Manager** | Node.js `26.x` (`.nvmrc`: `26.15.1`), `pnpm@12.31.0`                                                 | Vercel serverless runtime targets `nodejs26.x` (`vite.config.ts`)                                |
| **Framework**                 | `svelte@5.63.0` (forced Runes), `@sveltejs/kit@3.7.0`, `@sveltejs/adapter-vercel@7.0.5`              | `#lib/*` subpath imports (`package.json`), `$app/state`, typed `resolve()`                       |
| **TypeScript**                | `@typescript/typescript6@6.0.2` compiler API and `@typescript/native` at `7.1.2`                     | `pnpm check` for Svelte and TypeScript diagnostics. `pnpm check:native` for the native compiler. |
| **Unified Toolchain**         | `vite-plus@1.12.0` (Vite `8.4.5`, Vitest `5.1.2`, Oxlint, Oxfmt) and ESLint `10.17.0`                | ESLint enforces 37 explicit Svelte rules and `vite-plus/prefer-vite-plus-imports`                |
| **Styling & Typography**      | Native CSS `@layer` SSOT (`src/app.css`) + Svelte 5 scoped `<style>`                                 | Self-hosted WOFF2 (`Plus Jakarta Sans`, `Inter`, `Geist Mono`); zero CSS frameworks              |
| **Database & Auth**           | `drizzle-orm@0.45.4` (`postgres@4.3.0` / `@electric-sql/pglite@0.6.4`), `better-auth@1.7.32`         | Neon Postgres in Production/Preview and local PGlite in development/test                         |
| **CMS, Charts & SEO**         | `@tiptap/*@3.35.3`, `d3@7.9.2`, `lightweight-charts@5.4.0`, `svelte-meta-tags@5.0.3`, `sharp@0.35.6` | Unified `@graph` JSON-LD, WebP responsive variants & Article cover crops                         |

---

## Quickstart

```sh
pnpm install --frozen-lockfile
pnpm exec vp --version
pnpm exec vp toolchain
pnpm dev
```

For local `/admin` access against PGlite, copy `.env.example` to `.env`, set `ADMIN_SEED_EMAIL` and `ADMIN_SEED_PASSWORD` (12+ chars), run `pnpm db:seed-admin`, and sign in at `http://localhost:5173/admin/login` (full instructions in [`docs/ADMIN_AND_OPS.md`](docs/ADMIN_AND_OPS.md)).

---

## Verification & Build Gates

Use the repository `pnpm` scripts for verification. `pnpm build` checks hosted database configuration, runs the application build, generates deployment maintenance output, and verifies the packaged server runtime.

```sh
pnpm check:css          # CSS custom-property SSOT, 3-font token & zero-font-href guard
pnpm check              # SvelteKit sync + svelte-check (0 errors, 0 warnings)
pnpm lint               # Oxfmt check + Oxlint + ESLint for Svelte rules
pnpm test:unit --run    # Vitest server + headless Chromium component suites
pnpm build              # Complete Vite+ production build + maintenance output
pnpm check:pages        # Verifies all 99 prerendered HTML/JSON-LD/canonical contracts
pnpm test:seo           # Playwright SEO Standard full-inventory gate
pnpm exec playwright test # Configured Playwright E2E suite (use `pnpm test:e2e` if browsers need installing)
```

Run `pnpm check:native` to verify TypeScript with the native 7.1.2 compiler alongside the standard type and Svelte diagnostics.

---

## Canonical Documentation Map (12 SSOT Files)

All engineering rules, runbooks, and trackers are consolidated into **12 Single Source of Truth (SSOT) Markdown files** (historical drafts and retired runbooks are archived in `retired/` and excluded from active guidance):

| File                                                       | Scope & Ownership                                                                                                                                          |
| :--------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`AGENTS.md`](AGENTS.md)                                   | **Master AI & Engineering Rulebook** — precedence, architecture, Svelte 5 / SvelteKit 3, CSS/font rules, SEO, and regulatory accuracy                      |
| [`GEMINI.md`](GEMINI.md)                                   | Antigravity / Gemini agent entrypoint and mandatory Svelte MCP tool workflow                                                                               |
| [`todo.md`](todo.md)                                       | Prioritized master roadmap (`99` prerendered contracts, `[TODO]` route graduations, open audit items, owner prerequisites)                                 |
| [`CHANGELOG.md`](CHANGELOG.md)                             | Chronological Keep-a-Changelog release and engineering ledger (`[Unreleased]` first)                                                                       |
| [`docs/CSS_STANDARDS.md`](docs/CSS_STANDARDS.md)           | `src/app.css` SSOT tokens, 3-font self-hosted WOFF2 pipeline, fluid `clamp()`/`cqi` scale, zero-`#`-fragment policy, and WCAG 2.2 AA rules                 |
| [`docs/NEW_PAGE_PLAYBOOK.md`](docs/NEW_PAGE_PLAYBOOK.md)   | Step-by-step route, catalog-card, and Svelte 5 component implementation & verification playbook                                                            |
| [`docs/SEO_STANDARD.md`](docs/SEO_STANDARD.md)             | Technical SEO requirements (`TOOL`–`MON`), Google primary-source evidence, owner decisions, Search Console ops, and launch gates                           |
| [`docs/BLOG_CONTRACT.md`](docs/BLOG_CONTRACT.md)           | Protected `/blog/**` `1424px` container-flush & `1900px` TOC layout, SSR discovery, CMS publish gate, cache freshness, `0004` search, and media storage/UI |
| [`docs/ADMIN_AND_OPS.md`](docs/ADMIN_AND_OPS.md)           | Better Auth `/admin` architecture, `pnpm db:seed-admin`, deployment-time maintenance mode, reopening waitlist, and health/cron ops                         |
| [`docs/VITE_PLUS_WORKFLOW.md`](docs/VITE_PLUS_WORKFLOW.md) | Vite+ CLI, test runner configuration, native TypeScript checks, editor recovery, and upgrades                                                              |
| [`docs/TEMPORARY.md`](docs/TEMPORARY.md)                   | Active temporary items & feature-gate registry (`T1`–`T18`) + multi-session `main`-branch coordination board                                               |
