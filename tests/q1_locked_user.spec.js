const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { CREDENTIALS, MESSAGES } = require('../utils/constants');

// Allure metadata
test.describe('Q1 - Locked Out User Login', () => {
  test(
    'Verify error message when locked_out_user attempts to login',
    {
      annotation: [
        { type: 'feature', description: 'Authentication' },
        { type: 'severity', description: 'critical' },
        { type: 'story', description: 'Locked out user should see error message' },
      ],
    },
    async ({ page }) => {
      const loginPage = new LoginPage(page);

      // Step 1: Navigate to login page
      await test.step('Navigate to SauceDemo login page', async () => {
        await loginPage.goto();
        await expect(page).toHaveURL('https://www.saucedemo.com/');
        await expect(page.locator('.login_logo')).toBeVisible();
      });

      // Step 2: Enter locked_out_user credentials
      await test.step('Enter locked_out_user credentials and click Login', async () => {
        await loginPage.login(
          CREDENTIALS.LOCKED_OUT_USER.username,
          CREDENTIALS.LOCKED_OUT_USER.password
        );
      });

      // Step 3: Verify error message is displayed
      await test.step('Verify locked out error message is displayed', async () => {
        await loginPage.verifyLockedOutError(MESSAGES.LOCKED_OUT_ERROR);

        // Additional assertions
        const errorText = await page.locator('[data-test="error"]').textContent();
        console.log(`✅ Error message displayed: "${errorText.trim()}"`);

        // Verify user is NOT redirected to inventory page
        await expect(page).not.toHaveURL(/inventory/);

        // Verify the error icon is visible on the error message container
        await expect(page.locator('.error-button')).toHaveCount(1);
      });
    }
  );
});
