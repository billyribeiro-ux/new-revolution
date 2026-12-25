import {
	expect,
	test,
	type APIRequestContext,
	type BrowserContext,
	type Page
} from '@playwright/test';
import sharp from 'sharp';
import { isUnlaunchedRoute } from '../../lib/data/launch-gate.ts';

/*
 * Owner-critical image flow, end to end through the real UI:
 * sign in, new post, featured image + inline image from the media library (upload a generated PNG),
 * publishing checklist (docs/BLOG_CONTRACT.md §2.3), Save Draft, reload, Publish, then the public
 * /blog/<slug> (cover img, srcset, og:image, JSON-LD image crops, sitemap). Cleans up after itself.
 *
 * One login for the whole file (login is rate limited to 10 per email per 15 minutes).
 * Needs E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD and the e2e webServer env in playwright.config.ts
 * (ORIGIN = preview origin, MEDIA_STORAGE=disk).
 */

const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD;
const HAS_ADMIN_CREDENTIALS = Boolean(ADMIN_EMAIL && ADMIN_PASSWORD);
const ADMIN_SKIP_REASON =
	'Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD to run the admin image-flow e2e (seed: pnpm db:seed-admin, docs/ADMIN_AND_OPS.md §2).';

const LABEL = 'E2E image flow';
const SITE_ORIGIN = 'https://www.revolutiontradingpros.com';
const TITLE = `${LABEL} publishing check`;
const TAG = 'e2e image flow tag';
const COVER_ALT = 'Generated magenta test rectangle used as the featured image';
const INLINE_ALT = 'Generated magenta test rectangle used as the body image';
const PNG_W = 1600;
const PNG_H = 900;

async function loginAsAdmin(page: Page): Promise<void> {
	if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error(ADMIN_SKIP_REASON);
	await page.goto('/admin/login');
	await page.waitForLoadState('networkidle');
	await page.getByLabel('Email', { exact: true }).fill(ADMIN_EMAIL);
	await page.getByLabel('Password', { exact: true }).fill(ADMIN_PASSWORD);
	await page.getByRole('button', { name: 'Sign in' }).click();
	await page.waitForURL((url) => !url.pathname.startsWith('/admin/login'));
	await page.waitForLoadState('networkidle');
}

