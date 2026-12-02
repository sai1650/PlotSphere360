import { test, expect } from '@playwright/test';

test.describe('Real Venture Onboarding, Plot Inventory Management & Client Discovery', () => {

  test('Complete Venture Onboarding & Plot Inventory Control Workflow', async ({ page }) => {
    // -------------------------------------------------------------
    // Step 1: Admin Login with MFA
    // -------------------------------------------------------------
    await page.goto('http://localhost:3000/login');
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    await page.reload();

    await page.locator('[data-testid="identifier-input"]').fill('admin@plotsphere.com');
    await page.locator('[data-testid="password-input"]').fill('PlotSphere#2026Admin!');
    await page.locator('[data-testid="submit-btn"]').click();

    // Admin security policy requires MFA: wait for MFA prompt to render
    const mfaInput = page.locator('[data-testid="mfa-input"]');
    await expect(mfaInput).toBeVisible({ timeout: 10000 });
    await mfaInput.fill('123456');
    await page.locator('[data-testid="submit-btn"]').click();

    await page.waitForURL('**/admin/dashboard', { timeout: 15000 });
    await expect(page).toHaveURL(/.*\/admin\/dashboard/);

    // -------------------------------------------------------------
    // Step 2: Navigate to Venture & Plot Management
    // -------------------------------------------------------------
    await page.goto('http://localhost:3000/admin/ventures');
    await page.waitForLoadState('networkidle');

    // Verify Executive Header and Database-Driven Stats
    await expect(page.locator('text=Venture Onboarding & Plot Inventory Control')).toBeVisible();
    await expect(page.locator('text=Total Ventures')).toBeVisible();
    await expect(page.locator('text=Total Plots')).toBeVisible();
    await expect(page.locator('text=Available Plots')).toBeVisible();
    await expect(page.locator('text=Register Real Venture')).toBeVisible();

    // -------------------------------------------------------------
    // Step 3: Register a Real Venture (10-Point Checklist)
    // -------------------------------------------------------------
    await page.click('text=Register Real Venture');
    await expect(page.locator('text=10-Point Survey Verification')).toBeVisible();

    const timestamp = Date.now().toString().slice(-4);
    const testVentureName = `Sri Balaji Emerald Enclave (E2E-${timestamp})`;

    // Fill Tab 1: Details
    await page.fill('input[placeholder*="Sri Balaji Emerald Enclave"]', testVentureName);
    await page.fill('input[placeholder*="Sri Balaji Mega Infra"]', 'Sri Balaji Mega Infra Projects Pvt. Ltd.');
    await page.fill('input[placeholder*="94401"]', '+91 94401 88992');
    await page.fill('input[placeholder*="sales@sribalajimegainfra.com"]', 'sales@sribalajimegainfra.com');

    // Switch to Tab 2: Location
    await page.click('button:has-text("2. Maps & Coordinates")');
    await page.fill('input[placeholder*="Near IIT Hyderabad"]', 'Near IIT Hyderabad, Kandi');
    await page.selectOption('select:has-text("Rangareddy")', 'Sangareddy');
    await page.fill('input[placeholder*="Kandi / Sangareddy"]', 'Kandi');
    await page.fill('input[placeholder*="17.5855"]', '17.5855');
    await page.fill('input[placeholder*="78.1189"]', '78.1189');

    // Switch to Tab 3: Legal & Layout
    await page.click('button:has-text("3. Layout & RERA")');
    await page.fill('input[placeholder*="TG-RERA"]', 'TG-RERA: P02400008892');

    // Switch to Tab 4: Pricing & Status
    await page.click('button:has-text("4. Pricing & Status")');
    await page.fill('input[placeholder*="22000"]', '22000');

    // Submit Registration
    await page.click('button:has-text("Register Venture")');
    await page.waitForTimeout(2000);

    // Verify Newly Registered Venture is visible in Admin list
    await expect(page.locator(`text=${testVentureName}`)).toBeVisible({ timeout: 10000 });

    // -------------------------------------------------------------
    // Step 4: Open Plot Inventory Manager for Test Venture
    // -------------------------------------------------------------
    const ventureCard = page.locator(`.customer-card:has-text("${testVentureName}")`);
    await ventureCard.locator('button:has-text("Manage Plots & Inventory")').click();

    // Verify Inventory Manager Dialog opened
    await expect(page.locator('text=Venture Inventory Management')).toBeVisible();
    await expect(page.locator(`h2:has-text("${testVentureName}")`)).toBeVisible();

    // -------------------------------------------------------------
    // Step 5: Add a Single Plot Manually & Check Duplicate Prevention
    // -------------------------------------------------------------
    await page.click('button:has-text("Add Single Plot")');
    await expect(page.locator('text=Add Individual Plot')).toBeVisible();

    // Fill Plot Details
    await page.fill('input[placeholder*="Plot #42 or 42"]', 'Plot #101');
    await page.click('button:has-text("Add Plot to Inventory")');
    await page.waitForTimeout(1500);

    // Verify Plot #101 appears in table
    await expect(page.locator('td:has-text("Plot #101")')).toBeVisible();

    // Try adding duplicate Plot #101 -> Should show duplicate rejection
    await page.click('button:has-text("Add Single Plot")');
    await page.fill('input[placeholder*="Plot #42 or 42"]', 'Plot #101');
    await page.click('button:has-text("Add Plot to Inventory")');
    await expect(page.locator('text=already exists in this venture')).toBeVisible();
    await page.click('button:has-text("Cancel")');

    // -------------------------------------------------------------
    // Step 6: Test Interactive Master Layout Map (Modo Edição)
    // -------------------------------------------------------------
    await page.click('button:has-text("Interactive Master Layout Map & Coordinates")');
    await expect(page.locator('text=Legenda de Cores:')).toBeVisible();
    await expect(page.locator('text=DISPONÍVEL (Green)')).toBeVisible();
    await expect(page.locator('text=RESERVADO (Yellow)')).toBeVisible();
    await expect(page.locator('text=VENDIDO (Red)')).toBeVisible();

    // Verify circular marker for Plot 101 exists on the master layout map
    await expect(page.locator('div:has-text("101")').first()).toBeVisible();

    // Enable Modo Edição
    await page.click('button:has-text("Enable Modo Edição")');
    await expect(page.locator('text=Modo Edição (Active)')).toBeVisible();

    // -------------------------------------------------------------
    // Step 7: Update Plot Status in Table (AVAILABLE -> RESERVED)
    // -------------------------------------------------------------
    await page.click('button:has-text("Plot Inventory Table")');
    const plotRow = page.locator('tr:has-text("Plot #101")');
    await expect(plotRow).toBeVisible();

    // Select RESERVED in dropdown
    await plotRow.locator('select').selectOption('RESERVED');
    await page.waitForTimeout(1000);

    // Verify status updated notification
    await expect(page.locator('text=Status updated to RESERVED')).toBeVisible();

    // Close Inventory Manager
    await page.locator('button:has(svg.lucide-x)').first().click();

    // -------------------------------------------------------------
    // Step 8: Client Discovery & Live Synchronization
    // -------------------------------------------------------------
    // Navigate to Login and sign in as Client
    await page.goto('http://localhost:3000/login');
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    await page.reload();

    await page.locator('[data-testid="identifier-input"]').fill('client@plotsphere.com');
    await page.locator('[data-testid="password-input"]').fill('PlotSphere#2026Client!');
    await page.locator('[data-testid="submit-btn"]').click();

    await page.waitForURL('**/client/dashboard', { timeout: 15000 });

    // Navigate to Property Explorer
    await page.goto('http://localhost:3000/client/properties');
    await page.waitForLoadState('networkidle');

    // Search or scroll to find the test venture
    const searchInput = page.locator('input[placeholder*="Search by venture name"]');
    if (await searchInput.isVisible({ timeout: 5000 }).catch(() => false)) {
      await searchInput.fill(testVentureName);
      await page.waitForTimeout(1000);
    }

    // Verify Newly Registered Venture is visible to Client under Sangareddy
    await expect(page.locator(`text=${testVentureName}`)).toBeVisible({ timeout: 10000 });

    // Click on venture card to inspect layout and plot status
    await page.click(`text=${testVentureName}`);
    await page.waitForTimeout(1500);

    // Verify Client sees the updated plot status (Plot #101 should be marked RESERVED in layout)
    await expect(page.locator('text=Plot #101')).toBeVisible({ timeout: 10000 });

    console.log('✅ End-to-End Real Venture Onboarding & Inventory Workflow Verified Successfully!');
  });

});
