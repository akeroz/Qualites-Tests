import test, { expect, Page } from "@playwright/test";

async function acceptCookies(page: Page) {
  // On localise le bouton "Accepter les cookies" et on clique dessus
  const acceptCookiesButton = page.getByRole("button", { name: "Consent" });

  // On vérifie si le bouton est visible avant de cliquer
  if (await acceptCookiesButton.isVisible()) {
    await acceptCookiesButton.click();
  }
}

test.describe("Ecommerce's product page", () => {
  // Avant chaque test, on va sur la page d'accueil du site ecommerce
  // et on accepte les cookies
  test.beforeEach(async ({ page }) => {
    // On va sur la page d'accueil du site ecommerce
    await page.goto("https://automationexercise.com/");
    await acceptCookies(page);
  });

  test("should go to product page", async ({ page }) => {
    // Ceci est un Locator, il permet de localiser un élément de la page
    // https://playwright.dev/docs/api/class-framelocator#frame-locator-get-by-label
    // Ici nous localisons le lien vers la page products.
    const nav = page.getByRole("navigation");

    await expect(nav).toBeVisible();
  });

  test("should add a product to cart and show correct info", async ({ page }) => {
    // Aller à la page produits
    await page.getByRole("link", { name: /products/i }).click();
    await expect(page).toHaveURL(/.*products/i);

    // Ouvrir la page de détails d'un produit connu (Blue Top = id 1)
    await page.goto("https://automationexercise.com/product_details/1");

    // Ajouter le produit au panier
    await page.getByRole("button", { name: /add to cart/i }).click();

    // Ouvrir la page du panier depuis le modal
    await page.getByRole("link", { name: /view cart/i }).click();
    await expect(page).toHaveURL(/.*view_cart/i);

    // Vérifier que le produit est bien dans le panier avec les infos visibles
    const cartTable = page.locator("#cart_info_table");
    await expect(cartTable).toBeVisible();

    // Vérifier le nom du produit (Blue Top)
    const productRow = cartTable.locator("tbody tr").filter({ hasText: "Blue Top" }).first();
    await expect(productRow).toBeVisible();

    // Vérifier la quantité (1)
    await expect(productRow).toContainText("1");
  });
});
