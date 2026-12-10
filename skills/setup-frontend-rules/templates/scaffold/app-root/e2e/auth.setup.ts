// frontend-rules: auth-setup v1
import { expect, test as setup } from "@playwright/test"

const authFile = "e2e/.auth/user.json"

// Signs in once through the UI as the seeded e2e user and saves the session for every test.
// Adjust the path, labels and button name to your sign-in page.
setup("sign in", async ({ page }) => {
  await page.goto("/sign-in")
  await page.getByLabel("Email").fill(process.env.E2E_EMAIL ?? "")
  await page.getByLabel("Password").fill(process.env.E2E_PASSWORD ?? "")
  await page.getByRole("button", { name: "Sign in" }).click()
  await expect(page).not.toHaveURL(/\/sign-in/)
  await page.context().storageState({ path: authFile })
})
