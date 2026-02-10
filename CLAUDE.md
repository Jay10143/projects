# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Unified automated testing suite for RGS (Russian insurance company) website combining SMOKE, REGRESS, and API tests using Playwright, TypeScript, and Allure Report 3.

**Test Coverage:**
- **SMOKE**: 34 tests × 2 browsers × 2 environments (PROD/TEST) = 136 tests
- **REGRESS**: 87 tests × 2 browsers + 2 mobile tests = 176 tests
- **API**: 30 tests
- **Total**: 342+ test cases

## Running Tests

### Quick Test Execution

```bash
# SMOKE tests
npm run test:smoke              # PROD Chrome (default)
npm run test:smoke:prod         # PROD Chrome
npm run test:smoke:prod:safari  # PROD Safari
npm run test:smoke:test         # TEST Chrome (rgsru-test.rgs.ru)
npm run test:smoke:test:safari  # TEST Safari

# REGRESS tests
npm run test:regress            # Chrome
npm run test:regress:safari     # Safari
npm run test:regress:mobile     # Mobile Chrome (Pixel 5)
npm run test:regress:all        # Chrome + Safari

# API tests
npm run test:api                # All API tests

# All tests
npm test                        # All projects
npm run test:ui                 # Playwright UI with checkboxes
npm run test:headed             # With visible browser
```

### Running Single Tests

```bash
# By test ID annotation (SMOKE)
npm test -- --grep "@allure.id:3"

# By test name
npm test -- --grep "Политика обработки ПД"

# Specific file
npm test -- tests/smoke/smoke-tests.spec.ts

# Specific project
npm test -- --project="SMOKE PROD › Chrome"
```

### Allure Reports

```bash
# Generate and view Allure report (after running tests)
npm run allure:generate  # Generate report from results
npm run allure:open      # Open generated report
npm run allure:serve     # Open results directly (faster)

# HTML report (built-in Playwright)
npm run test:report
```

## Architecture

### Dual Page Object Model Pattern

The project has **TWO separate POM implementations** for SMOKE and REGRESS:

#### SMOKE Page Objects (`tests/smoke/pages/`)

- **BasePage**: Smart locator healing system with fallback strategies
  - `smartLocator()`: Tries multiple locator strategies until one works
  - Caches successful locators for performance
  - Browser-aware timeouts (WebKit gets longer timeouts)
  - Auto-healing when DOM structure changes
- **Specialized Pages**: MainPage, ProductPage, FormPage, NewsPage, etc.
  - Each extends BasePage
  - Contains page-specific locators and methods
  - Uses composition for shared functionality

Example:
```typescript
import { BasePage } from './pages/BasePage';

const basePage = new BasePage(page);
await basePage.goto('/about/politika');
await basePage.checkH1Heading('политика'); // Strict H1 check
```

#### REGRESS Page Objects (`tests/regress/pages/`)

- **BasePage**: Standard POM with common elements (header, footer, logo)
- **Specialized Pages**: MainPage, ChatbotPage, SupportPage, etc.
  - More complex pages with extensive interactions
  - Uses custom fixtures for NetworkMonitor
  - Custom matchers (toHaveHoverEffect, toHaveRedColor, toBeClickable)

Example:
```typescript
import { test, expect } from './fixtures/custom-test';

test('Test', async ({ mainPage, networkMonitor }) => {
  await mainPage.goto();
  await mainPage.expectCategoriesVisible();
  networkMonitor.expectNoErrors(); // Checks for 4xx/5xx
});
```

### Test Structure

Tests are organized by type with full parallelism in SMOKE, sequential within files in REGRESS:

1. **SMOKE Tests** (`tests/smoke/`):
   - `smoke-tests.spec.ts`: 32 independent smoke tests for main pages
   - `email-verification.spec.ts`: 2 email verification tests
   - Each test uses `@allure.id:N` metadata annotation
   - Tests marked with `test.describe.parallel()` for maximum parallelism
   - **Full parallel mode**: `fullyParallel: true` at project level

2. **REGRESS Tests** (`tests/regress/`):
   - 15 UI test files (burger-menu, chatbot, feedback, main-page, etc.)
   - **Sequential within files**: `fullyParallel: false` for stability
   - NetworkMonitor tracks 4xx/5xx errors
   - Snapshot testing for visual regression
   - Custom matchers for hover effects and clickability

3. **API Tests** (`tests/api/`):
   - Separate directory with own config (`playwright.api.config.ts`)
   - Tests email verification, feedback forms, chatbot rating
   - UUID v4 generation for dialog IDs
   - Rate limiting tests

### Allure 3 Integration

**IMPORTANT**: This project uses Allure Report 3:

**SMOKE tests**:
- Import from `'allure-js-commons'` for runtime API
- Use metadata annotations in test names: `@allure.id:value`
- Runtime API: `await allure.description()`, `await allure.tag()`, `await allure.label()`

