# Dependency and Svelte audit · December 29, 2026

This report covers the merged CMS application. The [Node.js release index](https://nodejs.org/dist/index.json) lists **26.15.1** (Lithium, December 17) as the latest LTS. The local runtime, `.node-version` and `.nvmrc` agree. [Vercel manages patch updates within Node 26](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions).

## Dependency evidence

All 77 direct installations matched the npm registry's `dist-tags.latest` when checked on December 29. The table uses the published package name and the registry's UTC publication date for that version. [pnpm 12.31.0](https://registry.npmjs.org/pnpm/12.31.0) refreshed the lockfile within parent dependency ranges.

- The repository uses the current Vite+ catalog. Its `vite` alias resolves to `@voidzero-dev/vite-plus-core@8.4.5000`, which bundles Vite 8.4.5. Standalone Vite 8.4.6 is separate from this distribution.
- Following [Microsoft's side-by-side setup](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/#running-side-by-side-with-typescript-6.0), `@typescript/native` supplies TypeScript 7.1.2 for `tsc` and `pnpm check:native`. The `typescript` alias supplies Microsoft's TypeScript 6 compatibility API for ESLint and `pnpm check`. Svelte Check still labels native support experimental.
- The Vercel tracer's `@mapbox/node-pre-gyp` dependency requires tar 7. The scoped override uses [tar 8.2.3](https://registry.npmjs.org/tar/8.2.3) for security fixes. Revisit it when the parent allows the patched major.
- The [pnpm release delay](https://pnpm.io/settings#minimumreleaseageexclude) excludes only the exact recent releases listed in `pnpm-workspace.yaml`. The 24-hour default remains in effect for future releases.

| Published package                                                                                     | Installed | Published (UTC) |
| ----------------------------------------------------------------------------------------------------- | --------- | --------------- |
| [`@electric-sql/pglite`](https://registry.npmjs.org/@electric-sql%2fpglite)                           | 0.6.4     | 2026-12-21      |
| [`@eslint/js`](https://registry.npmjs.org/@eslint%2fjs)                                               | 10.0.1    | 2026-02-06      |
| [`@fontsource-variable/geist`](https://registry.npmjs.org/@fontsource-variable%2fgeist)               | 6.0.1     | 2026-12-27      |
| [`@fontsource-variable/geist-mono`](https://registry.npmjs.org/@fontsource-variable%2fgeist-mono)     | 6.0.1     | 2026-12-27      |
| [`@fontsource-variable/montserrat`](https://registry.npmjs.org/@fontsource-variable%2fmontserrat)     | 6.0.1     | 2026-12-27      |
| [`@fontsource-variable/sofia-sans`](https://registry.npmjs.org/@fontsource-variable%2fsofia-sans)     | 6.0.0     | 2026-12-25      |
| [`@opentelemetry/api`](https://registry.npmjs.org/@opentelemetry%2fapi)                               | 1.10.0    | 2026-10-20      |
| [`@playwright/test`](https://registry.npmjs.org/@playwright%2ftest)                                   | 1.66.1    | 2026-12-17      |
| [`@sveltejs/adapter-vercel`](https://registry.npmjs.org/@sveltejs%2fadapter-vercel)                   | 7.0.5     | 2026-11-18      |
| [`@sveltejs/enhanced-img`](https://registry.npmjs.org/@sveltejs%2fenhanced-img)                       | 1.0.2     | 2026-12-22      |
| [`@sveltejs/kit`](https://registry.npmjs.org/@sveltejs%2fkit)                                         | 3.7.0     | 2026-12-22      |
| [`@sveltejs/ts-content-mapper`](https://registry.npmjs.org/@sveltejs%2fts-content-mapper)             | 0.2.2     | 2026-12-21      |
| [`@sveltejs/vite-plugin-svelte`](https://registry.npmjs.org/@sveltejs%2fvite-plugin-svelte)           | 7.4.0     | 2026-12-21      |
| [`@threlte/core`](https://registry.npmjs.org/@threlte%2fcore)                                         | 8.7.0     | 2026-11-02      |
| [`@threlte/extras`](https://registry.npmjs.org/@threlte%2fextras)                                     | 9.25.2    | 2026-12-29      |
| [`@tiptap/core`](https://registry.npmjs.org/@tiptap%2fcore)                                           | 3.35.3    | 2026-12-18      |
| [`@tiptap/extension-character-count`](https://registry.npmjs.org/@tiptap%2fextension-character-count) | 3.35.3    | 2026-12-18      |
| [`@tiptap/extension-color`](https://registry.npmjs.org/@tiptap%2fextension-color)                     | 3.35.3    | 2026-12-18      |
| [`@tiptap/extension-highlight`](https://registry.npmjs.org/@tiptap%2fextension-highlight)             | 3.35.3    | 2026-12-18      |
| [`@tiptap/extension-image`](https://registry.npmjs.org/@tiptap%2fextension-image)                     | 3.35.3    | 2026-12-18      |
| [`@tiptap/extension-link`](https://registry.npmjs.org/@tiptap%2fextension-link)                       | 3.35.3    | 2026-12-18      |
| [`@tiptap/extension-placeholder`](https://registry.npmjs.org/@tiptap%2fextension-placeholder)         | 3.35.3    | 2026-12-18      |
| [`@tiptap/extension-subscript`](https://registry.npmjs.org/@tiptap%2fextension-subscript)             | 3.35.3    | 2026-12-18      |
| [`@tiptap/extension-superscript`](https://registry.npmjs.org/@tiptap%2fextension-superscript)         | 3.35.3    | 2026-12-18      |
| [`@tiptap/extension-table`](https://registry.npmjs.org/@tiptap%2fextension-table)                     | 3.35.3    | 2026-12-18      |
| [`@tiptap/extension-table-cell`](https://registry.npmjs.org/@tiptap%2fextension-table-cell)           | 3.35.3    | 2026-12-18      |
| [`@tiptap/extension-table-header`](https://registry.npmjs.org/@tiptap%2fextension-table-header)       | 3.35.3    | 2026-12-18      |
| [`@tiptap/extension-table-row`](https://registry.npmjs.org/@tiptap%2fextension-table-row)             | 3.35.3    | 2026-12-18      |
| [`@tiptap/extension-task-item`](https://registry.npmjs.org/@tiptap%2fextension-task-item)             | 3.35.3    | 2026-12-18      |
| [`@tiptap/extension-task-list`](https://registry.npmjs.org/@tiptap%2fextension-task-list)             | 3.35.3    | 2026-12-18      |
| [`@tiptap/extension-text-align`](https://registry.npmjs.org/@tiptap%2fextension-text-align)           | 3.35.3    | 2026-12-18      |
| [`@tiptap/extension-text-style`](https://registry.npmjs.org/@tiptap%2fextension-text-style)           | 3.35.3    | 2026-12-18      |
| [`@tiptap/extension-typography`](https://registry.npmjs.org/@tiptap%2fextension-typography)           | 3.35.3    | 2026-12-18      |
| [`@tiptap/extension-underline`](https://registry.npmjs.org/@tiptap%2fextension-underline)             | 3.35.3    | 2026-12-18      |
| [`@tiptap/extension-youtube`](https://registry.npmjs.org/@tiptap%2fextension-youtube)                 | 3.35.3    | 2026-12-18      |
| [`@tiptap/pm`](https://registry.npmjs.org/@tiptap%2fpm)                                               | 3.35.3    | 2026-12-18      |
| [`@tiptap/starter-kit`](https://registry.npmjs.org/@tiptap%2fstarter-kit)                             | 3.35.3    | 2026-12-18      |
| [`@types/d3`](https://registry.npmjs.org/@types%2fd3)                                                 | 7.4.3     | 2023-11-07      |
| [`@types/node`](https://registry.npmjs.org/@types%2fnode)                                             | 26.6.12   | 2026-12-10      |
| [`@types/sanitize-html`](https://registry.npmjs.org/@types%2fsanitize-html)                           | 2.16.2    | 2026-09-28      |
| [`@types/three`](https://registry.npmjs.org/@types%2fthree)                                           | 0.188.0   | 2026-12-21      |
| [`typescript`](https://registry.npmjs.org/typescript)                                                 | 7.1.2     | 2026-12-17      |
| [`@vercel/blob`](https://registry.npmjs.org/@vercel%2fblob)                                           | 3.0.1     | 2026-12-21      |
| [`@vitest/browser-playwright`](https://registry.npmjs.org/@vitest%2fbrowser-playwright)               | 5.1.2     | 2026-11-25      |
| [`auth`](https://registry.npmjs.org/auth)                                                             | 1.7.32    | 2026-12-23      |
| [`axe-core`](https://registry.npmjs.org/axe-core)                                                     | 4.14.1    | 2026-11-16      |
| [`better-auth`](https://registry.npmjs.org/better-auth)                                               | 1.7.32    | 2026-12-23      |
| [`d3`](https://registry.npmjs.org/d3)                                                                 | 7.9.2     | 2026-11-03      |
| [`d3-transition`](https://registry.npmjs.org/d3-transition)                                           | 3.0.2     | 2026-11-03      |
| [`drizzle-kit`](https://registry.npmjs.org/drizzle-kit)                                               | 0.31.11   | 2026-09-21      |
| [`drizzle-orm`](https://registry.npmjs.org/drizzle-orm)                                               | 0.45.4    | 2026-10-08      |
| [`eslint`](https://registry.npmjs.org/eslint)                                                         | 10.17.0   | 2026-12-11      |
| [`eslint-config-prettier`](https://registry.npmjs.org/eslint-config-prettier)                         | 10.2.0    | 2026-12-08      |
| [`eslint-plugin-svelte`](https://registry.npmjs.org/eslint-plugin-svelte)                             | 3.24.1    | 2026-11-07      |
| [`globals`](https://registry.npmjs.org/globals)                                                       | 17.15.1   | 2026-12-21      |
| [`gsap`](https://registry.npmjs.org/gsap)                                                             | 3.15.1    | 2026-11-04      |
| [`lightweight-charts`](https://registry.npmjs.org/lightweight-charts)                                 | 5.4.0     | 2026-12-09      |
| [`mdsvex`](https://registry.npmjs.org/mdsvex)                                                         | 1.2.0     | 2026-12-01      |
| [`phosphor-svelte`](https://registry.npmjs.org/phosphor-svelte)                                       | 3.1.1     | 2026-10-09      |
| [`playwright`](https://registry.npmjs.org/playwright)                                                 | 1.66.1    | 2026-12-17      |
| [`postgres`](https://registry.npmjs.org/postgres)                                                     | 4.4.0     | 2026-12-26      |
| [`resend`](https://registry.npmjs.org/resend)                                                         | 6.51.2    | 2026-12-23      |
| [`sanitize-html`](https://registry.npmjs.org/sanitize-html)                                           | 2.19.0    | 2026-12-16      |
| [`sharp`](https://registry.npmjs.org/sharp)                                                           | 0.35.6    | 2026-11-28      |
| [`shiki`](https://registry.npmjs.org/shiki)                                                           | 4.8.3     | 2026-12-29      |
| [`svelte`](https://registry.npmjs.org/svelte)                                                         | 5.63.0    | 2026-12-20      |
| [`svelte-check`](https://registry.npmjs.org/svelte-check)                                             | 4.8.2     | 2026-12-21      |
| [`svelte-meta-tags`](https://registry.npmjs.org/svelte-meta-tags)                                     | 5.0.3     | 2026-10-06      |
| [`three`](https://registry.npmjs.org/three)                                                           | 0.188.0   | 2026-12-21      |
| [`@typescript/typescript6`](https://registry.npmjs.org/@typescript%2ftypescript6)                     | 6.0.2     | 2026-07-06      |
| [`typescript-eslint`](https://registry.npmjs.org/typescript-eslint)                                   | 8.79.0    | 2026-12-28      |
| [`valibot`](https://registry.npmjs.org/valibot)                                                       | 1.6.0     | 2026-12-04      |
| [`@voidzero-dev/vite-plus-core`](https://registry.npmjs.org/@voidzero-dev%2fvite-plus-core)           | 8.4.5000  | 2026-12-24      |
| [`vite-plus`](https://registry.npmjs.org/vite-plus)                                                   | 1.12.0    | 2026-12-24      |
| [`vitest`](https://registry.npmjs.org/vitest)                                                         | 5.1.2     | 2026-11-25      |
| [`vitest-browser-svelte`](https://registry.npmjs.org/vitest-browser-svelte)                           | 3.1.0     | 2026-09-04      |
| [`zod`](https://registry.npmjs.org/zod)                                                               | 4.6.7     | 2026-10-12      |

## Svelte review

The [official local Svelte MCP](https://svelte.dev/docs/ai/local-setup) ran outside the repository with [`@sveltejs/mcp@0.1.31`](https://registry.npmjs.org/@sveltejs%2fmcp/0.1.31). The review used `list-sections`, `get-documentation` and `svelte-autofixer` with async mode and Svelte 5.63.0. All 136 application components returned empty issue and suggestion lists after the changes.

- [Attachments](https://svelte.dev/docs/svelte/@attach) handle chart redraws, mobile menu scroll locking and admin UI lifecycles.
- [Route resolution](https://svelte.dev/docs/kit/$app-paths) uses typed route IDs, slug parameters and concrete paths checked against the generated application types.
- The CMS homepage remains server-rendered. The gated eBook [remote form](https://svelte.dev/docs/kit/remote-functions) shares validation between client and server and reports request failures. The eBook remains unavailable and no email delivery was enabled.
- The application's admin authentication, CMS, mentorship availability page and commerce restrictions supersede the earlier previews. The existing protected sign-in flow retains its rate limits and role checks.

See [the verification workflow](docs/VITE_PLUS_WORKFLOW.md) for the release commands and authenticated browser test setup.
