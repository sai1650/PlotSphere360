import { test, expect } from '@playwright/test';

test.describe('PlotSphere AI 360 — Connected Demo Experience (Steps 1 to 18)', () => {

  test('Full End-to-End Startup Demonstration Flow', async ({ page }) => {
    // 1. Open website -> Login page appears first
    await page.goto('http://localhost:3000');
    await expect(page).toHaveURL(/.*\/login/);
    await expect(page.locator('[data-testid="identifier-input"]')).toBeVisible();

    // 2 & 3. Client logs in with seeded credentials
    await page.locator('[data-testid="identifier-input"]').fill('client@plotsphere.com');
    await page.locator('[data-testid="password-input"]').fill('PlotSphere#2026Client!');
    await page.locator('[data-testid="submit-btn"]').click();

    // 4. Premium Client Dashboard opens with "Find Your Perfect Place to Call Home"
    await page.waitForURL('**/client/dashboard', { timeout: 15000 });
    await expect(page.locator('h1')).toContainText('Find Your Perfect Place to Call Home');
    await expect(page.locator('[data-testid="hero-district-select"]')).toBeVisible();
    await expect(page.locator('[data-testid="hero-locality-input"]')).toBeVisible();

    // 5 & 6. Client selects location (Rangareddy / Gachibowli) & Relevant properties appear
    await page.selectOption('[data-testid="hero-district-select"]', 'Rangareddy');
    await page.fill('[data-testid="hero-locality-input"]', 'Gachibowli');
    await page.click('[data-testid="hero-search-btn"]');

    await page.waitForURL('**/client/properties*', { timeout: 10000 });
    await expect(page).toHaveURL(/.*\/client\/properties/);
    await expect(page.locator('text=Aura Heights Gachibowli').first()).toBeVisible();

    // 7 & 8. Client opens property details, views real maps and available imagery
    await page.click('text=Aura Heights Gachibowli');
    await expect(page.locator('text=Aura Heights Gachibowli — Verified Tower Elevation')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=Satellite GIS Spatial Map').first()).toBeVisible();

    // 9 & 10. Client navigates to Plotted Venture, selects plot & explores 360° imagery
    // Switch to Aura Celestial Greens
    await page.click('text=Mokila');
    await page.waitForTimeout(1000);
    // Switch to TAB B (360° Site View & Google Street View)
    const tab360 = page.locator('[data-testid="tab-360-view"]');
    if (await tab360.isVisible()) {
      await tab360.click();
    }

    // Select Plot #42
    const plot42Btn = page.locator('button:has-text("Plot #42")').first();
    if (await plot42Btn.isVisible()) {
      await plot42Btn.click();
      await expect(page.locator('text=Standing Inside Plot #42')).toBeVisible({ timeout: 8000 });
      // Verify rotation / zoom controls exist
      await expect(page.locator('[data-testid="zoom-in-360"]')).toBeVisible();
      await expect(page.locator('[data-testid="reset-view-360"]')).toBeVisible();
      await expect(page.locator('[data-testid="fullscreen-360"]')).toBeVisible();
    }

    // 11. Client creates an AI home design
    await page.click('[data-testid="nav-ai-design"]');
    await page.waitForURL('**/client/ai-design', { timeout: 10000 });
    await expect(page.locator('text=Describe Your Home Requirements')).toBeVisible();

    // 12. Client opens the 3D house walkthrough
    await page.click('[data-testid="mode-tab-3d"]');
    await expect(page.locator('text=Demonstration House Model • Real Connected 3D Geometry')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('button:has-text("2. Living Atrium")')).toBeVisible();

    // Switch to Living Atrium and Modular Kitchen in 3D
    await page.click('button:has-text("2. Living Atrium")');
    await page.waitForTimeout(500);
    await page.click('button:has-text("3. Modular Kitchen")');
    await page.waitForTimeout(500);

    // 13. Client transmits requirements to builder
    await page.click('[data-testid="mode-tab-concept"]');
    const transmitBtn = page.locator('button:has-text("Transmit Requirements to Builder")').first();
    await expect(transmitBtn).toBeVisible();
    await transmitBtn.click();

    // Confirm transmission modal
    const confirmBtn = page.locator('button:has-text("Confirm & Transmit")');
    if (await confirmBtn.isVisible()) {
      await confirmBtn.click();
      await expect(page.locator('text=Design Transmitted to Builder').first()).toBeVisible();
    }

    // Client logs out
    const clientLogout = page.locator('[data-testid="sidebar-logout-btn"]').first();
    await clientLogout.click();
    await page.waitForURL('**/login', { timeout: 10000 });

    // 14. Builder logs in
    await page.locator('[data-testid="identifier-input"]').fill('builder@plotsphere.com');
    await page.locator('[data-testid="password-input"]').fill('PlotSphere#2026Builder!');
    await page.locator('[data-testid="submit-btn"]').click();

    // 15. Builder receives the request
    await page.waitForURL('**/builder/dashboard', { timeout: 15000 });
    await expect(page.locator('text=C. Venkatesh Rao').first()).toBeVisible();

    // 16. Builder manually navigates to Messages & responds
    await page.goto('http://localhost:3000/builder/messages');
    await page.waitForURL('**/builder/messages', { timeout: 10000 });
    await expect(page.locator('text=Messages with Client Vikram Reddy')).toBeVisible();

    // Manual builder reply
    const builderInput = page.locator('input[placeholder*="Type your manual response"]');
    await builderInput.fill('Namaste Vikram, I reviewed your 2BHK design specifications. Our civil engineering team has prepared the itemized schedule for site inspection.');
    await page.locator('button[type="submit"]:has-text("Send")').click();
    await expect(page.locator('text=Namaste Vikram').first()).toBeVisible({ timeout: 5000 });

    // Builder logs out
    await page.locator('[data-testid="logout-btn"]').first().click();
    await page.waitForURL('**/login', { timeout: 10000 });

    // 17 & 18. Admin logs in with MFA & reviews authorized activity
    await page.locator('[data-testid="identifier-input"]').fill('admin@plotsphere.com');
    await page.locator('[data-testid="password-input"]').fill('PlotSphere#2026Admin!');
    await page.locator('[data-testid="submit-btn"]').click();

    const mfa = page.locator('[data-testid="mfa-input"]');
    await expect(mfa).toBeVisible({ timeout: 10000 });
    await mfa.fill('123456');
    await page.locator('[data-testid="submit-btn"]').click();

    // Admin dashboard reviews authorized activity
    await page.waitForURL('**/admin/dashboard', { timeout: 15000 });
    await expect(page.locator('text=Platform Command Center')).toBeVisible();
    await expect(page.locator('text=Registered Clients')).toBeVisible();

    // Audit logs oversight
    await page.goto('http://localhost:3000/admin/audit-logs');
    await page.waitForURL('**/admin/audit-logs', { timeout: 10000 });
    await expect(page.locator('text=System Audit & Oversight Logs')).toBeVisible();
  });
});
