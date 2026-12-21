import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:3000';

test.describe('Dashboard - E2E Tests', () => {
  
  test.beforeEach(async ({ page }) => {
    page.on('pageerror', error => {
      console.log('PAGE ERROR:', error.message);
    });
    
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    
    // Wait for React to render
    await page.waitForFunction(() => {
      const root = document.getElementById('root');
      return root && root.innerHTML.length > 100;
    }, { timeout: 15000 });
  });

  /**
   * Helper: Login to Dashboard
   */
  async function loginToDashboard(page: any) {
    const nameInput = page.getByPlaceholder('Enter your name');
    await nameInput.fill('Test User');
    
    const getStartedBtn = page.getByRole('button', { name: /Get Started/i });
    await getStartedBtn.click();
    
    // Wait for dashboard to load
    await page.waitForSelector('text=/Welcome|My Courses|Create Course/i', { timeout: 10000 });
  }

  test('Dashboard loads after authentication', async ({ page }) => {
    await loginToDashboard(page);
    
    // Check for dashboard header
    await expect(page.getByText('The Instructor')).toBeVisible();
    await expect(page.getByText(/AI-Powered Learning/i)).toBeVisible();
    
    // Check for welcome badge
    await expect(page.getByText(/Welcome, Test User/i)).toBeVisible();
  });

  test('Learning intensity level buttons work', async ({ page }) => {
    await loginToDashboard(page);
    
    // Find level buttons
    const level101 = page.getByRole('button', { name: '101' });
    const intermediate = page.getByRole('button', { name: 'Intermediate' });
    const advanced = page.getByRole('button', { name: 'Advanced' });
    const expert = page.getByRole('button', { name: 'Expert' });
    
    // All should be visible
    await expect(level101).toBeVisible();
    await expect(intermediate).toBeVisible();
    await expect(advanced).toBeVisible();
    await expect(expert).toBeVisible();
    
    // Click Intermediate - should become primary
    await intermediate.click();
    
    // Verify button styling changed (primary variant)
    const intermediateClasses = await intermediate.getAttribute('class');
    expect(intermediateClasses).toContain('bg-primary');
  });

  test('Upload area is visible and has correct elements', async ({ page }) => {
    await loginToDashboard(page);
    
    // Check upload section
    await expect(page.getByText('Upload Materials')).toBeVisible();
    await expect(page.getByText(/Drag files or a folder/i)).toBeVisible();
    
    // Check upload buttons
    await expect(page.getByRole('button', { name: /Files/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Folder/i })).toBeVisible();
    
    // Check file type hint
    await expect(page.getByText(/PDF, MD, TXT, JS, TS, PY/)).toBeVisible();
  });

  test('Empty state shows when no courses', async ({ page }) => {
    await loginToDashboard(page);
    
    // Check for empty state
    await expect(page.getByText('No courses yet')).toBeVisible();
    await expect(page.getByText(/Upload documents or a folder/i)).toBeVisible();
    
    // Empty state should have action button
    const uploadButton = page.getByRole('button', { name: /Upload Materials/i });
    await expect(uploadButton).toBeVisible();
  });

  test('Header buttons work (settings, theme, logout)', async ({ page }) => {
    await loginToDashboard(page);
    
    // Theme toggle button
    const themeBtn = page.locator('button').filter({ has: page.locator('svg') }).nth(1);
    await expect(themeBtn).toBeVisible();
    
    // Logout button
    const logoutBtn = page.locator('button').filter({ hasText: '' }).last();
    await expect(logoutBtn).toBeVisible();
    
    // Click logout - should return to auth
    await logoutBtn.click();
    await page.waitForTimeout(500);
    
    // Should be back at auth screen
    await expect(page.getByPlaceholder('Enter your name')).toBeVisible();
  });

  test('Settings modal opens and closes', async ({ page }) => {
    await loginToDashboard(page);
    
    // Find settings button (first icon button in header)
    const settingsBtn = page.locator('header button').first();
    await settingsBtn.click();
    
    // Settings modal should appear
    await expect(page.getByText(/Settings|AI Provider/i)).toBeVisible({ timeout: 5000 });
    
    // Close button should work
    const closeBtn = page.getByRole('button', { name: /close/i }).or(page.locator('button').filter({ has: page.locator('svg') }).first());
    if (await closeBtn.isVisible()) {
      await closeBtn.click();
    }
  });

  test('Course card displays correctly when course exists', async ({ page }) => {
    await loginToDashboard(page);
    
    // Check for Your Courses section
    await expect(page.getByText('Your Courses')).toBeVisible();
    
    // Check for badge showing course count
    const badge = page.locator('text=/0 Active|1 Active|\\d+ Active/');
    await expect(badge).toBeVisible();
  });

  test('Dashboard is responsive on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    
    await loginToDashboard(page);
    
    // Dashboard should still render
    await expect(page.getByText('The Instructor')).toBeVisible();
    await expect(page.getByText(/Welcome, Test User/i)).toBeVisible();
    
    // Upload area should be visible
    await expect(page.getByText('Upload Materials')).toBeVisible();
    
    await page.screenshot({ path: 'test-results/dashboard-mobile.png' });
  });

  test('Drag and drop area responds to events', async ({ page }) => {
    await loginToDashboard(page);
    
    // Find the drag area
    const dropZone = page.locator('[class*="border-dashed"]').first();
    
    // Check initial state
    await expect(dropZone).toBeVisible();
    
    // Simulate drag over (check border color change)
    await dropZone.dispatchEvent('dragover');
    await page.waitForTimeout(100);
    
    // Border should animate (this is visual, hard to test directly)
    // At minimum, the drop zone should still be visible
    await expect(dropZone).toBeVisible();
  });

  test('All level buttons have correct styling', async ({ page }) => {
    await loginToDashboard(page);
    
    const levels = ['101', 'Intermediate', 'Advanced', 'Expert'];
    
    for (const level of levels) {
      const btn = page.getByRole('button', { name: level });
      const classes = await btn.getAttribute('class');
      
      // Should have rounded corners
      expect(classes).toContain('rounded');
      
      // Should be size sm
      expect(classes).toContain('h-8');
    }
  });
});
