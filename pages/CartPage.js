const { expect } = require('@playwright/test');

class CartPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Locators
    this.cartItems = page.locator('.cart_item');
    this.cartItemNames = page.locator('.inventory_item_name');
    this.checkoutButton = page.locator('[data-test="checkout"]');
    this.continueShoppingButton = page.locator('[data-test="continue-shopping"]');
    this.pageTitle = page.locator('.title');
  }

  /** Proceed to checkout */
  async proceedToCheckout() {
    await this.checkoutButton.click();
    await expect(this.page).toHaveURL(/checkout-step-one/);
  }

  /** Return all item names currently in the cart */
  async getCartItemNames() {
    const count = await this.cartItemNames.count();
    const names = [];
    for (let i = 0; i < count; i++) {
      names.push((await this.cartItemNames.nth(i).textContent()).trim());
    }
    return names;
  }

  /** Assert a specific number of items are in the cart */
  async verifyItemCount(expectedCount) {
    await expect(this.cartItems).toHaveCount(expectedCount);
  }
}

module.exports = { CartPage };
