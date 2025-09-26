import { test, expect } from '@playwright/test';

test.describe('Signup form', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/');
		await page.evaluate(() => localStorage.clear());
	});

	test('shows validation errors for empty fields', async ({ page }) => {
		await page.click('button[type="submit"]');
		await expect(page.getByText("Le nom d'utilisateur est requis.")).toBeVisible();
		await expect(page.getByText("L'email est requis.")).toBeVisible();
		await expect(page.getByText('Le mot de passe est requis.')).toBeVisible();
	});

	test('rejects invalid email and short password', async ({ page }) => {
		await page.fill('#username', 'arthur');
		await page.fill('#email', 'invalid-email');
		await page.fill('#password', '123');
		await page.click('button[type="submit"]');
		await expect(page.getByText("L'email n'est pas valide.")).toBeVisible();
		await expect(page.locator('#password-error')).toHaveText('Au moins 6 caractères.');
	});

	test('creates account successfully and stores in localStorage', async ({ page }) => {
		await page.fill('#username', 'arthur');
		await page.fill('#email', 'arthur@example.com');
		await page.fill('#password', 'secret123');
		await page.click('button[type="submit"]');

		await expect(page.getByText('Compte créé avec succès.')).toBeVisible();

		const users = await page.evaluate(() => JSON.parse(localStorage.getItem('signupUsers') || '[]'));
		expect(users.length).toBe(1);
		expect(users[0]).toMatchObject({ username: 'arthur', email: 'arthur@example.com' });
	});

	test('clears errors when fields become valid', async ({ page }) => {
		await page.click('button[type="submit"]');
		await expect(page.locator('#username-error')).toContainText("requis");
		await page.fill('#username', 'valid');
		await page.fill('#email', 'invalid');
		await page.fill('#password', '123');
		await page.click('button[type="submit"]');
		await expect(page.locator('#username-error')).toHaveText('');
		await page.fill('#email', 'valid@example.com');
		await page.fill('#password', '123456');
		await page.click('button[type="submit"]');
		await expect(page.locator('#email-error')).toHaveText('');
		await expect(page.locator('#password-error')).toHaveText('');
	});

	test('trims whitespace and accepts boundary length password (6)', async ({ page }) => {
		await page.fill('#username', '  alice  ');
		await page.fill('#email', '  alice@example.com  ');
		await page.fill('#password', 'abcdef');
		await page.click('button[type="submit"]');
		await expect(page.getByText('Compte créé avec succès.')).toBeVisible();
		const users = await page.evaluate(() => JSON.parse(localStorage.getItem('signupUsers') || '[]'));
		const last = users[users.length - 1];
		expect(last.username).toBe('alice');
		expect(last.email).toBe('alice@example.com');
	});

	test('multiple signups append to localStorage', async ({ page }) => {
		async function submit(u: string, e: string, p: string) {
			await page.fill('#username', u);
			await page.fill('#email', e);
			await page.fill('#password', p);
			await page.click('button[type="submit"]');
		}
		await submit('u1', 'u1@example.com', 'secret1');
		await submit('u2', 'u2@example.com', 'secret2');
		const users = await page.evaluate(() => JSON.parse(localStorage.getItem('signupUsers') || '[]'));
		expect(users.length).toBeGreaterThanOrEqual(2);
		expect(users.slice(-2)).toMatchObject([
			{ username: 'u1', email: 'u1@example.com' },
			{ username: 'u2', email: 'u2@example.com' }
		]);
	});
});


