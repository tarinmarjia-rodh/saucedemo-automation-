const { expect } = require('@playwright/test');

class InventoryPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Locators
    this.hamburgerMenu = page.locator('#react-burger-menu-btn');
    this.resetAppStateLink = page.locator('#reset_sidebar_link');
    this.logoutLink = page.locator('#logout_sidebar_link');
    this.closeSidebarButton = page.locator('#react-burger-cross-btn');
    this.sortDropdown = page.locator('[data-test="product-sort-container"]');
    this.inventoryItems = page.locator('.inventory_item');
    this.inventoryItemNames = page.locator('.inventory_item_name');
    this.cartBadge = page.locator('.shopping_cart_badge');
    this.cartLink = page.locator('.shopping_cart_link');
    this.pageTitle = page.locator('.title');
  }

  /** Open the hamburger / sidebar menu */
  async openMenu() {
    await this.hamburgerMenu.click();
    await this.page.waitForSelector('#reset_sidebar_link', { state: 'visible' });
  }

  /** Reset the application state from the sidebar */
  async resetAppState() {
    await this.openMenu();
    await this.resetAppStateLink.click();
    // Close the sidebar after resetting
    await this.closeSidebarButton.click();
    await this.page.waitForTimeout(500);
  }

  /** Logout via the sidebar menu */
  async logout() {
    await this.openMenu();
    await this.logoutLink.click();
    await expect(this.page).toHaveURL('/');
  }

  /**
   * Add a product to the cart by its visible name
   * @param {string} productName
   */
  async addProductToCartByName(productName) {
    const item = this.page
      .locator('.inventory_item')
      .filter({ hasText: productName });
    const addButton = item.locator('button');
    await addButton.click();
  }

  /** Add the first N products (by current sort order) to the cart */
  async addFirstNProductsToCart(n) {
    const names = [];
    const itemCount = await this.inventoryItems.count();
    const limit = Math.min(n, itemCount);

    for (let i = 0; i < limit; i++) {
      const item = this.inventoryItems.nth(i);
      const name = await item.locator('.inventory_item_name').textContent();
      names.push(name.trim());
      await item.locator('button').click();
    }
    return names;
  }

  /**
   * Sort inventory using the dropdown
   * @param {'az'|'za'|'lohi'|'hilo'} sortValue
   */
  async sortBy(sortValue) {
    await this.sortDropdown.selectOption(sortValue);
    await this.page.waitForTimeout(500);
  }

  /** Navigate to cart */
  async goToCart() {
    await this.cartLink.click();
    await expect(this.page).toHaveURL(/cart/);
  }

  /** Get the name of the first product currently shown */
  async getFirstProductName() {
    return (await this.inventoryItemNames.first().textContent()).trim();
  }

  /** Add the first product (after sorting) to the cart and return its name */
  async addFirstProductToCart() {
    const name = await this.getFirstProductName();
    await this.inventoryItems.first().locator('button').click();
    return name;
  }
}

module.exports = { InventoryPage };
