import { test, expect } from '@playwright/test';

test.describe('Minimal Client Dashboard, Collapsible Sidebar & Telangana Property Discovery', () => {

  test('1. Unauthenticated /admin/dashboard redirects to /login', async ({ page }) => {
    // Clear any previous session
    await page.goto('http://localhost:3000/login');
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });

    await page.goto('http://localhost:3000/admin/dashboard');
    await expect(page).toHaveURL(/.*\/login/);
    await expect(page.locator('[data-testid="identifier-input"]')).toBeVisible();
    await expect(page.locator('[data-testid="password-input"]')).toBeVisible();
  });

  test('2. Client Login, Minimal Dashboard Layout & Collapsible Left Sidebar', async ({ page }) => {
    // Navigate to login
    await page.goto('http://localhost:3000/login');
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    await page.reload();

    // Login as Client with seeded credentials
    await page.locator('[data-testid="identifier-input"]').fill('client@plotsphere.com');
    await page.locator('[data-testid="password-input"]').fill('PlotSphere#2026Client!');
    await page.locator('[data-testid="submit-btn"]').click();

    // Should redirect to /client/dashboard
    await page.waitForURL('**/client/dashboard', { timeout: 15000 });
    await expect(page).toHaveURL(/.*\/client\/dashboard/);

    // Verify Minimal Architectural Hero & Search Layout
    await expect(page.locator('text=Find your perfect property')).toBeVisible();
    await expect(page.locator('[data-testid="hero-district-select"]')).toBeVisible();
    await expect(page.locator('[data-testid="hero-locality-input"]')).toBeVisible();
    await expect(page.locator('[data-testid="hero-type-select"]')).toBeVisible();
    await expect(page.locator('[data-testid="hero-budget-select"]')).toBeVisible();
    await expect(page.locator('[data-testid="hero-search-btn"]')).toBeVisible();

    // Verify Collapsible Left Sidebar navigation items
    await expect(page.locator('[data-testid="nav-dashboard"]')).toBeVisible();
    await expect(page.locator('[data-testid="nav-properties"]')).toBeVisible();
    await expect(page.locator('[data-testid="nav-saved"]')).toBeVisible();
    await expect(page.locator('[data-testid="nav-ai-design"]')).toBeVisible();
    await expect(page.locator('[data-testid="nav-quotations"]')).toBeVisible();
    await expect(page.locator('[data-testid="nav-progress"]')).toBeVisible();
    await expect(page.locator('[data-testid="nav-site-visits"]')).toBeVisible();
    await expect(page.locator('[data-testid="nav-messages"]')).toBeVisible();
    await expect(page.locator('[data-testid="nav-settings"]')).toBeVisible();

    // Verify Sidebar Collapse toggle
    const toggleBtn = page.locator('[data-testid="desktop-sidebar-toggle"]');
    if (await toggleBtn.isVisible()) {
      await toggleBtn.click();
      await page.waitForTimeout(300);
      // Toggle back to expanded
      await toggleBtn.click();
      await page.waitForTimeout(300);
    }

    // Perform Hero Search with District, Locality, Property Type, Budget
    await page.selectOption('[data-testid="hero-district-select"]', 'Rangareddy');
    await page.fill('[data-testid="hero-locality-input"]', 'Gachibowli');
    await page.selectOption('[data-testid="hero-type-select"]', 'ALL');
    await page.selectOption('[data-testid="hero-budget-select"]', 'ALL');
    await page.click('[data-testid="hero-search-btn"]');

    // Should navigate to /client/properties?district=Rangareddy&locality=Gachibowli
    await page.waitForURL('**/client/properties*', { timeout: 10000 });
    await expect(page).toHaveURL(/.*\/client\/properties/);

    // Verify List View / Satellite Map View toggle
    await expect(page.locator('[data-testid="view-toggle-list"]')).toBeVisible();
    await expect(page.locator('[data-testid="view-toggle-map"]')).toBeVisible();

    // Click Satellite Map View
    await page.click('[data-testid="view-toggle-map"]');
    await expect(page.locator('text=Telangana State Geographic Spatial Overview')).toBeVisible();

    // Switch back to List View
    await page.click('[data-testid="view-toggle-list"]');
    await expect(page.locator('text=Aura Heights Gachibowli')).toBeVisible();

    // Navigate to Saved Properties via sidebar
    await page.click('[data-testid="nav-saved"]');
    await page.waitForURL('**/client/saved', { timeout: 10000 });
    await expect(page.locator('h1')).toContainText('Saved Properties');

    // Navigate to Site Visits via sidebar
    await page.click('[data-testid="nav-site-visits"]');
    await page.waitForURL('**/client/site-visits', { timeout: 10000 });
    await expect(page.locator('h1')).toContainText('Site Visits');

    // Navigate to Settings via sidebar
    await page.click('[data-testid="nav-settings"]');
    await page.waitForURL('**/client/settings', { timeout: 10000 });
    await expect(page.locator('h1')).toContainText('Client Settings');

    // Test Logout
    const logoutBtn = page.locator('[data-testid="sidebar-logout-btn"]').first();
    await logoutBtn.click();
    await page.waitForURL('**/login', { timeout: 10000 });
    await expect(page).toHaveURL(/.*\/login/);
  });

  test('3. Admin Login navigates directly to /admin/dashboard', async ({ page }) => {
    await page.goto('http://localhost:3000/login');
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    await page.reload();

    await page.locator('[data-testid="identifier-input"]').fill('admin@plotsphere.com');
    await page.locator('[data-testid="password-input"]').fill('PlotSphere#2026Admin!');
    await page.locator('[data-testid="submit-btn"]').click();

    // MFA prompt
    const mfaInput = page.locator('[data-testid="mfa-input"]');
    await expect(mfaInput).toBeVisible({ timeout: 10000 });
    await mfaInput.fill('123456');
    await page.locator('[data-testid="submit-btn"]').click();

    // Should redirect to /admin/dashboard
    await page.waitForURL('**/admin/dashboard', { timeout: 15000 });
    await expect(page).toHaveURL(/.*\/admin\/dashboard/);
    await expect(page.locator('body')).toContainText(/Admin|Dashboard|Venture|Platform/i);
  });

});