**REGRESS tests**:
- Use `allure-playwright` reporter only (no runtime API)
- Allure data comes from test structure and annotations

Example (SMOKE):
```typescript
import * as allure from 'allure-js-commons';

test('Test name @allure.id:123', async ({ page }) => {
  await allure.description('Test description');
  await allure.tag('smoke');
  await allure.label('severity', 'critical');
  // Test code...
});
```

### Test Data Management

**SMOKE** (`tests/smoke/fixtures/`):
- `custom-fixtures.ts`: Performance metrics fixture
- `test-data.ts`: Test data generators

**REGRESS** (`tests/regress/`):
- `fixtures/custom-test.ts`: NetworkMonitor, custom matchers
- `fixtures/test-data.ts`: Comprehensive test data (users, regions, phones, emails)
- `constants/`: Organized by feature (main, carousel, clinic-map, osago-reviews)
- `types/`: TypeScript type definitions
- `utils/`: Helper functions (generateTestEmail, retryAction, waitForElementStable)

## Key Patterns

### 1. Strict H1 Heading Checks (SMOKE)

Always use `basePage.checkH1Heading(text)` which verifies:
- Exactly one H1 exists on the page
- H1 contains the expected text (case-insensitive partial match)

### 2. Content Verification (SMOKE)

Use `basePage.checkPageStructure(text)` for checking page content presence.

### 3. Multi-Strategy Locators (SMOKE)

When writing new page objects, provide multiple fallback strategies:
```typescript
protected async getElement(): Promise<Locator> {
  return this.smartLocator('elementName', [
    'button.specific-class',      // Most specific first
    'button:has-text("Text")',    // Text-based fallback
    '[aria-label*="text" i]',     // ARIA fallback
    'button[class*="partial"]',   // Partial match last resort
  ]);
}
```

### 4. Network Monitoring (REGRESS)

Use NetworkMonitor to track HTTP errors:
```typescript
test('Test', async ({ page, networkMonitor }) => {
  // Test actions...
  networkMonitor.expectNoErrors(); // Fails if 4xx/5xx found
});
```

### 5. Environment Configuration

**SMOKE** has hardcoded baseURL in project configs:
- `SMOKE PROD › Chrome/Safari`: `https://www.rgs.ru`
- `SMOKE TEST › Chrome/Safari`: `https://rgsru-test.rgs.ru`

**REGRESS** uses environment variable:
- Default: `https://www.rgs.ru` (PROD)
- Override: `BASE_URL=https://rgsru-test.rgs.ru npm run test:regress`

### 6. Browser-Specific Handling

WebKit (Safari) is slower with SPAs:
- **SMOKE Safari**: navigationTimeout: 90s, actionTimeout: 30s
- **SMOKE Chrome**: navigationTimeout: 60s, actionTimeout: 15s
- **REGRESS**: navigationTimeout: 30s, actionTimeout: 10s (both browsers)

## File Organization

```
tests/
├── smoke/                        # SMOKE tests
│   ├── smoke-tests.spec.ts      # 32 main smoke tests
│   ├── email-verification.spec.ts
│   ├── pages/                    # SMOKE Page Objects
│   │   ├── BasePage.ts          # Smart locator healing
│   │   ├── MainPage.ts
│   │   └── ...
│   ├── fixtures/
│   │   ├── custom-fixtures.ts
│   │   └── test-data.ts
│   └── helpers.ts
│
├── regress/                      # REGRESS tests
│   ├── *.spec.ts                # 15 UI test files
│   ├── pages/                    # REGRESS Page Objects
│   │   ├── BasePage.ts          # Standard POM
│   │   ├── MainPage.ts
│   │   └── ...
│   ├── fixtures/
│   │   ├── custom-test.ts       # NetworkMonitor, matchers
│   │   └── test-data.ts
│   ├── constants/               # Feature-based constants
│   ├── types/                   # TypeScript types
│   ├── utils/                   # Test helpers
│   └── helpers/                 # Helper functions
│
├── api/                          # API tests
│   ├── email-verification-api.spec.ts
│   ├── feedback-form-api.spec.ts
│   └── ...
│
└── seed.spec.ts                  # Seed test
```

## Common Tasks

### Adding a New SMOKE Test

1. Add test to `tests/smoke/smoke-tests.spec.ts` inside `test.describe.parallel()` block
2. Use metadata annotation: `@allure.id:N` in test name
3. Create BasePage instance: `const basePage = new BasePage(page);`
4. Use standard checks: `checkH1Heading()`, `checkPageStructure()`
5. Add scrolling if needed: `scrollToBottom()`, `scrollToTop()`
6. Document in `TEST_CASES.md` with steps and expected results

### Adding a New REGRESS Test

