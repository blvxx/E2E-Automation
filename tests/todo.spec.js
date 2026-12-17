const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('shows empty state on first launch', async ({ page }) => {
  await expect(page.locator('#emptyState')).toBeVisible();
  await expect(page.locator('#footer')).toBeHidden();
});

test('adds task with button and clears input', async ({ page }) => {
  await page.locator('#taskInput').fill('Buy milk');
  await page.locator('#addBtn').click();
  await expect(page.locator('#taskList li')).toHaveCount(1);
  await expect(page.locator('#taskList')).toContainText('Buy milk');
  await expect(page.locator('#taskInput')).toHaveValue('');
  await expect(page.locator('#taskCount')).toContainText('1');
});

test('adds task with Enter key', async ({ page }) => {
  await page.locator('#taskInput').fill('Call dentist');
  await page.locator('#taskInput').press('Enter');
  await expect(page.locator('#taskList li')).toHaveCount(1);
});

test('does not add blank or whitespace-only tasks', async ({ page }) => {
  await page.locator('#addBtn').click();
  await page.locator('#taskInput').fill('   ');
  await page.locator('#addBtn').click();
  await expect(page.locator('#taskList li')).toHaveCount(0);
});

test('toggles completion and updates active counter', async ({ page }) => {
  await page.locator('#taskInput').fill('Task one');
  await page.locator('#addBtn').click();
  await page.locator('#taskList input[type=checkbox]').check();
  await expect(page.locator('#taskList li')).toHaveClass(/completed/);
  await expect(page.locator('#taskCount')).toContainText('0');
});

test('deletes a task', async ({ page }) => {
  await page.locator('#taskInput').fill('Delete me');
  await page.locator('#addBtn').click();
  await page.locator('#taskList .delete-btn').click();
  await expect(page.locator('#taskList li')).toHaveCount(0);
  await expect(page.locator('#emptyState')).toBeVisible();
});

test('clears completed tasks but keeps active tasks', async ({ page }) => {
  await page.locator('#taskInput').fill('Active');
  await page.locator('#addBtn').click();
  await page.locator('#taskInput').fill('Done');
  await page.locator('#addBtn').click();
  await page.locator('#taskList input[type=checkbox]').nth(1).check();
  await page.locator('#clearCompletedBtn').click();
  await expect(page.locator('#taskList li')).toHaveCount(1);
  await expect(page.locator('#taskList')).toContainText('Active');
});

test('persists tasks after a real browser reload', async ({ page }) => {
  await page.locator('#taskInput').fill('Persist me');
  await page.locator('#addBtn').click();
  await page.reload();
  await expect(page.locator('#taskList')).toContainText('Persist me');
});

test('exposes accessible names and document landmarks', async ({ page }) => {
  await expect(page).toHaveTitle('To-Do List | Todo Test QA Lab');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await expect(page.getByRole('main')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Мои задачи' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Новая задача' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Добавить задачу' })).toBeVisible();
});

test('uses task text as text rather than executable HTML', async ({ page }) => {
  const payload = '<img src=x onerror=window.__xss=1>';
  await page.locator('#taskInput').fill(payload);
  await page.locator('#addBtn').click();

  await expect(page.locator('.task-text')).toHaveText(payload);
  await expect(page.locator('#taskList img')).toHaveCount(0);
  expect(await page.evaluate(() => window.__xss)).toBeUndefined();
});

test('keeps focus in the input after creating a task', async ({ page }) => {
  const input = page.locator('#taskInput');
  await input.fill('Keep keyboard flow');
  await page.locator('#addBtn').click();
  await expect(input).toBeFocused();
});

test('toggles a task when its associated label text is clicked', async ({ page }) => {
  await page.locator('#taskInput').fill('Label toggles checkbox');
  await page.locator('#addBtn').click();
  const checkbox = page.locator('#taskList input[type=checkbox]');
  await page.getByText('Label toggles checkbox').click();
  await expect(checkbox).toBeChecked();
  await expect(page.locator('#taskList li')).toHaveClass(/completed/);
});

test('recovers safely from malformed saved task data', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('tasks', '{not-valid-json'));
  await page.reload();
  await expect(page.locator('#emptyState')).toBeVisible();
  await expect(page.locator('#taskList li')).toHaveCount(0);
});

test('rejects unsupported HTTP methods at the local test server', async ({ page }) => {
  const response = await page.request.post('/');
  expect(response.status()).toBe(405);
  expect(response.headers().allow).toBe('GET, HEAD');
});

test('returns a controlled not-found response for missing assets', async ({ page }) => {
  const response = await page.request.get('/missing-test-asset.js');
  expect(response.status()).toBe(404);
});


test('keeps keyboard focus on a checkbox after changing task state', async ({ page }) => {
  await page.locator('#taskInput').fill('Keyboard completion');
  await page.locator('#addBtn').click();
  const checkbox = page.locator('#taskList input[type=checkbox]');
  await checkbox.focus();
  await page.keyboard.press('Space');
  await expect(checkbox).toBeChecked();
  await expect(checkbox).toBeFocused();
});

test('moves focus to the next delete control after removing a task', async ({ page }) => {
  for (const title of ['First task', 'Second task']) {
    await page.locator('#taskInput').fill(title);
    await page.locator('#addBtn').click();
  }

  const deleteButtons = page.locator('#taskList .delete-btn');
  await deleteButtons.first().focus();
  await page.keyboard.press('Enter');

  await expect(page.locator('#taskList li')).toHaveCount(1);
  await expect(page.locator('#taskList')).toContainText('Second task');
  await expect(page.locator('#taskList .delete-btn')).toBeFocused();

  await page.locator('#taskList .delete-btn').click();
  await expect(page.locator('#taskList li')).toHaveCount(0);
  await expect(page.locator('#taskInput')).toBeFocused();
});

test('normalises malformed task records and rejects oversized saved collections', async ({ page }) => {
  await page.evaluate(() => {
    localStorage.setItem('tasks', JSON.stringify([
      { text: '  Valid task  ', completed: false, extra: 'discarded' },
      { text: '', completed: false },
      { text: 'x'.repeat(161), completed: false },
      { text: 'Wrong completion type', completed: 'false' },
      null,
    ]));
  });
  await page.reload();

  await expect(page.locator('#taskList li')).toHaveCount(1);
  await expect(page.locator('#taskList')).toContainText('Valid task');
  await expect(page.locator('#taskCount')).toHaveText('1 активная задача');

  await page.evaluate(() => {
    const oversized = Array.from({ length: 1001 }, (_, index) => ({
      text: `Task ${index}`,
      completed: false,
    }));
    localStorage.setItem('tasks', JSON.stringify(oversized));
  });
  await page.reload();
  await expect(page.locator('#taskList li')).toHaveCount(0);
  await expect(page.locator('#emptyState')).toBeVisible();
});

test('serves HEAD requests without a response body', async ({ page }) => {
  const response = await page.request.head('/');
  expect(response.status()).toBe(200);
  expect(response.headers()['x-content-type-options']).toBe('nosniff');
  expect(await response.body()).toHaveLength(0);
});


test("rejects URL-encoded path traversal outside the static server root", async ({ page }) => {
  const response = await page.request.get("/%2e%2e%2fpackage.json");
  expect(response.status()).toBe(403);
  await expect(response.text()).resolves.toBe("Forbidden");
});
