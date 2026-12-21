import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:3000';

test.describe('The Instructor - Smoke Tests', () => {
  
  test.beforeEach(async ({ page }) => {
    // Capture page errors for debugging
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

  test('Auth screen loads correctly', async ({ page }) => {
    // Check for app title
    await expect(page.getByRole('heading', { name: /The Instructor/i })).toBeVisible();
    
    // Check for name input
    await expect(page.getByPlaceholder('Enter your name')).toBeVisible();
    
    // Check for Get Started button
    const getStartedBtn = page.getByRole('button', { name: /Get Started/i });
    await expect(getStartedBtn).toBeVisible();
    await expect(getStartedBtn).toBeDisabled(); // Should be disabled initially
  });

  test('Can enter name and navigate to dashboard', async ({ page }) => {
    // Fill in the name
    const nameInput = page.getByPlaceholder('Enter your name');
    await nameInput.fill('Test User');
    
    // Button should be enabled now
    const getStartedBtn = page.getByRole('button', { name: /Get Started/i });
    await expect(getStartedBtn).toBeEnabled();
    
    // Click to enter
    await getStartedBtn.click();
    
    // Wait for navigation/dashboard
    await page.waitForTimeout(1000);
    
    // Should see dashboard elements
    await expect(page.getByText(/My Courses|Welcome|Create Course/i).first()).toBeVisible({ timeout: 10000 });
  });

  test('Input validation works', async ({ page }) => {
    const nameInput = page.getByPlaceholder('Enter your name');
    const getStartedBtn = page.getByRole('button', { name: /Get Started/i });
    
    // Initially disabled
    await expect(getStartedBtn).toBeDisabled();
    
    // Type something
    await nameInput.fill('Test');
    await expect(getStartedBtn).toBeEnabled();
    
    // Clear it
    await nameInput.clear();
    await expect(getStartedBtn).toBeDisabled();
    
    // Type whitespace only
    await nameInput.fill('   ');
    await expect(getStartedBtn).toBeDisabled();
  });

  test('Theme styling applied', async ({ page }) => {
    // Take screenshot for visual verification
    await page.screenshot({ path: 'test-results/auth-desktop.png' });
    
    // Check that CSS classes are applied
    const card = page.locator('[class*="rounded"]').first();
    await expect(card).toBeVisible();
    
    // Check for gradient backgrounds
    const bgElement = page.locator('[class*="bg-primary"]').first();
    await expect(bgElement).toBeVisible();
  });

  test('Responsive - mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(500);
    
    // Page should still render properly
    await expect(page.getByRole('heading', { name: /The Instructor/i })).toBeVisible();
    await expect(page.getByPlaceholder('Enter your name')).toBeVisible();
    
    await page.screenshot({ path: 'test-results/auth-mobile.png' });
  });

  test('Button styling correct', async ({ page }) => {
    const getStartedBtn = page.getByRole('button', { name: /Get Started/i });
    
    // Check button has correct classes (primary variant)
    const btnClasses = await getStartedBtn.getAttribute('class');
    expect(btnClasses).toContain('bg-primary');
    expect(btnClasses).toContain('rounded-lg');
    
    // Check size classes (lg size)
    expect(btnClasses).toContain('h-12');
  });

  test('Input styling correct', async ({ page }) => {
    const nameInput = page.getByPlaceholder('Enter your name');
    
    // Check input has correct styling
    const inputClasses = await nameInput.getAttribute('class');
    expect(inputClasses).toContain('rounded-lg');
    
    // Check for label
    const label = page.getByText(/What should we call you/i);
    await expect(label).toBeVisible();
  });
});
