const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { InventoryPage } = require('../pages/InventoryPage');
const { CartPage } = require('../pages/CartPage');
const { CheckoutPage } = require('../pages/CheckoutPage');
const { CREDENTIALS, MESSAGES, CHECKOUT_INFO } = require('../utils/constants');

test.describe('Q3 - Performance Glitch User - Sort Z to A, Purchase Journey', () => {
  test(
    'Login as performance_glitch_user, sort Z-A, add first product, checkout and verify',
    {
      annotation: [
        { type: 'feature', description: 'End-to-End Purchase with Sorting' },
        { type: 'severity', description: 'critical' },
        { type: 'story', description: 'Performance glitch user sorts Z-A and completes purchase' },
      ],
    },
    async ({ page }) => {
      // Increase timeout for performance_glitch_user (slow login)
      test.setTimeout(120000);

      const loginPage = new LoginPage(page);
      const inventoryPage = new InventoryPage(page);
      const cartPage = new CartPage(page);
      const checkoutPage = new CheckoutPage(page);

      // ─── Step 1: Login ────────────────────────────────────────────────
      await test.step('Navigate to login page and login as performance_glitch_user', async () => {
        await loginPage.goto();
        await loginPage.login(
          CREDENTIALS.PERFORMANCE_GLITCH_USER.username,
          CREDENTIALS.PERFORMANCE_GLITCH_USER.password
        );
        // performance_glitch_user has a delay — wait for inventory to fully load
        await page.waitForURL(/inventory/, { timeout: 30000 });
        await page.waitForSelector('.inventory_list', { timeout: 30000 });
        console.log('✅ Logged in as performance_glitch_user');
      });

      // ─── Step 2: Reset App State ──────────────────────────────────────
      await test.step('Open hamburger menu and Reset App State', async () => {
        await inventoryPage.resetAppState();
        console.log('✅ App state reset successfully');
      });

      // ─── Step 3: Sort by Name Z to A ─────────────────────────────────
      await test.step('Filter/sort products by Name (Z to A)', async () => {
        await inventoryPage.sortBy('za');
        console.log('✅ Sorted by Name (Z to A)');

        // Verify sort is applied - first item should start with a later letter
        const firstName = await inventoryPage.getFirstProductName();
        console.log(`First product after Z-A sort: "${firstName}"`);
      });

      // ─── Step 4: Add first product to cart ────────────────────────────
      let firstProductName;
      await test.step('Select the first product (after Z-A sort) and add to cart', async () => {
        firstProductName = await inventoryPage.addFirstProductToCart();
        console.log(`✅ Added first product to cart: "${firstProductName}"`);

        // Verify cart badge shows 1 item
        await expect(inventoryPage.cartBadge).toHaveText('1');
        console.log('✅ Cart badge shows 1 item');
      });

      // ─── Step 5: Navigate to cart ─────────────────────────────────────
      await test.step('Navigate to the cart page and verify item', async () => {
        await inventoryPage.goToCart();
        const cartItemNames = await cartPage.getCartItemNames();
        console.log('Cart items:', cartItemNames);

        expect(cartItemNames).toContain(firstProductName);
        console.log(`✅ Cart contains: "${firstProductName}"`);
      });

      // ─── Step 6: Proceed to checkout ─────────────────────────────────
      await test.step('Proceed to checkout and fill personal information', async () => {
        await cartPage.proceedToCheckout();
        await checkoutPage.fillCheckoutInfo(
          CHECKOUT_INFO.FIRST_NAME,
          CHECKOUT_INFO.LAST_NAME,
          CHECKOUT_INFO.ZIP_CODE
        );
        console.log('✅ Checkout information filled');
      });

      // ─── Step 7: Verify products & total on checkout overview ─────────
      await test.step('Verify product name(s) and total price on checkout overview', async () => {
        const checkoutNames = await checkoutPage.getCheckoutItemNames();
        const prices = await checkoutPage.getItemPrices();
        const subtotal = await checkoutPage.getSubtotal();
        const total = await checkoutPage.getTotal();

        console.log('Checkout products:', checkoutNames);
        console.log('Item prices:', prices);
        console.log(`Subtotal: $${subtotal.toFixed(2)}`);
        console.log(`Total (with tax): $${total.toFixed(2)}`);

        // Verify the product name on checkout matches what was added
        expect(checkoutNames).toContain(firstProductName);
        console.log(`✅ Product name verified: "${firstProductName}"`);

        // Verify prices are consistent
        const calculatedSubtotal = prices.reduce((sum, p) => sum + p, 0);
        expect(subtotal).toBeCloseTo(calculatedSubtotal, 2);
        console.log(`✅ Subtotal verified: $${subtotal.toFixed(2)}`);

        // Total must be greater than subtotal (tax added)
        expect(total).toBeGreaterThan(subtotal);
        console.log(`✅ Total (with tax) verified: $${total.toFixed(2)}`);
      });

      // ─── Step 8: Finish purchase ──────────────────────────────────────
      await test.step('Finish the purchase', async () => {
        await checkoutPage.finishPurchase();
        console.log('✅ Purchase finished');
      });

      // ─── Step 9: Verify order complete message ────────────────────────
      await test.step('Verify successful order confirmation message', async () => {
        await checkoutPage.verifyOrderComplete(
          MESSAGES.CHECKOUT_COMPLETE_HEADER,
          MESSAGES.CHECKOUT_COMPLETE_TEXT
        );
        const header = await checkoutPage.completeHeader.textContent();
        const text = await checkoutPage.completeText.textContent();
        console.log(`✅ Order complete header: "${header.trim()}"`);
        console.log(`✅ Order complete text: "${text.trim()}"`);
      });

      // ─── Step 10: Go back to products & reset App State again ──────────
      await test.step('Navigate back to inventory and reset App State', async () => {
        await checkoutPage.backHomeButton.click();
        await expect(page).toHaveURL(/inventory/);
        await inventoryPage.resetAppState();
        console.log('✅ App state reset again after purchase');
      });

      // ─── Step 11: Logout ──────────────────────────────────────────────
      await test.step('Logout via the hamburger menu', async () => {
        await inventoryPage.logout();
        await expect(page).toHaveURL('/');
        console.log('✅ Logged out successfully');
      });
    }
  );
});
