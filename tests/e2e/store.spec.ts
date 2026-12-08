import { expect, test } from "@playwright/test";

test("browses the catalog and adds a product to the cart", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Objects with a longer life." })).toBeVisible();
  await page.getByRole("link", { name: "Shop the edit" }).click();
  await expect(page.getByRole("heading", { name: "Filters" })).toBeVisible();
  await page.getByRole("link", { name: "Merino Crew" }).first().click();
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByText("Added to cart")).toBeVisible();
  await page.goto("/cart");
  await expect(page.getByRole("heading", { name: "Cart" })).toBeVisible();
  await expect(page.getByText("Merino Crew")).toBeVisible();
});

test("signs in as the seeded customer and opens account orders", async ({ page }) => {
  const email = process.env.SEED_CUSTOMER_EMAIL ?? "customer@glideglance.test";
  const password = process.env.SEED_CUSTOMER_PASSWORD;
  test.skip(!password, "SEED_CUSTOMER_PASSWORD is required for auth e2e");

  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password!);
  await page.getByRole("button", { name: /sign in/i }).click();
  await page.waitForURL((url) => !url.pathname.includes("/login"));
  await page.goto("/account/orders");
  await expect(page.getByRole("heading", { name: /orders/i })).toBeVisible();
});

test("adds a product to the wishlist from the product page", async ({ page }) => {
  await page.goto("/products");
  await page.getByRole("link", { name: "Merino Crew" }).first().click();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText(/saved to wishlist/i)).toBeVisible();
  await page.goto("/wishlist");
  await expect(page.getByText("Merino Crew")).toBeVisible();
});

test("admin overview requires an admin session", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/login/);
});
