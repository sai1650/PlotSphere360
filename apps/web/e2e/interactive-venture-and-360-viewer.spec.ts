import { test, expect } from '@playwright/test';

test.describe('Phase 3: Interactive Venture Layout & 360° Plot Experience', () => {
  test.setTimeout(60000);

  test('Full Phase 3 Workflow: Layout, Plot #42 Details & True 360° Panorama', async ({ page }) => {
    // 1. Authenticate as Client
    await page.goto('http://localhost:3000/login');
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    await page.reload();

    await page.locator('[data-testid="identifier-input"]').fill('client@plotsphere.com');
    await page.locator('[data-testid="password-input"]').fill('PlotSphere#2026Client!');
    await page.locator('[data-testid="submit-btn"]').click();
    await page.waitForURL('**/client/dashboard', { timeout: 20000 });

    // 2. Navigate to Find Properties
    await page.click('[data-testid="nav-properties"]');
    await page.waitForURL('**/client/properties*', { timeout: 15000 });

    // 3. TASK 1: INTERACTIVE VENTURE LAYOUT
    const layoutSection = page.locator('#interactive-layout-section');
    await expect(layoutSection).toBeVisible({ timeout: 15000 });

    // Verify Master Plan heading
    await expect(layoutSection.locator('text=Interactive Venture Master Plan')).toBeVisible();

    // Verify Availability Legend (Green: Available, Amber: Reserved, Red: Sold)
    await expect(layoutSection.locator('text=Available (')).toBeVisible();
    await expect(layoutSection.locator('text=Reserved (')).toBeVisible();
    await expect(layoutSection.locator('text=Sold (')).toBeVisible();

    // Verify Zoom & Viewport Controls
    await expect(page.locator('[data-testid="layout-zoom-in"]')).toBeVisible();
    await expect(page.locator('[data-testid="layout-zoom-out"]')).toBeVisible();

    // Test Zoom In
    await page.click('[data-testid="layout-zoom-in"]');
    await page.waitForTimeout(300);
    await expect(page.locator('[data-testid="layout-zoom-level"]')).toContainText('125%');

    // Test Zoom Out
    await page.click('[data-testid="layout-zoom-out"]');
    await page.waitForTimeout(300);
    await expect(page.locator('[data-testid="layout-zoom-level"]')).toContainText('100%');

    // 4. TASK 2: PLOT DETAILS FOR PLOT #42
    const plot42InSvg = page.locator('[data-testid="plot-item-42"]');
    await expect(plot42InSvg).toBeVisible({ timeout: 15000 });
    await plot42InSvg.click();

    // Verify exact Plot #42 details:
    // Plot Number
    await expect(page.locator('[data-testid="selected-plot-number"]')).toContainText('Plot #42');
    // Area
    await expect(page.locator('[data-testid="selected-plot-area"]')).toContainText('200 Sq. Yards');
    // Facing
    await expect(page.locator('[data-testid="selected-plot-facing"]')).toContainText('EAST Facing');
    // Road Frontage
    await expect(page.locator('[data-testid="selected-plot-road"]')).toContainText('40 Feet Road Frontage');
    // Price
    await expect(page.locator('[data-testid="selected-plot-price"]')).toContainText('₹50,00,000');
    // Availability
    await expect(page.locator('[data-testid="selected-plot-status"]')).toContainText('Available');

    // Verify associated real photograph with Demarcation Stone P-42
    await expect(page.locator('text=Demarcation Stone P-42').first()).toBeVisible();

    // Test Action Button 1: Save Plot
    const saveBtn = page.locator('[data-testid="save-plot-bottom-btn"]');
    await expect(saveBtn).toBeVisible();
    await saveBtn.click();
    await expect(saveBtn).toContainText(/Save Plot|Saved Plot/);

    // Test Action Button 2: Contact Builder
    const contactBtn = page.locator('[data-testid="contact-builder-btn"]');
    await expect(contactBtn).toBeVisible();
    await contactBtn.click();
    await expect(page.locator('text=Contact Assigned Builder')).toBeVisible();
    await page.click('button:has-text("Cancel")');

    // Test Action Button 3: Book Site Visit
    const visitBtn = page.locator('[data-testid="book-site-visit-action-btn"]');
    await expect(visitBtn).toBeVisible();
    await visitBtn.click();
    await expect(page.locator('text=Schedule Visit for Plot #42')).toBeVisible();
    await page.click('button:has-text("Cancel")');

    // 5. TASK 3: TRUE 360° VIEWER
    const view360Btn = page.locator('[data-testid="view-360-btn"]');
    await expect(view360Btn).toBeVisible();
    await view360Btn.click();
    await page.waitForTimeout(500);

    const viewer360 = page.locator('[data-testid="viewer-360-container"]');
    await expect(viewer360).toBeVisible({ timeout: 15000 });

    // Verify Canvas is rendered
    const canvas = viewer360.locator('canvas');
    await expect(canvas).toBeVisible();

    // Verify 360 Viewer active node is Plot #42
    await expect(page.locator('text=Active 360° Plot Inspection: Plot #42')).toBeVisible();

    // Verify Controls: Zoom In, Zoom Out, Reset, Auto-Rotate, Fullscreen
    await expect(page.locator('[data-testid="zoom-in-360"]')).toBeVisible();
    await expect(page.locator('[data-testid="zoom-out-360"]')).toBeVisible();
    await expect(page.locator('[data-testid="reset-view-360"]')).toBeVisible();
    await expect(page.locator('[data-testid="fullscreen-360"]')).toBeVisible();

    // Test Zoom controls
    await page.click('[data-testid="zoom-in-360"]');
    await page.waitForTimeout(200);
    await page.click('[data-testid="zoom-out-360"]');
    await page.waitForTimeout(200);
    await page.click('[data-testid="reset-view-360"]');

    // Verify Separately Labeled Google Street View option
    const streetViewLink = page.locator('[data-testid="street-view-external-btn"]');
    await expect(streetViewLink).toBeVisible();
    await expect(streetViewLink).toContainText('Nearby Street View (External GIS Coverage)');

    // Test hopping between 360 nodes
    const nodeBtn01 = page.locator('[data-testid="node-pano_plot_01"]');
    if (await nodeBtn01.isVisible()) {
      await nodeBtn01.click();
      await page.waitForTimeout(400);
    }

    const nodeBtn42 = page.locator('[data-testid="node-pano_plot_42"]');
    await expect(nodeBtn42).toBeVisible();
    await nodeBtn42.click();
    await page.waitForTimeout(400);
    await expect(page.locator('text=Active 360° Plot Inspection: Plot #42')).toBeVisible();
  });

});