1. Create new `.spec.ts` file in `tests/regress/`
2. Import from `'./fixtures/custom-test'` for NetworkMonitor
3. Use Page Objects from `./pages/`
4. Add constants to `./constants/` if needed
5. Use `networkMonitor.expectNoErrors()` at the end
6. Document in test case management system

### Handling Navigation and Links

For external links that navigate in the same page:
```typescript
await Promise.all([
  page.waitForURL('**/domain.com/**', { timeout: 15000 }),
  link.click()
]);
const currentUrl = page.url();
expect(currentUrl).toContain('expected-domain.com');
```

### Working with Smart CAPTCHA (SMOKE)

Email verification tests handle Smart CAPTCHA automatically:
1. Click "Получить код" button
2. Check if captcha appears: `page.locator('[data-test-id="smart-captcha"]')`
3. If captcha visible → test passes (form is working)
4. If no captcha → verify API call and code input field

## Maintenance

### Locator Health Check

The project includes scripts to verify locator health:
```bash
node scripts/update-locators.js      # Check current locators
node scripts/analyze-page-structure.js  # Analyze site structure
```

Run these periodically (monthly) or after site redesigns.

### Test Documentation

`TEST_CASES.md` contains all test cases with:
- Step-by-step execution
- Expected results
- URLs and timeouts
- Statistics by category

Update this file when adding or modifying tests.

## Important Notes

### Configuration Differences

| Aspect | SMOKE | REGRESS |
|--------|-------|---------|
| Parallelism | Full (`fullyParallel: true` in project) | Sequential within files |
| Workers | 4 local, 2 CI | 4 local, 2 CI |
| Retries | 1 local, 2 CI | 1 local, 2 CI |
| Timeout | 60s | 60s |
| BaseURL | Hardcoded in projects | From env or default |
| Allure | Runtime API (`allure-js-commons`) | Reporter only |
| Page Objects | Smart locators | Standard POM + NetworkMonitor |

### Test Independence

- All tests are **fully independent** — each can run alone or in any order
- Tests timeout at **60 seconds** (some at 80-120s for slow pages)
- Screenshots/videos captured on failure only
- Geolocation permissions pre-granted (for maps in SMOKE)
- Use `force: true` for clicks if element is behind overlays
- Wait states: Prefer `domcontentloaded` over `networkidle` (faster)

## Debugging

```bash
# Run with headed browser to see what's happening
npm run test:headed

# Run UI mode for interactive debugging
npm run test:ui

# Run specific test with trace
npm test -- --grep "@allure.id:3" --trace on

# Debug API tests
npm run test:api:debug
```

## Path Aliases (REGRESS only)

TypeScript path aliases work only in `tests/regress/`:
```typescript
import { MainPage } from '@pages/MainPage';
import { DEFAULT_USER } from '@fixtures/test-data';
import { MAIN_URLS } from '@constants/main.constants';
```

SMOKE uses relative imports:
```typescript
import { BasePage } from './pages/BasePage';
import { FeedbackPage } from './pages/FeedbackPage';
```

## Playwright Projects Configuration

The `playwright.config.ts` defines 9 projects:

1. **SMOKE PROD › Chrome** — `tests/smoke/`, baseURL: `https://www.rgs.ru`
2. **SMOKE PROD › Safari** — `tests/smoke/`, baseURL: `https://www.rgs.ru`
3. **SMOKE TEST › Chrome** — `tests/smoke/`, baseURL: `https://rgsru-test.rgs.ru`
4. **SMOKE TEST › Safari** — `tests/smoke/`, baseURL: `https://rgsru-test.rgs.ru`
5. **REGRESS › Chrome** — `tests/regress/`, baseURL from env or default
6. **REGRESS › Safari** — `tests/regress/`, baseURL from env or default
7. **REGRESS › Mobile Chrome** — `tests/regress/`, testMatch: `**/certificate-insurance-payment.spec.ts`
8. **REGRESS › Mobile Safari** — `tests/regress/`, testMatch: `**/certificate-insurance-payment.spec.ts`
9. **API** — `tests/api/`, baseURL: API endpoint

## Test Statistics

**SMOKE**: 34 tests total
- 32 tests in `smoke-tests.spec.ts`
- 2 tests in `email-verification.spec.ts`

**REGRESS**: 87 tests total across 15 files
- Main page, chatbot, feedback, carousel, clinic map, navigation, support, etc.

**API**: 30 tests across 7 files
- Email verification, feedback form, mortgage form, chatbot rating, etc.

## Important Constraints

- **DO NOT** merge SMOKE and REGRESS page objects — they have different implementations
- **DO NOT** change imports in SMOKE (uses relative paths, not aliases)
- **DO NOT** change imports in REGRESS (uses aliases)
- **DO NOT** use runtime Allure API in REGRESS tests (reporter only)
- **DO NOT** skip hooks or amend commits unless explicitly requested
- **DO NOT** commit sensitive files (.env, credentials)