async function openSide(page: Page, id: string): Promise<void> {
	const toggle = page.locator(`button[aria-controls="sidebar-panel-${id}"]`);
	if ((await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click();
}

async function openMain(page: Page, id: string): Promise<void> {
	const toggle = page.locator(`button[aria-controls="panel-${id}"]`);
	if ((await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click();
}

/** A PNG with real detail (noise would bloat it; stripes + gradient keep it small and crop-able). */
async function makePng(): Promise<Buffer> {
	const raw = Buffer.alloc(PNG_W * PNG_H * 3);
	for (let y = 0; y < PNG_H; y++) {
		for (let x = 0; x < PNG_W; x++) {
			const o = (y * PNG_W + x) * 3;
			raw[o] = (x * 255) / PNG_W;
			raw[o + 1] = ((x >> 6) & 1) * 120 + 30;
			raw[o + 2] = (y * 255) / PNG_H;
		}
	}
	return sharp(raw, { raw: { width: PNG_W, height: PNG_H, channels: 3 } })
		.png()
		.toBuffer();
}

function bodyHtml(): string {
	const para = (n: number) =>
		`<p>${LABEL} paragraph ${n}. Dealer gamma exposure shapes intraday support and resistance on index futures, and traders who track it plan entries around risk defined levels. Position sizing discipline keeps losses small while winners run, and journaling each session builds a measurable edge over hundreds of samples that can be reviewed later.</p>`;
	return (
		'<h2>Gamma walls explained</h2>' +
		Array.from({ length: 9 }, (_, i) => para(i + 1)).join('') +
		'<p>See <a href="https://www.cboe.com/" target="_blank" rel="noopener noreferrer">Cboe</a> and <a href="https://www.sec.gov/" target="_blank" rel="noopener noreferrer">the SEC</a> for market structure data.</p>' +
		Array.from({ length: 3 }, (_, i) => para(i + 10)).join('')
	);
}

async function fetchImage(
	request: APIRequestContext,
	url: string
): Promise<{ type: string; pixels: number; width: number; height: number }> {
	const res = await request.get(url);
	expect(res.status(), `GET ${url}`).toBe(200);
	const type = res.headers()['content-type'] ?? '';
	const meta = await sharp(await res.body()).metadata();
	return {
		type,
		width: meta.width ?? 0,
		height: meta.height ?? 0,
		pixels: (meta.width ?? 0) * (meta.height ?? 0)
	};
}

test.describe.serial('Admin image flow: upload, feature, insert, publish, public page', () => {
	test.skip(!HAS_ADMIN_CREDENTIALS, ADMIN_SKIP_REASON);
	test.setTimeout(240_000);

	let context: BrowserContext;
	let page: Page;
	let mediaId: string | null = null;
	let postId: string | null = null;
	let slug = '';
	let coverUrl = '';

	test.beforeAll(async ({ browser }) => {
		context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
		page = await context.newPage();
		page.setDefaultTimeout(20_000);
		await loginAsAdmin(page);
	});

	test.afterAll(async ({ baseURL }) => {
		// Leave no data: permanently delete the post (UI), the tag (UI), then the media row and files (API).
		const confirm = (name: string) =>
			page.getByRole('dialog').last().getByRole('button', { name, exact: true });
		const view = async (label: string) => {
			await page.locator('.admin-view-tabs button', { hasText: label }).first().click();
		};
		try {
			if (postId) {
				await page.goto(`/admin/posts/${postId}`);
				await page.waitForLoadState('networkidle');
				await page.getByRole('button', { name: 'Move to Trash', exact: true }).first().click();
				await confirm('Move to Trash').click();
				await page.waitForURL((u) => u.pathname === '/admin/posts');
				await page.waitForLoadState('networkidle');
				await view('Trash');
				const row = page.locator('tr', { hasText: TITLE }).first();
				await row.getByRole('button', { name: 'Delete Permanently', exact: true }).click();
				await confirm('Delete Permanently').click();
				await expect(page.locator('tr', { hasText: TITLE })).toHaveCount(0);
			}
			await page.goto('/admin/posts');
			await page.waitForLoadState('networkidle');
			await view('Tags');
			const tagRow = page.locator('.entity-row', { hasText: TAG }).first();
			await expect(tagRow).toBeVisible();
			await tagRow.getByRole('button', { name: 'Delete', exact: true }).click();
			await confirm('Delete Tag').click();
			await expect(page.locator('.entity-row', { hasText: TAG })).toHaveCount(0);
			if (mediaId) {
				const res = await context.request.delete(`/api/media/${mediaId}`, {
					headers: { Origin: new URL(baseURL ?? 'http://localhost:4173').origin }
				});
				expect(res.status(), 'DELETE /api/media/<id>').toBe(204);
			}
		} finally {
			await context.close();
		}
	});

	test('creates a post with featured and inline images, saves a draft, reloads, and publishes', async () => {
		await page.goto('/admin/posts/new');
		await page.waitForLoadState('networkidle');
		await page.locator('#post-title').fill(TITLE);

		// Author (existing), category (existing), new tag.
		await openSide(page, 'author');
		const authorSelect = page.locator('#sidebar-panel-author select');
		const authorValue = await authorSelect
			.locator('option:not([value=""])')
			.first()
			.getAttribute('value');
		expect(authorValue, 'at least one author exists').toBeTruthy();
		await authorSelect.selectOption(authorValue!);
		await openSide(page, 'categories');
		await page.locator('#sidebar-panel-categories input[type="checkbox"]').first().check();
		await openSide(page, 'tags');
		await page.getByLabel('New tag name').fill(TAG);
		await page.getByLabel('New tag name').press('Enter');
		await expect(page.locator('#sidebar-panel-tags')).toContainText(TAG);

		// Body (clear the placeholder first), then excerpt, SEO, FAQ.
		await page.locator('.tiptap').first().click();
		await page.keyboard.press('ControlOrMeta+A');
		await page.keyboard.press('Delete');
		await page.getByRole('button', { name: 'HTML Source' }).click();
		await page.getByLabel('HTML source').fill(bodyHtml());
		await page.getByRole('button', { name: 'Visual Mode' }).click();
		await expect(page.locator('.tiptap').first()).toContainText(`${LABEL} paragraph 12`);
		await page
			.locator('#post-excerpt')
			.fill(`${LABEL}: a generated post that checks images end to end.`);
		await openMain(page, 'seo');
		await page.locator('#post-meta-title').fill(`${LABEL} publishing check`);
		await page.locator('#post-meta-title').press('Tab');
		await page
			.locator('textarea[maxlength="155"]')
			.fill(
				`${LABEL}: a generated test post that proves the featured image, the inline image and the structured data work from upload to public page.`
			);
		await page.getByLabel('Focus Keyword').fill('e2e image flow');
		await openMain(page, 'faq');
		for (let i = 1; i <= 3; i++) {
			await page.getByRole('button', { name: '+ Add FAQ Item' }).click();
			await page
				.getByLabel(`FAQ question ${i}`)
				.fill(`${LABEL} question ${i}: what does this check?`);
			await page
				.getByLabel(`FAQ answer ${i}`)
				.fill(
					`${LABEL} answer ${i}: this check confirms the FAQ text is visible to readers on the article page.`
				);
		}

		// Featured image: upload a generated PNG in the media library, select it, set alt.
		await openSide(page, 'featuredImage');
		await page.getByRole('button', { name: 'Choose from Media Library' }).click();
		const library = page.locator('.media-library-root').first();
		await library.getByRole('tab', { name: 'Upload Files' }).click();
		const buffer = await makePng();
		const [upload] = await Promise.all([
			page.waitForResponse(
				(r) => r.url().includes('/api/media/upload') && r.request().method() === 'POST'
			),
			library.locator('input[type="file"]').setInputFiles({
				name: 'e2e-image-flow.png',
				mimeType: 'image/png',
				buffer
			})
		]);
		expect(upload.status()).toBe(201);
		const uploaded = (await upload.json()) as { id?: string; item?: { id?: string } };
		mediaId = uploaded.id ?? uploaded.item?.id ?? null;
		expect(mediaId, 'upload response carries the media id').toBeTruthy();
		await page.waitForLoadState('networkidle');
		await library.locator('button.media-card').first().click();
		await library.getByRole('button', { name: 'Insert Into Post' }).click();
		await expect(library).toHaveCount(0);
		const panel = page.getByTestId('featured-image-panel');
		coverUrl = await panel.getByLabel('Cover Image URL').inputValue();
		expect(coverUrl).toMatch(/\/media\//);
		await panel.getByLabel(/Alt Text/).fill(COVER_ALT);

		// Inline image through the toolbar Image button and the same library item.
		await page.locator('.tiptap p').first().click();
		await page.getByRole('button', { name: 'Image', exact: true }).click();
		const inlineLibrary = page.locator('.media-library-root').first();
		await inlineLibrary.locator('button.media-card').first().click();
		await inlineLibrary.getByRole('button', { name: 'Insert Into Post' }).click();
		await expect(inlineLibrary).toHaveCount(0);
		const editorImg = page.locator('.tiptap img').first();
		await expect(editorImg).toBeVisible();
		await page.getByRole('button', { name: /Add alt text: this image/ }).click();
		const menu = page.getByTestId('image-control-menu');
		await menu.getByLabel(/Alt text/).fill(INLINE_ALT);
		await menu.getByRole('button', { name: 'Save', exact: true }).click();
		await expect(editorImg).toHaveAttribute('alt', INLINE_ALT);

		// Save Draft: the editor moves to /admin/posts/<id>.
		await page.getByRole('button', { name: 'Save Draft', exact: true }).first().click();
		await page.waitForURL(/\/admin\/posts\/\d+$/);
		await page.waitForLoadState('networkidle');
		postId = new URL(page.url()).pathname.split('/').pop()!;
		// The old create editor reports "All changes saved" before its fire-and-forget goto
		// finishes. "Ready" belongs to the newly mounted saved editor; URL/network idle alone
		// allowed Firefox's reload to interrupt that navigation (NS_BINDING_ABORTED).
		await expect(page.locator('.autosave-indicator')).toHaveText('Ready');
		await expect(page.locator('#post-title')).toHaveValue(TITLE);

		// Reload: featured image + inline image persisted.
		await page.reload();
		await page.waitForLoadState('networkidle');
		const reloadedPanel = page.getByTestId('featured-image-panel');
		await expect(reloadedPanel.getByLabel('Cover Image URL')).toHaveValue(coverUrl);
		await expect(reloadedPanel.getByLabel(/Alt Text/)).toHaveValue(COVER_ALT);
		const reloadedImg = page.locator('.tiptap img').first();
		await expect(reloadedImg).toBeVisible();
		await expect(reloadedImg).toHaveAttribute('alt', INLINE_ALT);
		expect(
			await reloadedImg.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth)
		).toBeGreaterThan(0);

		// Saving a draft must not place its card on either public discovery surface.
		for (const path of ['/', '/blog']) {
			const draftListing = await context.request.get(path);
			expect(draftListing.status()).toBe(200);
			expect(await draftListing.text()).not.toContain(`data-post-id="${postId}"`);
		}

		// Publish (the SEO gate must pass).
		slug = await page.locator('#post-slug').inputValue();
		expect(slug).toBeTruthy();
		await page.getByRole('button', { name: 'Publish', exact: true }).first().click();
		const gate = page.locator('.editor-alert.is-gate');
		await expect
			.poll(
				async () =>
					(await gate.count())
						? 'blocked: ' + (await gate.innerText())
						: new URL(page.url()).pathname,
				{ timeout: 20_000 }
			)
			.not.toMatch(/^\/admin\/posts\/\d+$/);
		expect(await gate.count(), 'publish gate did not block').toBe(0);
		await page.waitForLoadState('networkidle');
		await expect(page.locator('tr', { hasText: TITLE }).first()).toContainText(/published/i);
	});

	test('publishing automatically adds one real card to homepage and blog without a rebuild', async ({
		request
	}, testInfo) => {
		for (const path of ['/', '/blog']) {
			const response = await request.get(path);
			expect(response.status()).toBe(200);
			expect(response.headers()['cache-control']).toContain('no-store');
			const html = await response.text();
			expect(html).toContain(`data-post-id="${postId}"`);
			expect(html).toContain(TITLE);
			const graphs = [
				...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)
			].flatMap(
				(match) =>
					(JSON.parse(match[1]) as { '@graph'?: Record<string, unknown>[] })['@graph'] ?? []
			);
			if (path === '/blog') {
				const articleUrl = `${SITE_ORIGIN}/blog/${slug}`;
				const articleId = `${articleUrl}#article`;
				const blog = graphs.find((node) => node['@type'] === 'Blog');
				expect(blog?.blogPost).toContainEqual({ '@id': articleId });
				expect(graphs.filter((node) => node['@id'] === articleId)).toEqual([
					expect.objectContaining({
						'@type': 'BlogPosting',
						headline: TITLE,
						url: articleUrl
					})
				]);
			} else if (isUnlaunchedRoute('/blog')) {
				expect(graphs.some((node) => String(node['@id']).endsWith('/#latest-blogs'))).toBe(false);
			}
			for (const width of [320, 1440]) {
				await page.setViewportSize({ width, height: 1000 });
				await page.goto(path);
				const card = page.locator(`.blog-post-card[data-post-id="${postId}"]`);
				await expect(card).toHaveCount(1);
				await card.scrollIntoViewIfNeeded();
				await expect(card).toBeVisible();
				await expect(card.locator('h3 a')).toHaveAttribute('href', new RegExp(`/blog/${slug}$`));
				const image = card.locator('img');
				await expect(image).toHaveAttribute('alt', COVER_ALT);
				if (
					path === '/blog' &&
					width === 1440 &&
					(await card.evaluate((el) => el.classList.contains('is-lead')))
				) {
					const media = await image.evaluate((img) => {
						const rect = img.getBoundingClientRect();
						return { ratio: rect.width / rect.height, fit: getComputedStyle(img).objectFit };
					});
					expect(media.ratio).toBeCloseTo(16 / 9, 1);
					expect(media.fit).toBe('contain');
				}
				await expect
					.poll(() =>
						image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)
					)
					.toBe(true);
				expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
					true
				);
				await testInfo.attach(`cms-card-${path === '/' ? 'home' : 'blog'}-${width}.png`, {
					body: await card.screenshot(),
					contentType: 'image/png'
				});
			}
		}
	});

	test('keeps wide CMS tables and code locally scrollable without widening the article', async () => {
		const request = context.request;
		const endpoint = `/api/admin/posts/${postId}`;
		const before = await request.get(endpoint);
		expect(before.status()).toBe(200);
		const { post: original } = (await before.json()) as {
			post: { content: string; updatedAt: string };
		};
		const table =
			'<div class="table-scroll"><table><caption>Execution comparison</caption><thead><tr>' +
			'<th scope="col">Structure</th><th scope="col">Example legs</th><th scope="col">Premium</th>' +
			'<th scope="col">Maximum loss</th><th scope="col">Maximum profit</th></tr></thead><tbody><tr>' +
			'<th scope="row">Short iron condor</th><td>Buy 7645 put, sell 7655 put; sell 7745 call, buy 7755 call</td>' +
			'<td>3.00 credit</td><td>$700</td><td>$300</td></tr></tbody></table></div>';
		const longCodeLine = `const settlementReview = "${'verify-before-expiration-'.repeat(10)}";`;
		const richContent = `${original.content}<h2>Execution comparison</h2>${table}<pre><code class="language-javascript">${longCodeLine}</code></pre>`;
		const headers = { Origin: new URL(page.url()).origin };
		const patched = await request.patch(endpoint, {
			headers,
			data: { content: richContent, expectedUpdatedAt: original.updatedAt }
		});
		expect(patched.status()).toBe(200);
		const { post: saved } = (await patched.json()) as { post: { updatedAt: string } };
		try {
			for (const width of [320, 375, 768, 1440]) {
				await page.setViewportSize({ width, height: 1000 });
				await page.goto(`/blog/${slug}`);
				await page.evaluate(() => document.fonts.ready);
				const tableScroll = page.locator('.article-prose .table-scroll');
				await expect(tableScroll.getByRole('table')).toHaveCount(1);
				await expect(tableScroll.getByRole('columnheader')).toHaveCount(5);
				await expect(tableScroll.getByRole('rowheader')).toHaveText('Short iron condor');
				const code = page.locator('.article-prose pre').last();
				await expect(code).toHaveText(longCodeLine);
				if (width <= 375) {
					for (const region of [tableScroll, code]) {
						const scroll = await region.evaluate((el) => {
							el.scrollLeft = el.scrollWidth;
							return { left: el.scrollLeft, width: el.clientWidth, content: el.scrollWidth };
						});
						expect(scroll.content).toBeGreaterThan(scroll.width);
						expect(scroll.left).toBeGreaterThan(0);
					}
				}
				expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
					true
				);
			}
		} finally {
			const restored = await request.patch(endpoint, {
				headers,
				data: { content: original.content, expectedUpdatedAt: saved.updatedAt }
			});
			expect(restored.status()).toBe(200);
		}
	});

	test('aligns every blog surface with the shared site container from mobile to ultrawide', async ({
		request
	}, testInfo) => {
		await page.goto(`/blog/${slug}`);
		const categoryHref = await page.locator('.article-category-badge').getAttribute('href');
		const tagHref = await page
			.locator('.article-tag-list a', { hasText: TAG })
			.getAttribute('href');
		expect(categoryHref).toBeTruthy();
		expect(tagHref).toBeTruthy();
		const routes = [
			{ name: 'index', href: '/blog' },
			{ name: 'search', href: '/blog?search=E2E' },
			{ name: 'category', href: categoryHref! },
			{ name: 'tag', href: tagHref! },
			{ name: 'article', href: `/blog/${slug}` }
		];
		for (const route of routes) {
			expect((await request.get(route.href)).status()).toBe(200);
			for (const width of [320, 375, 768, 1179, 1180, 1181, 1440, 1536, 2440, 2800, 3000]) {
				await page.setViewportSize({ width, height: 1000 });
				await page.goto(route.href);
				await expect(page.locator('main h1')).toHaveCount(1);
				const reference = await page.locator('header.nav-shell > .container.nav').boundingBox();
				expect(reference).not.toBeNull();
				const shells = await page.locator('main .container').evaluateAll((elements) =>
					elements.map((el) => {
						const rect = el.getBoundingClientRect();
						return { x: rect.x, width: rect.width };
					})
				);
				expect(shells.length).toBeGreaterThan(0);
				for (const shell of shells) {
					expect(Math.abs(shell.x - reference!.x)).toBeLessThan(1);
					expect(Math.abs(shell.width - reference!.width)).toBeLessThan(1);
				}
				if (width >= 1536) {
					// The stable scrollbar gutter consumes viewport space. The shared frame caps
					// available layout width, rather than overflowing that reserved gutter.
					const { availableStart, availableWidth, maximumWidth } = await page.evaluate(() => ({
						availableStart: document.documentElement.getBoundingClientRect().x,
						availableWidth: document.documentElement.getBoundingClientRect().width,
						maximumWidth: 96 * parseFloat(getComputedStyle(document.documentElement).fontSize)
					}));
					const frameWidth = Math.min(maximumWidth, availableWidth);
					expect(reference!.width).toBe(frameWidth);
					expect(reference!.x).toBe(availableStart + (availableWidth - frameWidth) / 2);
				}
				if (route.name !== 'article') {
					const innerEdge = await page
						.locator('header.nav-shell > .container.nav')
						.evaluate(
							(el) =>
								el.getBoundingClientRect().x + parseFloat(getComputedStyle(el).paddingInlineStart)
						);
					const heading = await page.locator('main h1').boundingBox();
					expect(heading!.x).toBeCloseTo(innerEdge, 0);
					expect(await page.locator('main aside').count()).toBe(0);
					const cardWidths = await page.locator('main .blog-post-card').evaluateAll((cards) =>
						cards.map((card) => ({
							width: card.getBoundingClientRect().width,
							lead: card.classList.contains('is-lead')
						}))
					);
					for (const card of cardWidths)
						expect(card.width).toBeLessThanOrEqual(card.lead ? 1200 : 400);
				}
				expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
					true
				);
				if (route.name === 'article') {
					const prose = await page.locator('.article-prose').boundingBox();
					expect(prose).not.toBeNull();
					expect(prose!.width).toBeLessThanOrEqual(1424);
				}
				if (
					(width === 2440 && ['index', 'article'].includes(route.name)) ||
					(width === 320 && ['category', 'tag'].includes(route.name))
				) {
					await testInfo.attach(`layout-${route.name}-${width}.png`, {
						body: await page.screenshot({ fullPage: true }),
						contentType: 'image/png'
					});
				}
			}
		}
	});

	test('loads uncropped card media with cold DPR1/2 candidates on every discovery surface', async ({
		browser,
		baseURL
	}, testInfo) => {
		await page.goto(`/blog/${slug}`);
		const categoryHref = await page.locator('.article-category-badge').getAttribute('href');
		const tagHref = await page
			.locator('.article-tag-list a', { hasText: TAG })
			.getAttribute('href');
		const routes = [
			'/',
			'/blog',
			new URL(categoryHref!, page.url()).pathname,
			new URL(tagHref!, page.url()).pathname
		];
		const measurements: Array<Record<string, unknown>> = [];
		const scenarios = routes.flatMap((route) =>
			[320, 768, 2440].flatMap((width) =>
				[1, 2].map((dpr) => ({ route, width, dpr, rootSize: 16 }))
			)
		);
		// The first route exercises regular/lazy media; the unique search result exercises wide/eager media.
		for (const route of ['/blog', `/blog?search=${encodeURIComponent(TITLE)}`])
			for (const dpr of [1, 2]) scenarios.push({ route, width: 2440, dpr, rootSize: 32 });
		for (const { route, width, dpr, rootSize } of scenarios) {
			// Every route/viewport/density starts with an empty cache. A reused context can legally retain a larger image.
			const cold = await browser.newContext({
				baseURL,
				viewport: { width, height: 1000 },
				deviceScaleFactor: dpr
			});
			try {
				const candidatePage = await cold.newPage();
				await candidatePage.addInitScript((size) => {
					const apply = () => {
						if (!document.documentElement) return false;
						document.documentElement.style.fontSize = `${size}px`;
						return true;
					};
					if (!apply()) {
						const observer = new MutationObserver(() => {
							if (apply()) observer.disconnect();
						});
						observer.observe(document, { childList: true, subtree: true });
					}
				}, rootSize);
				await candidatePage.goto(route);
				const card = candidatePage.locator(`.blog-post-card[data-post-id="${postId}"]`);
				await card.scrollIntoViewIfNeeded();
				const image = card.locator('img');
				await expect.poll(() => image.getAttribute('sizes')).toMatch(/^\d+px$/);
				await expect
					.poll(() =>
						image.evaluate((img: HTMLImageElement, density) => {
							const entries = img.srcset.split(',').map((part) => part.trim().split(/\s+/));
							const available = entries.map(([, descriptor]) => Number.parseInt(descriptor));
							const selected = entries.find(
								([url]) => new URL(url, document.baseURI).href === img.currentSrc
							);
							const selectedWidth = Number.parseInt(selected?.[1] ?? '0');
							return (
								selectedWidth >=
								Math.min(
									Math.max(...available),
									Math.floor(img.getBoundingClientRect().width * density)
								)
							);
						}, dpr)
					)
					.toBe(true);
				await expect
					.poll(() =>
						image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)
					)
					.toBe(true);
				const media = await image.evaluate((img: HTMLImageElement) => {
					const box = img.getBoundingClientRect();
					const link = img.parentElement!.getBoundingClientRect();
					return {
						src: img.currentSrc,
						srcset: img.srcset,
						sizes: img.sizes,
						width: box.width,
						height: box.height,
						linkWidth: link.width,
						linkHeight: link.height,
						fit: getComputedStyle(img).objectFit,
						padding: getComputedStyle(img.parentElement!).paddingBlockStart,
						lead: img.closest('article')!.classList.contains('is-lead')
					};
				});
				expect(media.fit).toBe('contain');
				expect(media.padding).toBe('0px');
				expect(media.width / media.height).toBeCloseTo(16 / 9, 2);
				expect(media.height).toBeCloseTo(media.linkHeight, 1);
				expect(media.width).toBeCloseTo(media.linkWidth, 1);
				expect(Number.parseFloat(media.sizes)).toBe(Math.ceil(media.width));
				const response = await cold.request.get(media.src);
				expect(response.status()).toBe(200);
				const bytes = await response.body();
				const decoded = await sharp(bytes).metadata();
				const candidates = media.srcset
					.split(',')
					.map((item) => Number(item.trim().match(/\s(\d+)w$/)?.[1]))
					.filter(Boolean)
					.sort((a, b) => a - b);
				const maximum = candidates.at(-1)!;
				const needed = Math.min(maximum, Math.floor(media.width * dpr));
				const nextCandidate = candidates.find((candidate) => candidate >= needed) ?? maximum;
				expect(decoded.width).toBeGreaterThanOrEqual(needed);
				expect(decoded.width).toBeLessThanOrEqual(nextCandidate);
				measurements.push({
					route,
					viewport: width,
					dpr,
					rootSize,
					...media,
					decodedWidth: decoded.width,
					decodedHeight: decoded.height,
					bytes: bytes.length
				});
			} finally {
				await cold.close();
			}
		}
		await testInfo.attach('cold-card-media.json', {
			body: Buffer.from(JSON.stringify(measurements, null, 2)),
			contentType: 'application/json'
		});
	});

	test('public post serves the cover, srcset, og:image, 3 JSON-LD crops, body image and launch-aware sitemap', async () => {
		const request = context.request;
		const res = await page.goto(`/blog/${slug}`);
		expect(res?.status()).toBe(200);
		await page.waitForLoadState('networkidle');

		const cover = page.locator('.article-cover-img').first();
		const src = await cover.getAttribute('src');
		expect(src).toContain('/media/');
		expect(Number(await cover.getAttribute('width'))).toBeGreaterThan(0);
		expect(Number(await cover.getAttribute('height'))).toBeGreaterThan(0);
		expect((await cover.getAttribute('alt'))?.trim()).toBe(COVER_ALT);
		const srcset = await cover.getAttribute('srcset');
		expect(srcset, 'cover has a srcset').toBeTruthy();
		const entries = srcset!.split(',').map((s) => s.trim().split(/\s+/)[0]);
		expect(entries.length).toBeGreaterThanOrEqual(1);
		for (const url of entries) {
			const img = await fetchImage(request, url);
			expect(img.type, url).toContain('image/webp');
		}

		const og = await page.locator('meta[property="og:image"]').first().getAttribute('content');
		expect(og).toBe(coverUrl);

		const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
		const nodes = ld.flatMap((t) => {
			const data = JSON.parse(t) as { '@graph'?: Record<string, unknown>[] };
			return data['@graph'] ?? [data as Record<string, unknown>];
		});
		const posting = nodes.find((n) => n['@type'] === 'BlogPosting') as
			| {
					headline: string;
					'@id': string;
					image?: { '@type': string; url: string; width?: number; height?: number }[];
			  }
			| undefined;
		expect(posting, 'BlogPosting node').toBeTruthy();
		expect(posting!.headline).toBe(TITLE);
		expect(posting!['@id']).toBe(`${SITE_ORIGIN}/blog/${slug}#article`);
		const images = posting!.image;
		expect(Array.isArray(images)).toBe(true);
		expect(images).toHaveLength(3);
		const ratios: number[] = [];
		for (const image of images!) {
			expect(image['@type']).toBe('ImageObject');
			const got = await fetchImage(request, image.url);
			expect(got.type, image.url).toContain('image/');
			expect(got.pixels, `${image.url} pixels`).toBeGreaterThanOrEqual(50_000);
			ratios.push(got.width / got.height);
		}
		const near = (a: number, b: number) => Math.abs(a - b) < 0.02;
		expect(ratios.some((r) => near(r, 16 / 9))).toBe(true);
		expect(ratios.some((r) => near(r, 4 / 3))).toBe(true);
		expect(ratios.some((r) => near(r, 1))).toBe(true);

		const bodyImg = page.locator('.prose-base img').first();
		await expect(bodyImg).toHaveAttribute('src', /\/media\//);
		await expect(bodyImg).toHaveAttribute('alt', INLINE_ALT);
		const bodySrc = (await bodyImg.getAttribute('src'))!;
		expect((await fetchImage(request, bodySrc)).pixels).toBeGreaterThan(0);

		const sitemap = await (await request.get('/sitemap.xml')).text();
		const canonical = page.locator('head link[rel="canonical"]');
		await expect(canonical).toHaveCount(1);
		await expect(canonical).toHaveAttribute('href', `${SITE_ORIGIN}/blog/${slug}`);
		if (isUnlaunchedRoute(`/blog/${slug}`)) {
			// The launch gate excludes noindex content and its images from discovery.
			await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
				'content',
				'noindex, follow'
			);
			expect(sitemap).not.toContain(`/blog/${slug}</loc>`);
			expect(sitemap).not.toContain(`<image:loc>${coverUrl}</image:loc>`);
		} else {
			expect(sitemap).toContain(`/blog/${slug}</loc>`);
			expect(sitemap).toContain(`<image:loc>${coverUrl}</image:loc>`);
		}
		expect(sitemap).not.toContain('<image:title>');
	});
});
