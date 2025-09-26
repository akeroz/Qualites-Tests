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
		await expect(page.getByText('Au moins 6 caractères.')).toBeVisible();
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
});


