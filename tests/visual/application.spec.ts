import { expect, test } from "@playwright/test";

test("aplicação mantém o baseline visual", async ({ page }) => {
  test.skip(
    !process.env.MEDIAOS_BASE_URL,
    "Defina MEDIAOS_BASE_URL quando uma interface local existir.",
  );

  await page.goto("/");
  await expect(page).toHaveScreenshot("application-home.png", {
    fullPage: true,
  });
});

