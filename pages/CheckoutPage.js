const { expect } = require('@playwright/test');

class CheckoutPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Step 1 - Information
    this.firstNameInput = page.locator('[data-test="firstName"]');
    this.lastNameInput = page.locator('[data-test="lastName"]');
    this.postalCodeInput = page.locator('[data-test="postalCode"]');
    this.continueButton = page.locator('[data-test="continue"]');
    this.cancelButton = page.locator('[data-test="cancel"]');
    this.errorMessage = page.locator('[data-test="error"]');

    // Step 2 - Overview
    this.checkoutItems = page.locator('.cart_item');
    this.itemNames = page.locator('.inventory_item_name');
    this.itemPrices = page.locator('.inventory_item_price');
    this.subtotalLabel = page.locator('.summary_subtotal_label');
    this.taxLabel = page.locator('.summary_tax_label');
    this.totalLabel = page.locator('.summary_total_label');
    this.finishButton = page.locator('[data-test="finish"]');

    // Complete page
    this.completeHeader = page.locator('.complete-header');
    this.completeText = page.locator('.complete-text');
    this.ponyExpressImage = page.locator('.pony_express');
    this.backHomeButton = page.locator('[data-test="back-to-products"]');
  }

  /**
   * Fill out checkout information form
   * @param {string} firstName
   * @param {string} lastName
   * @param {string} zipCode
   */
  async fillCheckoutInfo(firstName, lastName, zipCode) {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.postalCodeInput.fill(zipCode);
    await this.continueButton.click();
    await expect(this.page).toHaveURL(/checkout-step-two/);
  }

  /** Get all product names on the checkout overview page */
  async getCheckoutItemNames() {
    const count = await this.itemNames.count();
    const names = [];
    for (let i = 0; i < count; i++) {
      names.push((await this.itemNames.nth(i).textContent()).trim());
    }
    return names;
  }

  /** Get all item prices as numbers */
  async getItemPrices() {
    const count = await this.itemPrices.count();
    const prices = [];
    for (let i = 0; i < count; i++) {
      const text = (await this.itemPrices.nth(i).textContent()).trim();
      prices.push(parseFloat(text.replace('$', '')));
    }
    return prices;
  }

  /** Get the subtotal value shown (before tax) */
  async getSubtotal() {
    const text = await this.subtotalLabel.textContent();
    return parseFloat(text.replace('Item total: $', ''));
  }

  /** Get the total value shown (including tax) */
  async getTotal() {
    const text = await this.totalLabel.textContent();
    return parseFloat(text.replace('Total: $', ''));
  }

  /**
   * Verify the item names and total price on checkout overview
   * @param {string[]} expectedNames
   * @param {number} expectedTotal - pass 0 to skip exact match, just verify it > 0
   */
  async verifyCheckoutOverview(expectedNames, expectedTotal = 0) {
    const actualNames = await this.getCheckoutItemNames();

    // Verify each expected product appears in checkout
    for (const name of expectedNames) {
      expect(actualNames).toContain(name);
    }

    const total = await this.getTotal();
    expect(total).toBeGreaterThan(0);

    if (expectedTotal > 0) {
      // Allow small floating point tolerance
      expect(total).toBeCloseTo(expectedTotal, 2);
    }

    return { names: actualNames, total };
  }

  /** Click the Finish button */
  async finishPurchase() {
    await this.finishButton.click();
    await expect(this.page).toHaveURL(/checkout-complete/);
  }

  /**
   * Verify the order confirmation page
   * @param {string} expectedHeader
   * @param {string} expectedText
   */
  async verifyOrderComplete(expectedHeader, expectedText) {
    await expect(this.completeHeader).toBeVisible();
    await expect(this.completeHeader).toContainText(expectedHeader);
    await expect(this.completeText).toContainText(expectedText);
    await expect(this.ponyExpressImage).toBeVisible();
  }
}

module.exports = { CheckoutPage };
