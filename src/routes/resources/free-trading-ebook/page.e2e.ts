import { expect, test } from '@playwright/test';

test.describe('Native eBook form', () => {
	test.use({ javaScriptEnabled: false });

	test('renders validation errors and a result when submitted from the static homepage', async ({
		page
	}) => {
		await page.goto('/');
		await page.fill('#firstName', '   ');
		await page.fill('#email', 'demo@example.com');
		await page.selectOption('#profile', { index: 1 });
		await page.click('#ebookForm button[type="submit"]');
		await expect(page.locator('#ebookForm .field-issue')).toHaveText(
			'Please enter your first name.'
		);
		await page.fill('#firstName', 'Sam');
		await page.click('#ebookForm button[type="submit"]');
		await expect(page.locator('#formStatus')).toContainText('Preview only: validated for Sam');
	});
});

test('does not report success when the remote request fails', async ({ page }) => {
	await page.goto('/');
	await page.route('**/_app/remote/**', (route) => route.abort());
	await page.fill('#firstName', 'Sam');
	await page.fill('#email', 'demo@example.com');
	await page.selectOption('#profile', { index: 1 });
	await page.click('#ebookForm button[type="submit"]');
	await expect(page.locator('#ebookForm [role="alert"]')).toContainText('Please try again.');
	await expect(page.locator('#formStatus')).toHaveCount(0);
});
