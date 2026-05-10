// Test credentials
const CREDENTIALS = {
  STANDARD_USER: {
    username: 'standard_user',
    password: 'secret_sauce',
  },
  LOCKED_OUT_USER: {
    username: 'locked_out_user',
    password: 'secret_sauce',
  },
  PERFORMANCE_GLITCH_USER: {
    username: 'performance_glitch_user',
    password: 'secret_sauce',
  },
  PROBLEM_USER: {
    username: 'problem_user',
    password: 'secret_sauce',
  },
  ERROR_USER: {
    username: 'error_user',
    password: 'secret_sauce',
  },
  VISUAL_USER: {
    username: 'visual_user',
    password: 'secret_sauce',
  },
};

// Expected messages
const MESSAGES = {
  LOCKED_OUT_ERROR:
    'Epic sadface: Sorry, this user has been locked out.',
  CHECKOUT_COMPLETE_HEADER: 'Thank you for your order!',
  CHECKOUT_COMPLETE_TEXT:
    'Your order has been dispatched, and will arrive just as fast as the pony can get there!',
};

// URLs
const URLS = {
  BASE: 'https://www.saucedemo.com',
  INVENTORY: '/inventory.html',
  CART: '/cart.html',
  CHECKOUT_STEP_ONE: '/checkout-step-one.html',
  CHECKOUT_STEP_TWO: '/checkout-step-two.html',
  CHECKOUT_COMPLETE: '/checkout-complete.html',
};

// Checkout details
const CHECKOUT_INFO = {
  FIRST_NAME: 'John',
  LAST_NAME: 'Doe',
  ZIP_CODE: '12345',
};

// Q2 - Standard user: Pick the first three products sorted by default order
const Q2_PRODUCTS = [
  'Sauce Labs Backpack',
  'Sauce Labs Bike Light',
  'Sauce Labs Bolt T-Shirt',
];

module.exports = {
  CREDENTIALS,
  MESSAGES,
  URLS,
  CHECKOUT_INFO,
  Q2_PRODUCTS,
};
