const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { InventoryPage } = require('../pages/InventoryPage');
const { CartPage } = require('../pages/CartPage');
const { CheckoutPage } = require('../pages/CheckoutPage');
const { CREDENTIALS, MESSAGES, CHECKOUT_INFO, Q2_PRODUCTS } = require('../utils/constants');

test.describe('Q2 - Standard User Full Purchase Journey', () => {
  test(
    'Login, reset state, add 3 items, checkout, verify, finish, reset and logout',
    {
      annotation: [
        { type: 'feature', description: 'End-to-End Purchase' },
        { type: 'severity', description: 'blocker' },
        { type: 'story', description: 'Standard user completes a full purchase journey' },
      ],
    },
    async ({ page }) => {
      const loginPage = new LoginPage(page);
      const inventoryPage = new InventoryPage(page);
      const cartPage = new CartPage(page);
      const checkoutPage = new CheckoutPage(page);

      // ─── Step 1: Login ────────────────────────────────────────────────
      await test.step('Navigate to login page and login as standard_user', async () => {
        await loginPage.goto();
        await loginPage.login(
          CREDENTIALS.STANDARD_USER.username,
          CREDENTIALS.STANDARD_USER.password
        );
        await loginPage.verifyLoginSuccess();
        console.log('✅ Logged in as standard_user');
      });

      // ─── Step 2: Reset App State ──────────────────────────────────────
      await test.step('Open hamburger menu and Reset App State', async () => {
        await inventoryPage.resetAppState();
        console.log('✅ App state reset successfully');
      });

      // ─── Step 3: Add three items to cart ─────────────────────────────
      let addedProductNames = [];
      await test.step('Add three products to the cart', async () => {
        for (const productName of Q2_PRODUCTS) {
          await inventoryPage.addProductToCartByName(productName);
          addedProductNames.push(productName);
          console.log(`✅ Added to cart: ${productName}`);
        }

        // Verify cart badge shows 3 items
        const badge = inventoryPage.cartBadge;
        await expect(badge).toHaveText('3');
        console.log('✅ Cart badge shows 3 items');
      });

      // ─── Step 4: Navigate to cart ─────────────────────────────────────
      await test.step('Navigate to the cart page', async () => {
        await inventoryPage.goToCart();
        const cartItemNames = await cartPage.getCartItemNames();
        console.log('Cart items:', cartItemNames);

        // Verify all three items are in cart
        for (const name of Q2_PRODUCTS) {
          expect(cartItemNames).toContain(name);
        }
      });

      // ─── Step 5: Proceed to checkout ─────────────────────────────────
      await test.step('Proceed to checkout and fill in personal information', async () => {
        await cartPage.proceedToCheckout();
        await checkoutPage.fillCheckoutInfo(
          CHECKOUT_INFO.FIRST_NAME,
          CHECKOUT_INFO.LAST_NAME,
          CHECKOUT_INFO.ZIP_CODE
        );
        console.log('✅ Checkout information filled');
      });

      // ─── Step 6: Verify products & total on checkout overview ─────────
      let verifiedTotal;
      await test.step('Verify product names and total price on checkout overview', async () => {
        const { names, total } = await checkoutPage.verifyCheckoutOverview(Q2_PRODUCTS);

        console.log('Checkout overview products:', names);
        console.log(`Total price (with tax): $${total.toFixed(2)}`);

        // Calculate expected subtotal from individual prices
        const prices = await checkoutPage.getItemPrices();
        const subtotal = prices.reduce((sum, p) => sum + p, 0);
        const subtotalFromPage = await checkoutPage.getSubtotal();

        expect(subtotalFromPage).toBeCloseTo(subtotal, 2);
        console.log(`✅ Subtotal verified: $${subtotalFromPage.toFixed(2)}`);
        console.log(`✅ Total verified: $${total.toFixed(2)}`);

        verifiedTotal = total;
      });

      // ─── Step 7: Finish purchase ──────────────────────────────────────
      await test.step('Finish the purchase', async () => {
        await checkoutPage.finishPurchase();
        console.log('✅ Purchase finished');
      });

      // ─── Step 8: Verify order complete message ────────────────────────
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

      // ─── Step 9: Go back to products & reset App State again ──────────
      await test.step('Navigate back to inventory and reset App State', async () => {
        await checkoutPage.backHomeButton.click();
        await expect(page).toHaveURL(/inventory/);
        await inventoryPage.resetAppState();
        console.log('✅ App state reset again after purchase');
      });

      // ─── Step 10: Logout ──────────────────────────────────────────────
      await test.step('Logout via the hamburger menu', async () => {
        await inventoryPage.logout();
        await expect(page).toHaveURL('/');
        console.log('✅ Logged out successfully');
      });
    }
  );
});
