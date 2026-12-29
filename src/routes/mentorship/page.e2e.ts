import { expect, test } from '@playwright/test';

test('the mentorship preview keeps application details in the browser', async ({ page }) => {
	await page.goto('/mentorship');
	const posts: string[] = [];
	page.on('request', (request) => {
		if (request.method() === 'POST') posts.push(request.url());
	});
	await page.locator('#applicant-name').fill('Example');
	await page.locator('#applicant-email').fill('demo@example.com');
	await page.locator('#applicant-phone').fill('555 0100');
	await page.locator('#applicant-bottleneck').fill('Sample answer');
	await page.getByRole('checkbox').check();
	await page.getByRole('button', { name: 'Check Application Preview' }).click();
	await expect(page.getByRole('status')).toContainText('No application was sent or saved.');
	expect(posts).toEqual([]);
});
