# SauceDemo Automation Tests

Playwright-based end-to-end automation tests for [https://www.saucedemo.com](https://www.saucedemo.com) with **Allure** reporting.

---

## 📁 Project Structure

```
saucedemo-automation/
├── pages/
│   ├── LoginPage.js          # Login page interactions
│   ├── InventoryPage.js      # Products/inventory page interactions
│   ├── CartPage.js           # Shopping cart page interactions
│   └── CheckoutPage.js       # Checkout flow interactions
├── tests/
│   ├── q1_locked_user.spec.js       # Q1: Locked out user login error
│   ├── q2_standard_user.spec.js     # Q2: Standard user full purchase
│   └── q3_performance_user.spec.js  # Q3: Performance glitch user + Z-A sort
├── utils/
│   └── constants.js          # Test data, credentials, messages
├── playwright.config.js      # Playwright configuration
├── package.json
└── README.md
```

---

## 🧪 Test Scenarios

### Q1 – Locked Out User Login `[20 Marks]`
- Navigate to the login page
- Enter `locked_out_user` / `secret_sauce`
- Click Login
- **Verify** the error message: _"Epic sadface: Sorry, this user has been locked out."_

### Q2 – Standard User Full Purchase Journey `[50 Marks]`
- Login as `standard_user`
- Reset App State from hamburger menu
- Add **3 products** to cart (_Sauce Labs Backpack, Sauce Labs Bike Light, Sauce Labs Bolt T-Shirt_)
- Navigate to the final checkout overview page
- **Verify** all product names and the total price
- Finish the purchase
- **Verify** the success message: _"Thank you for your order!"_
- Reset App State again
- Logout

### Q3 – Performance Glitch User – Z to A Filter `[30 Marks]`
- Login as `performance_glitch_user`
- Reset App State
- Sort products by **Name (Z to A)**
- Add the **first product** (after sorting) to the cart
- Navigate to the final checkout overview page
- **Verify** product name and total price
- Finish the purchase
- **Verify** the success message
- Reset App State again
- Logout

---

## ⚙️ Prerequisites

| Tool | Version |
|------|---------|
| Node.js | >= 18.x |
| npm | >= 9.x |
| Allure CLI | >= 2.29 |

### Install Allure CLI

**macOS (Homebrew):**
```bash
brew install allure
```

**Windows (Scoop):**
```bash
scoop install allure
```

**Linux / npm global:**
```bash
npm install -g allure-commandline --save-dev
```

---

## 🚀 Setup

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/saucedemo-automation.git
cd saucedemo-automation

# 2. Install dependencies
npm install

# 3. Install Playwright browsers
npx playwright install chromium
```

---

## ▶️ Running Tests

### Run a single scenario
```bash
# Q1 – Locked out user
npm run test:q1

# Q2 – Standard user
npm run test:q2

# Q3 – Performance glitch user
npm run test:q3
```

### Run all scenarios sequentially
```bash
npm run test:all
```

### Run all tests (default Playwright runner)
```bash
npm test
```

---

## 📊 Allure Reporting

### After any test run, generate and open the report:

```bash
# Generate report from results
npm run allure:generate

# Open the generated report in browser
npm run allure:open

# OR: serve live from results folder (generates + opens automatically)
npm run allure:serve
```

### One-liner (generate + open):
```bash
npm run report
```

### Full workflow example:
```bash
# Run all tests, then view report
npm run test:all && npm run allure:serve
```

---

## 🔧 Configuration

Edit `playwright.config.js` to change:
- `headless: true` → `headless: false` to watch tests in browser
- `workers: 1` – tests run sequentially (required for this suite)
- Timeouts, screenshot/video settings

---

## 📦 Tech Stack

| Tool | Purpose |
|------|---------|
| [Playwright](https://playwright.dev/) | Browser automation framework |
| [allure-playwright](https://www.npmjs.com/package/allure-playwright) | Allure reporter for Playwright |
| [Allure CLI](https://docs.qameta.io/allure/) | Report generation |

---

## 🗂️ Credentials (from SauceDemo)

| Username | Password |
|----------|----------|
| `standard_user` | `secret_sauce` |
| `locked_out_user` | `secret_sauce` |
| `performance_glitch_user` | `secret_sauce` |

---

## 📝 Notes

- **`performance_glitch_user`** has an intentional login delay. The test timeout is set to 120 seconds for Q3.
- All tests are isolated — each starts from a clean state (Reset App State) and ends with a logout.
- Allure results accumulate in `allure-results/`; run `npm run allure:generate` to compile the HTML report.
