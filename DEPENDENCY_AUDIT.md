# Dependency and Svelte audit · December 29, 2026

The [Node.js release index](https://nodejs.org/dist/index.json) lists **26.15.1** (Lithium, December 17) as the newest LTS release. The newer 27 builds were alphas. The local runtime and `.node-version` match 26.15.1. [Vercel manages patches within the selected major](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions). The built function declares `nodejs26.x`.

## Release evidence

Each package links to its npm registry record. The installed versions matched `dist-tags.latest` when checked on December 29. Dates come from the registry's `time[version]` field in UTC. The previous column shows the previous manifest version without the range prefix. Package names here are the published names, including both TypeScript packages.

Of 39 original direct dependencies, 33 changed and six were current. Three additions support TypeScript checking, linting and the adapter's OpenTelemetry import. The table also includes pnpm. The lockfile records the transitive refresh within the ranges allowed by parent packages.

| Package                                                                                           | Previous | Installed | Published (UTC) |
| ------------------------------------------------------------------------------------------------- | -------- | --------- | --------------- |
| [`@eslint/js`](https://registry.npmjs.org/@eslint%2fjs)                                           | 10.0.1   | 10.0.1    | 2026-02-06      |
| [`@fontsource-variable/montserrat`](https://registry.npmjs.org/@fontsource-variable%2fmontserrat) | 5.3.0    | 6.0.1     | 2026-12-27      |
| [`@fontsource-variable/sofia-sans`](https://registry.npmjs.org/@fontsource-variable%2fsofia-sans) | 5.3.0    | 6.0.0     | 2026-12-25      |
| [`@opentelemetry/api`](https://registry.npmjs.org/@opentelemetry%2fapi)                           | Added    | 1.10.0    | 2026-10-20      |
| [`@playwright/test`](https://registry.npmjs.org/@playwright%2ftest)                               | 1.64.1   | 1.66.1    | 2026-12-17      |
| [`@sveltejs/adapter-vercel`](https://registry.npmjs.org/@sveltejs%2fadapter-vercel)               | 7.0.1    | 7.0.5     | 2026-11-18      |
| [`@sveltejs/enhanced-img`](https://registry.npmjs.org/@sveltejs%2fenhanced-img)                   | 1.0.0    | 1.0.2     | 2026-12-22      |
| [`@sveltejs/kit`](https://registry.npmjs.org/@sveltejs%2fkit)                                     | 3.1.0    | 3.7.0     | 2026-12-22      |
| [`@sveltejs/ts-content-mapper`](https://registry.npmjs.org/@sveltejs%2fts-content-mapper)         | Added    | 0.2.2     | 2026-12-21      |
| [`@sveltejs/vite-plugin-svelte`](https://registry.npmjs.org/@sveltejs%2fvite-plugin-svelte)       | 7.3.1    | 7.4.0     | 2026-12-21      |
| [`@threlte/core`](https://registry.npmjs.org/@threlte%2fcore)                                     | 8.6.1    | 8.7.0     | 2026-11-02      |
| [`@threlte/extras`](https://registry.npmjs.org/@threlte%2fextras)                                 | 9.22.4   | 9.25.2    | 2026-12-29      |
| [`@types/node`](https://registry.npmjs.org/@types%2fnode)                                         | 26.6.6   | 26.6.12   | 2026-12-10      |
| [`@types/three`](https://registry.npmjs.org/@types%2fthree)                                       | 0.186.0  | 0.188.0   | 2026-12-21      |
| [`@typescript/typescript6`](https://registry.npmjs.org/@typescript%2ftypescript6)                 | Added    | 6.0.2     | 2026-07-06      |
| [`@vitest/browser-playwright`](https://registry.npmjs.org/@vitest%2fbrowser-playwright)           | 5.0.5    | 5.1.2     | 2026-11-25      |
| [`auth`](https://registry.npmjs.org/auth)                                                         | 1.7.14   | 1.7.32    | 2026-12-23      |
| [`better-auth`](https://registry.npmjs.org/better-auth)                                           | 1.7.14   | 1.7.32    | 2026-12-23      |
| [`carbon-icons-svelte`](https://registry.npmjs.org/carbon-icons-svelte)                           | 13.17.0  | 13.18.2   | 2026-11-22      |
| [`drizzle-kit`](https://registry.npmjs.org/drizzle-kit)                                           | 0.31.11  | 0.31.11   | 2026-09-21      |
| [`drizzle-orm`](https://registry.npmjs.org/drizzle-orm)                                           | 0.45.4   | 0.45.4    | 2026-10-08      |
| [`eslint`](https://registry.npmjs.org/eslint)                                                     | 10.13.0  | 10.17.0   | 2026-12-11      |
| [`eslint-config-prettier`](https://registry.npmjs.org/eslint-config-prettier)                     | 10.1.8   | 10.2.0    | 2026-12-08      |
| [`eslint-plugin-svelte`](https://registry.npmjs.org/eslint-plugin-svelte)                         | 3.23.1   | 3.24.1    | 2026-11-07      |
| [`globals`](https://registry.npmjs.org/globals)                                                   | 17.13.0  | 17.15.1   | 2026-12-21      |
| [`gsap`](https://registry.npmjs.org/gsap)                                                         | 3.15.0   | 3.15.1    | 2026-11-04      |
| [`mdsvex`](https://registry.npmjs.org/mdsvex)                                                     | 0.12.8   | 1.2.0     | 2026-12-01      |
| [`phosphor-svelte`](https://registry.npmjs.org/phosphor-svelte)                                   | 3.1.1    | 3.1.1     | 2026-10-09      |
| [`playwright`](https://registry.npmjs.org/playwright)                                             | 1.64.1   | 1.66.1    | 2026-12-17      |
| [`pnpm`](https://registry.npmjs.org/pnpm)                                                         | 12.16.1  | 12.31.0   | 2026-12-25      |
| [`postgres`](https://registry.npmjs.org/postgres)                                                 | 3.4.9    | 4.4.0     | 2026-12-26      |
| [`prettier`](https://registry.npmjs.org/prettier)                                                 | 3.9.10   | 3.10.3    | 2026-12-14      |
| [`prettier-plugin-svelte`](https://registry.npmjs.org/prettier-plugin-svelte)                     | 4.1.1    | 4.2.0     | 2026-11-17      |
| [`svelte`](https://registry.npmjs.org/svelte)                                                     | 5.57.3   | 5.63.0    | 2026-12-20      |
| [`svelte-check`](https://registry.npmjs.org/svelte-check)                                         | 4.7.7    | 4.8.2     | 2026-12-21      |
| [`svelte-meta-tags`](https://registry.npmjs.org/svelte-meta-tags)                                 | 5.0.3    | 5.0.3     | 2026-10-06      |
| [`three`](https://registry.npmjs.org/three)                                                       | 0.186.1  | 0.188.0   | 2026-12-21      |
| [`typescript`](https://registry.npmjs.org/typescript)                                             | 6.0.3    | 7.1.2     | 2026-12-17      |
| [`typescript-eslint`](https://registry.npmjs.org/typescript-eslint)                               | 8.72.1   | 8.79.0    | 2026-12-28      |
| [`valibot`](https://registry.npmjs.org/valibot)                                                   | 1.5.0    | 1.6.0     | 2026-12-04      |
| [`vite`](https://registry.npmjs.org/vite)                                                         | 8.3.5    | 8.4.6     | 2026-12-24      |
| [`vitest`](https://registry.npmjs.org/vitest)                                                     | 5.0.5    | 5.1.2     | 2026-11-25      |
| [`vitest-browser-svelte`](https://registry.npmjs.org/vitest-browser-svelte)                       | 3.1.0    | 3.1.0     | 2026-09-04      |

## Compatibility and security

- The [Microsoft side-by-side setup](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/#running-side-by-side-with-typescript-6.0) exposes TypeScript 7 through `@typescript/native` and `tsc`. [typescript-eslint 8.79.0](https://registry.npmjs.org/typescript-eslint/8.79.0) requires a compiler API below 6.1. Its `typescript` import resolves to `@typescript/typescript6`. The check scripts explicitly use `--tsgo` and Svelte's content mapper. Svelte Check labels this support experimental.
- [mdsvex 1](https://github.com/pngwn/MDsveX) runs as a Vite plugin before SvelteKit.
- The Vercel adapter's tracing dependency brought in `tar@7.5.24` through `@mapbox/node-pre-gyp`. A scoped override to [tar 8.2.3](https://registry.npmjs.org/tar/8.2.3) cleared 22 advisory findings. Revisit the override when the parent permits a patched version.
- The [pnpm release-age policy](https://pnpm.io/settings#minimumreleaseageexclude) delayed 18 releases. The workspace lists only those exact versions as exceptions. The 24-hour default still applies to future releases.

## Svelte review

The [official local MCP](https://svelte.dev/docs/ai/local-setup) ran outside the app with [`@sveltejs/mcp@0.1.31`](https://registry.npmjs.org/@sveltejs%2fmcp/0.1.31). The review used `list-sections`, `get-documentation` and `svelte-autofixer` with async mode and Svelte 5.63.0. The autofixer covers Svelte components. Type checking, lint, tests and a Vercel build cover the surrounding code.

- [Svelte best practices](https://svelte.dev/docs/svelte/best-practices) and [declaration tags](https://svelte.dev/docs/svelte/declaration-tags) informed the changes to reactive classes, icon declarations and body scroll locking.
- [Remote forms](https://svelte.dev/docs/kit/remote-functions) handle auth and eBook validation. Passwords use the sensitive field convention. The eBook shares a Valibot schema across preflight and server checks. Native submissions render on the eBook route so the [homepage stays prerendered](https://svelte.dev/docs/kit/page-options#prerender). The eBook preview sends no email and stores no leads. The mentorship preview stays in the browser.
- [Route resolution](https://svelte.dev/docs/kit/$app-paths) uses generated route IDs and slug parameters. Content links also allow the explicit preview destinations in `src/lib/data/routes.ts`. Builds still report their expected 404s. Metadata stays in route loads and private session checks stay on the server.

## Verification results

| Check                                         | December 29 result                                                            |
| --------------------------------------------- | ----------------------------------------------------------------------------- |
| Clean frozen installation and Vercel build    | Passed on Node 26.15.1                                                        |
| Registry, peer dependencies and security      | No outdated direct packages, peer conflicts or known vulnerabilities reported |
| Svelte MCP                                    | All 42 components passed with zero issues and zero suggestions                |
| Svelte Check, TypeScript, Prettier and ESLint | Passed with zero diagnostics                                                  |
| Vitest                                        | 106 tests passed in 20 files                                                  |
| Playwright                                    | 15 tests passed, including native form submission and a failed remote request |

The production build logs 16 expected 404s for planned links. It fails on other unexpected missing pages. The remote functions and async compiler options are still experimental in the installed versions.

## Recheck

Run the following from the project root. The live registry and advisory results can change after the snapshot date.

```sh
pnpm install --frozen-lockfile
pnpm peers check
pnpm outdated --json
pnpm audit
pnpm run check
pnpm run lint
pnpm exec playwright install chromium
pnpm run test:unit --run
pnpm exec playwright test
```

Playwright builds the app and launches the production preview. A separate smoke test used an isolated PostgreSQL 18 database for registration, login and logout with JavaScript enabled and disabled. The committed auth tests stop at validation and do not create accounts.
