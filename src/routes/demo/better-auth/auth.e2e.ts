import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
	test.describe(javaScriptEnabled ? 'Enhanced auth' : 'Native auth', () => {
		test.use({ javaScriptEnabled });

		test('validates registration before creating an account', async ({ page }) => {
			await page.goto('/demo/better-auth');
			await expect(page).toHaveURL(/\/demo\/better-auth\/login$/);
			await page.getByLabel('Email').fill('demo@example.com');
			await page.getByLabel('Password').fill('example-only');
			await page.getByRole('button', { name: 'Register' }).click();
			await expect(page.getByRole('alert')).toHaveText('Enter a name to register.');
			if (!javaScriptEnabled) {
				await expect(page.getByLabel('Password')).toHaveValue('');
				await expect(page.getByLabel('Email')).toHaveValue('demo@example.com');
			}
		});
	});
}
