# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Automated smoke testing suite for RGS (Russian insurance company) website using Playwright, TypeScript, and Allure Report 3. Tests verify critical user flows across 30+ pages on both production and test environments.

## Running Tests

### Quick Test Execution
```bash
# Run all tests on PROD (default)
npm test

# Run on specific environment
npm run test:prod        # Production (www.rgs.ru)
npm run test:test        # Test stand (rgsru-test.rgs.ru)

# Run specific browser
npm run test:chrome      # Chromium only
npm run test:safari      # WebKit only
npm run test:prod:chrome # PROD + Chrome
npm run test:test:safari # TEST + Safari

# Run with visual browser
npm run test:headed
npm run test:test:headed
```

### Running Single Tests
```bash
# By test ID annotation
npm test -- --grep "@allure.id:3"

# By test name
npm test -- --grep "Политика обработки ПД"

# Specific file
npm test -- tests/email-verification.spec.ts
```

### Allure Reports
```bash
# Generate and view Allure report (after running tests)
npm run allure:generate  # Generate report from results
npm run allure:open      # Open generated report
npm run allure:serve     # Open results directly (faster)

# HTML report (built-in Playwright)
npm run report:show
```

## Architecture

### Page Object Model Pattern

The project uses Page Object Model with a **smart locator healing system**:

- **BasePage** (`tests/pages/BasePage.ts`): Base class with self-healing locators
  - `smartLocator()`: Tries multiple locator strategies until one works
  - Caches successful locators for performance
  - Browser-aware timeouts (WebKit gets longer timeouts)
  - Auto-healing when DOM structure changes

- **Specialized Pages**: MainPage, ProductPage, FormPage, NewsPage, etc.
  - Each extends BasePage
  - Contains page-specific locators and methods
  - Uses composition for shared functionality

### Test Structure

Tests are organized by type and run in **full parallel mode**:

1. **Smoke Tests** (`tests/smoke-tests.spec.ts`):
   - 30 independent smoke tests for main pages
   - Each test uses `@allure.id:N` metadata annotation (NOT runtime API)
   - Tests marked with `test.describe.parallel()` for maximum parallelism

2. **Email Verification** (`tests/email-verification.spec.ts`):
   - Tests email verification flow with Smart CAPTCHA handling
   - Checks both UI elements and API responses
   - Handles captcha appearance gracefully

3. **Bot Rating API** (`tests/bot-rating-api.spec.ts`):
   - API tests for chatbot rating endpoints
   - Uses UUID v4 generation for dialog IDs

4. **Performance** (`tests/performance-check.spec.ts`):
   - Load time monitoring for critical pages

### Allure 3 Integration

**IMPORTANT**: This project uses Allure Report 3 (not v2):

- Import from `'allure-js-commons'` (NOT `'allure-playwright'`)
- Use metadata annotations in test names: `@allure.id:value`
- Do NOT use runtime API like `await allure.id()` - it will fail
- Use: `await allure.description()`, `await allure.tag()`, `await allure.label()`

Example:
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

- **Custom Fixtures** (`tests/fixtures/custom-fixtures.ts`): Reusable test setup/teardown
- **Test Data** (`tests/fixtures/test-data.ts`): Centralized test data generators and constants
- **Helpers** (`tests/helpers.ts`): Utility functions for common operations

## Key Patterns

### 1. Strict H1 Heading Checks
Always use `basePage.checkH1Heading(text)` which verifies:
- Exactly one H1 exists on the page
- H1 contains the expected text (case-insensitive partial match)

### 2. Content Verification
Use `basePage.checkPageStructure(text)` for checking page content presence.

### 3. Multi-Strategy Locators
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

### 4. Environment Configuration
Base URL is configured via environment variable:
- Default: `https://www.rgs.ru` (PROD)
- Override: `BASE_URL=https://rgsru-test.rgs.ru npm test`
- All test commands have `:prod` and `:test` variants

### 5. Browser-Specific Handling
WebKit (Safari) is slower with SPAs:
- Increased navigation timeout: 90s (vs 30s for Chromium)
- Increased action timeout: 30s (vs default)
- Smart locator uses longer timeouts for WebKit

## File Organization

```
tests/
├── smoke-tests.spec.ts           # 30 main smoke tests
├── email-verification.spec.ts    # 2 email verification tests
├── bot-rating-api.spec.ts        # 2 API tests
├── performance-check.spec.ts     # Performance monitoring
├── seed.spec.ts                  # Seed test
├── pages/                        # Page Object Model
│   ├── BasePage.ts              # Base class with smart locators
│   ├── MainPage.ts              # Homepage
│   ├── ProductPage.ts           # Product pages
│   └── [other pages]
├── fixtures/                     # Test fixtures and data
│   ├── custom-fixtures.ts       # Reusable test setup
│   └── test-data.ts             # Test data generators
└── helpers.ts                    # Utility functions
```

## Common Tasks

### Adding a New Smoke Test

1. Add test to `tests/smoke-tests.spec.ts` inside `test.describe.parallel()` block
2. Use metadata annotation: `@allure.id:N` in test name
3. Create BasePage instance: `const basePage = new BasePage(page);`
4. Use standard checks: `checkH1Heading()`, `checkPageStructure()`
5. Add scrolling if needed: `scrollToBottom()`, `scrollToTop()`
6. Document in `TEST_CASES.md` with steps and expected results

### Enhancing a Test with Strict Checks

1. Use Playwright MCP to explore page structure if needed
2. Find specific elements (headers, links, buttons)
3. Add explicit visibility checks with descriptive assertion messages
4. Use partial text matching for headers: `page.locator('strong:has-text("TEXT")')`
5. Verify links with href checks before clicking
6. Update test documentation in `TEST_CASES.md`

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

### Working with Smart CAPTCHA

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

- Tests are **fully independent** - each can run alone or in any order
- **6 workers** run in parallel locally (2 in CI)
- All tests timeout at **60 seconds** (some at 80-120s for slow pages)
- Screenshots/videos captured on failure only
- Geolocation permissions pre-granted (for maps)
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
```

## Test Case Reference

37 total test cases:
- 30 SMOKE tests (TC-2 to TC-31)
- 2 Email Verification tests
- 2 Bot Rating API tests
- 2 Performance tests
- 1 Seed test

All documented in `TEST_CASES.md` with detailed steps and expectations.
