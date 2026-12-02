import { test, expect } from '@playwright/test';

test.describe('PlotSphere AI 360 - Authentication & Role Isolation Flow', () => {

  test('1. Open application as unauthenticated user -> redirects to Login Page', async ({ page }) => {
    // Navigate to root '/'
    await page.goto('/');

    // Verify automatic redirect to '/login'
    await expect(page).toHaveURL(/\/login/);

    // Verify login form elements are present
    await expect(page.locator('[data-testid="identifier-input"]')).toBeVisible();
    await expect(page.locator('[data-testid="password-input"]')).toBeVisible();
    await expect(page.locator('[data-testid="submit-btn"]')).toBeVisible();
    await expect(page.locator('[data-testid="register-link"]')).toBeVisible();

    // Verify unauthenticated access to protected routes is blocked
    await page.goto('/client/dashboard');
    await expect(page).toHaveURL(/\/login/);

    await page.goto('/builder/dashboard');
    await expect(page).toHaveURL(/\/login/);

    await page.goto('/admin/dashboard');
    await expect(page).toHaveURL(/\/login/);
  });

  test('2. Wrong password -> Access denied with error message, remains on Login Page', async ({ page }) => {
    await page.goto('/login');

    await page.locator('[data-testid="identifier-input"]').fill('client@plotsphere.com');
    await page.locator('[data-testid="password-input"]').fill('IncorrectPassword!2026');
    await page.locator('[data-testid="submit-btn"]').click();

    // Assert error banner appears with the required exact text
    const errorBanner = page.locator('[data-testid="error-message"]');
    await expect(errorBanner).toBeVisible();
    await expect(errorBanner).toContainText('Invalid email/phone or password');

    // Assert URL remains on /login and no dashboard is rendered
    await expect(page).toHaveURL(/\/login/);
  });

  test('3. Correct Client login -> Client Dashboard & Logout', async ({ page }) => {
    await page.goto('/login');

    // Login with seeded Client credentials
    await page.locator('[data-testid="identifier-input"]').fill('client@plotsphere.com');
    await page.locator('[data-testid="password-input"]').fill('PlotSphere#2026Client!');
    await page.locator('[data-testid="submit-btn"]').click();

    // Verify redirect to Client Dashboard
    await expect(page).toHaveURL(/\/client\/dashboard/, { timeout: 15000 });
    await expect(page.locator('text=PlotSphere Customer')).toBeVisible();

    // Strict Role Separation: Client is forbidden from accessing Admin or Builder routes
    await page.goto('/admin/dashboard');
    // Must be blocked and redirected back to /client/dashboard
    await expect(page).toHaveURL(/\/client\/dashboard/, { timeout: 10000 });
    await expect(page.locator('text=Platform Administration')).not.toBeVisible();

    await page.goto('/builder/dashboard');
    // Must be blocked and redirected back to /client/dashboard
    await expect(page).toHaveURL(/\/client\/dashboard/, { timeout: 10000 });
    await expect(page.locator('text=Contractor Operations')).not.toBeVisible();

    // Verify working Logout button
    const logoutBtn = page.locator('[data-testid="logout-btn"]').first();
    await expect(logoutBtn).toBeVisible();
    await logoutBtn.click();

    // Verify session revoked and redirected to /login
    await expect(page).toHaveURL(/\/login/);

    // Verify cannot navigate back to private dashboard after logout
    await page.goto('/client/dashboard');
    await expect(page).toHaveURL(/\/login/);
  });

  test('4. Correct Builder login -> Builder Dashboard & Logout', async ({ page }) => {
    await page.goto('/login');

    // Login with seeded Builder credentials
    await page.locator('[data-testid="identifier-input"]').fill('builder@plotsphere.com');
    await page.locator('[data-testid="password-input"]').fill('PlotSphere#2026Builder!');
    await page.locator('[data-testid="submit-btn"]').click();

    // Verify redirect to Builder Dashboard
    await expect(page).toHaveURL(/\/builder\/dashboard/, { timeout: 15000 });
    await expect(page.locator('text=Contractor Operations')).toBeVisible();
    await expect(page.getByRole('heading', { name: /C\. Venkatesh Rao/i })).toBeVisible();

    // Strict Role Separation: Builder cannot access Client dashboard
    await page.goto('/client/dashboard');
    await expect(page).toHaveURL(/\/builder\/dashboard/, { timeout: 10000 });

    // Logout
    const logoutBtn = page.locator('[data-testid="logout-btn"]').first();
    await expect(logoutBtn).toBeVisible();
    await logoutBtn.click();
    await expect(page).toHaveURL(/\/login/);
  });

  test('5. Correct Admin login -> Admin Dashboard & Logout', async ({ page }) => {
    await page.goto('/login');

    // Login with seeded Admin credentials
    await page.locator('[data-testid="identifier-input"]').fill('admin@plotsphere.com');
    await page.locator('[data-testid="password-input"]').fill('PlotSphere#2026Admin!');
    await page.locator('[data-testid="submit-btn"]').click();

    // Admin security policy requires MFA: wait for MFA prompt to render
    const mfaInput = page.locator('[data-testid="mfa-input"]');
    await expect(mfaInput).toBeVisible({ timeout: 10000 });
    await mfaInput.fill('123456');
    await page.locator('[data-testid="submit-btn"]').click();

    // Verify redirect to Admin Dashboard
    await expect(page).toHaveURL(/\/admin\/dashboard/, { timeout: 15000 });
    await expect(page.locator('text=Platform Administration')).toBeVisible();

    // Logout
    const logoutBtn = page.locator('[data-testid="logout-btn"]').first();
    await expect(logoutBtn).toBeVisible();
    await logoutBtn.click();
    await expect(page).toHaveURL(/\/login/);
  });

  test('6. Client Registration -> Creates CLIENT role only & logs in', async ({ page }) => {
    await page.goto('/login');
    await page.locator('[data-testid="register-link"]').click();
    await expect(page).toHaveURL(/\/register/);

    const timestamp = Date.now();
    const testEmail = `newclient_${timestamp}@plotsphere.com`;
    const testPhone = `+1555${String(timestamp).slice(-7)}`;

    await page.locator('[data-testid="register-fullname"]').fill('Ananya Sharma');
    await page.locator('[data-testid="register-email"]').fill(testEmail);
    await page.locator('[data-testid="register-phone"]').fill(testPhone);
    await page.locator('[data-testid="register-password"]').fill('AnanyaPlotSphere#2026!');
    await page.locator('[data-testid="register-confirm-password"]').fill('AnanyaPlotSphere#2026!');
    await page.locator('[data-testid="register-terms"]').check();

    await page.locator('[data-testid="register-continue-btn"]').click();

    // Step 2: OTP Verification
    const otpInput = page.locator('[data-testid="register-otp-input"]');
    await expect(otpInput).toBeVisible();
    await otpInput.fill('123456');
    await page.locator('[data-testid="register-verify-btn"]').click();

    // Verify redirect to Client Dashboard
    await expect(page).toHaveURL(/\/client\/dashboard/, { timeout: 15000 });
    await expect(page.locator('text=Ananya Sharma').first()).toBeVisible();

    // Clean logout
    await page.locator('[data-testid="logout-btn"]').first().click();
    await expect(page).toHaveURL(/\/login/);
  });

});
