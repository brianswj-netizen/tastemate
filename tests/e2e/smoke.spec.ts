import { expect, test } from "@playwright/test";

test("zero-prompt sample scan path", async ({ page }) => {
  await page.goto("/ko/onboarding");
  await page.getByRole("button", { name: /건너뛰기|Skip/i }).click();
  await expect(page.getByText(/TasteMate|메뉴 스캔|Scan/i).first()).toBeVisible();

  await page.getByRole("button", { name: /샘플 메뉴|Sample menu/i }).click();
  await expect(page.getByText(/Zero-Prompt|자동 정리/i).first()).toBeVisible({
    timeout: 20_000,
  });
  await expect(page.getByText(/에다마메|Edamame|枝豆/i).first()).toBeVisible();
});
