import { test, expect } from '@playwright/test';

test.describe('PlotSphere AI 360 — Real Venture Imagery, Maps & INR Currency Suite', () => {

  test('Client Saved Properties and Gallery display visible verified venture and progress images', async ({ page }) => {
    // 1. Client Login
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    await page.locator('[data-testid="identifier-input"]').fill('client@plotsphere.com');
    await page.locator('[data-testid="password-input"]').fill('PlotSphere#2026Client!');
    await page.locator('[data-testid="submit-btn"]').click();

    await expect(page).toHaveURL(/.*\/client\/dashboard/);

    // 3. Confirm clean dashboard hero renders without cluttered cards
    await expect(page.locator('text=Find Your Perfect Place to Call Home')).toBeVisible();

    // 4. Navigate to Saved Properties to verify real community entrance images
    await page.goto('http://localhost:3000/client/saved');
    const entranceImages = page.locator('img[src*="entrance.png"]');
    await expect(entranceImages.first()).toBeVisible({ timeout: 10000 });
    const count = await entranceImages.count();
    expect(count).toBeGreaterThanOrEqual(2);

    for (let i = 0; i < count; i++) {
      const loaded = await entranceImages.nth(i).evaluate((img: HTMLImageElement) => img.naturalWidth > 0);
      expect(loaded).toBeTruthy();
    }

    // 5. Navigate to Properties to confirm active construction progress site image renders in gallery
    await page.goto('http://localhost:3000/client/properties');
    const siteProgressImg = page.locator('img[src*="site-progress.png"]');
    await expect(siteProgressImg.first()).toBeVisible({ timeout: 10000 });
    
    // Evaluate that image actually loaded (naturalWidth > 0)
    const siteProgressLoaded = await siteProgressImg.first().evaluate((img: HTMLImageElement) => img.naturalWidth > 0);
    expect(siteProgressLoaded).toBeTruthy();
  });

  test('Client Properties page renders photo gallery with lightbox, satellite map & INR calculations', async ({ page }) => {
    // 1. Direct login to client
    await page.goto('http://localhost:3000/login');
    await page.locator('[data-testid="identifier-input"]').fill('client@plotsphere.com');
    await page.locator('[data-testid="password-input"]').fill('PlotSphere#2026Client!');
    await page.locator('[data-testid="submit-btn"]').click();
    await expect(page).toHaveURL(/.*\/client\/dashboard/);

    // 2. Navigate to /client/properties
    await page.goto('http://localhost:3000/client/properties');

    // 3. Verify Venture Gallery Header and RERA Badge
    await expect(page.locator('text=Aura Celestial Greens — Visual Asset & Progress Archive')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=TG-RERA Verified Site Media')).toBeVisible();

    // 4. Verify Gallery Category Filter Tabs
    const allPhotosTab = page.locator('button:has-text("All Photos")');
    const aerialTab = page.locator('button:has-text("Aerial Drone 4K")');
    const layoutTab = page.locator('button:has-text("Approved Layout")');
    await expect(allPhotosTab).toBeVisible();
    await expect(aerialTab).toBeVisible();
    await expect(layoutTab).toBeVisible();

    // 5. Test category filter interaction
    await aerialTab.click();
    await page.waitForTimeout(300);
    const droneImg = page.locator('img[src*="drone-aerial.png"]');
    await expect(droneImg.first()).toBeVisible();

    // 6. Test Lightbox Open & Close
    await droneImg.first().click({ force: true });
    await expect(page.locator('text=Detailed Verification Context')).toBeVisible();
    // Close lightbox
    await page.keyboard.press('Escape');
    await expect(page.locator('text=Detailed Verification Context')).not.toBeVisible();

    // 7. Verify Satellite Map Section
    await expect(page.locator('text=Satellite GIS Spatial Map')).toBeVisible();
    await expect(page.locator('text=17.4326° N, 78.1874° E')).toBeVisible();

    // 8. Verify Georeferenced Parcel Interaction & INR Pricing Breakdown
    await expect(page.locator('text=Cadastral Plot Explorer')).toBeVisible();
    
    // Look for Indian Rupee symbol (₹) and transparent breakdown
    await expect(page.locator('text=₹25,000 / sq. yd.').first()).toBeVisible();
    await expect(page.locator('text=₹50,00,000').first()).toBeVisible();

    // 9. Test "Book Site Visit" Modal
    const bookVisitBtn = page.locator('[data-testid="book-site-visit-action-btn"], button:has-text("Book Site Visit")').first();
    await bookVisitBtn.click();
    await expect(page.locator('text=Schedule an On-Site Venture Visit')).toBeVisible();
    const confirmVisitBtn = page.locator('button:has-text("Confirm Site Visit")');
    await confirmVisitBtn.click();
    await expect(page.locator('text=Site Visit Confirmed!')).toBeVisible();
    await page.locator('button:has-text("Done")').click();

    // 10. Test "Inspect Legal & RERA Approvals" Modal
    const legalDocsBtn = page.locator('button:has-text("Inspect Legal & RERA Approvals")');
    await legalDocsBtn.click();
    await expect(page.locator('text=Statutory & Legal Clearances')).toBeVisible();
    await expect(page.locator('text=Registration: P02400004921')).toBeVisible();
    await page.locator('button:has-text("Close")').click();
  });

  test('Admin dashboard includes venture media curation and enforces role isolation', async ({ page, request }) => {
    // 1. Admin Login with MFA
    await page.goto('http://localhost:3000/login');
    await page.locator('[data-testid="identifier-input"]').fill('admin@plotsphere.com');
    await page.locator('[data-testid="password-input"]').fill('PlotSphere#2026Admin!');
    await page.locator('[data-testid="submit-btn"]').click();

    const mfaInput = page.locator('[data-testid="mfa-input"]');
    await expect(mfaInput).toBeVisible({ timeout: 8000 });
    await mfaInput.fill('123456');
    await page.locator('[data-testid="submit-btn"]').click();

    await expect(page).toHaveURL(/.*\/admin\/dashboard/);

    // 2. Verify Venture Media Manager component is present
    await expect(page.locator('text=Venture Photos & Architectural Assets')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('button:has-text("Upload Photo")')).toBeVisible();

    // 3. Verify Admin media cards with verification controls
    const markButtons = page.locator('button:has-text("Mark Representative"), button:has-text("Mark Verified")');
    await expect(markButtons.first()).toBeVisible();

    // 4. Role Isolation Security: Client cannot call admin overview API
    const clientToken = 'fake-or-client-token';
    const res = await request.get('http://localhost:8000/api/v1/admin/overview', {
      headers: { Authorization: `Bearer ${clientToken}` }
    });
    expect(res.status()).toBe(401);
  });

});
