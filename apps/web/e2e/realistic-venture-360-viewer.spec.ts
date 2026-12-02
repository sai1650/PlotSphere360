import { test, expect } from '@playwright/test';

test.describe('PlotSphere AI 360 - Realistic Indian Plotted Development & 360° Viewer', () => {

  test('1. Unauthenticated redirect to login & login as Client', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/login/);

    // Login as Client
    await page.locator('[data-testid="identifier-input"]').fill('client@plotsphere.com');
    await page.locator('[data-testid="password-input"]').fill('PlotSphere#2026Client!');
    await page.locator('[data-testid="submit-btn"]').click();

    await expect(page).toHaveURL(/\/client\/dashboard/);
  });

  test('2. Realistic Venture Experience, Authentic Plotted Development & 360° Walkthrough', async ({ page }) => {
    // 1. Authenticate as Client
    await page.goto('/login');
    await page.locator('[data-testid="identifier-input"]').fill('client@plotsphere.com');
    await page.locator('[data-testid="password-input"]').fill('PlotSphere#2026Client!');
    await page.locator('[data-testid="submit-btn"]').click();
    await expect(page).toHaveURL(/\/client\/dashboard/);

    // 2. Navigate to Client Properties
    await page.goto('/client/properties');
    await expect(page).toHaveURL(/\/client\/properties/);

    // 3. Verify Realistic Venture Gallery renders authentic Indian plotted imagery
    const gallerySection = page.locator('text=Visual Asset & Progress Archive');
    await expect(gallerySection).toBeVisible({ timeout: 15000 });

    // Verify verified image cards
    const verifiedBadges = page.locator('text=Verified Site Photo');
    await expect(verifiedBadges.first()).toBeVisible();

    // Switch to TAB B (360° Site View & Google Street View)
    const tab360Btn = page.locator('[data-testid="tab-360-view"]');
    if (await tab360Btn.isVisible()) {
      await tab360Btn.click();
    }

    // 2. Verify 360° Equirectangular Viewer component is loaded
    const viewerHeader = page.locator('text=360° Virtual Plotted Development Walkthrough');
    await expect(viewerHeader).toBeVisible({ timeout: 10000 });

    // Verify Three.js WebGL canvas is mounted
    const canvas = page.locator('canvas').first();
    await expect(canvas).toBeVisible();

    // 3. Switch to Plot #42 via the quick location pill
    const plot42Pill = page.locator('button:has-text("Plot #42")').first();
    await plot42Pill.click();

    // Verify Plot #42 inspection is active
    const plot42Heading = page.locator('text=Standing Inside Plot #42');
    await expect(plot42Heading).toBeVisible({ timeout: 10000 });

    // Verify Plot #42 Specifications HUD
    await expect(page.locator('text=Active 360° Plot Inspection: Plot #42')).toBeVisible();
    await expect(page.locator('text=200 sq. yd.').first()).toBeVisible();
    await expect(page.locator('text=East Facing').first()).toBeVisible();
    await expect(page.locator('text=40 ft Wide').first()).toBeVisible();
    await expect(page.locator('text=₹50,00,000').first()).toBeVisible();
    await expect(page.locator('text=₹25,000').first()).toBeVisible();

    // 4. Verify Interactive Translucent Minimap
    const minimap = page.locator('text=Venture Cadastral Minimap');
    await expect(minimap).toBeVisible();
    await expect(page.locator('div').filter({ hasText: /^P-42$/ })).toBeVisible();

    // 5. Verify Virtual Walkthrough Hotspot Navigation
    // Hop to 60ft Main Avenue Junction
    const junctionBtn = page.locator('button:has-text("60ft Central Avenue")').first();
    if (await junctionBtn.isVisible()) {
      await junctionBtn.click();
      await expect(page.locator('text=60ft Central Avenue & 40ft Sector Road Cross-Junction')).toBeVisible({ timeout: 8000 });
    }

    // Hop to Venture Entrance & Security Gatehouse
    const entranceBtn = page.locator('button:has-text("Venture Entrance")').first();
    if (await entranceBtn.isVisible()) {
      await entranceBtn.click();
      await expect(page.locator('text=Venture Entrance & Security Gatehouse')).toBeVisible({ timeout: 8000 });
    }

    // Return to Plot #42
    const plot42Btn = page.locator('button:has-text("Plot #42")').first();
    await plot42Btn.click();
    await expect(page.locator('text=Standing Inside Plot #42')).toBeVisible({ timeout: 8000 });

    // 6. Verify Booking Token button for Plot #42
    const bookPlotBtn = page.locator('button:has-text("Book Plot #42")').first();
    await expect(bookPlotBtn).toBeVisible();

    // 7. Switch back to TAB A to verify Cadastral Plot Explorer and button to inspect in 360°
    const tabMapBtn = page.locator('[data-testid="tab-satellite-map"]');
    if (await tabMapBtn.isVisible()) {
      await tabMapBtn.click();
    }
    const stepInsideBtn = page.locator('button:has-text("360° Virtual Walkthrough")').first();
    await expect(stepInsideBtn).toBeVisible();
  });
});
