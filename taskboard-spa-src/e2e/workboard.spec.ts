import { readFile } from "node:fs/promises";
import { expect, test, type Locator, type Page } from "@playwright/test";
import type { Task } from "../src/domain";

const smokeTask = "QA smoke task";
const editedTask = "QA smoke task edited";

async function createTask(
  page: Page,
  title: string,
  options: { project?: string; priority?: string; status?: string } = {},
): Promise<void> {
  await page.getByRole("button", { name: /New task/ }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByLabel(/Task title/).fill(title);
  await dialog.getByLabel("Project").selectOption(options.project ?? "Platform");
  await dialog.getByLabel("Priority").selectOption(options.priority ?? "high");
  await dialog.getByLabel("Status").selectOption(options.status ?? "backlog");
  await dialog.getByRole("button", { name: "Create task" }).click();
  await expect(dialog).toBeHidden();
}

function taskCard(page: Page, title: string): Locator {
  return page.locator(".task-card").filter({ hasText: title });
}

test("renders the demo workspace and four workflow columns", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Task board" })).toBeVisible();
  for (const name of ["Backlog", "In progress", "In review", "Done"]) {
    await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
  }
  await expect(page.locator(".task-card")).toHaveCount(6);
  await expect(page.getByText("Demo environment")).toBeVisible();
});

test("creates, searches, edits, advances, deletes and resets a task", async ({ page }) => {
  await page.goto("/");
  await createTask(page, smokeTask);

  await expect(taskCard(page, smokeTask)).toHaveCount(1);
  await page.getByRole("textbox", { name: "Search tasks, people or tags" }).fill("QA smoke");
  await expect(taskCard(page, smokeTask)).toHaveCount(1);
  await page.getByRole("textbox", { name: "Search tasks, people or tags" }).fill("");
  await expect(page.locator(".task-card")).toHaveCount(7);

  await taskCard(page, smokeTask).locator(".task-title-heading button").click();
  const editDialog = page.getByRole("dialog");
  await expect(editDialog).toBeVisible();
  await editDialog.getByLabel(/Task title/).fill(editedTask);
  await editDialog.getByRole("button", { name: "Save changes" }).click();
  await expect(taskCard(page, editedTask)).toHaveCount(1);

  await taskCard(page, editedTask)
    .getByRole("button", { name: `Move task to next stage: ${editedTask}` })
    .click();
  const inProgressColumn = page
    .locator(".board-column")
    .filter({ has: page.getByRole("heading", { name: "In progress", exact: true }) });
  await expect(inProgressColumn.locator(".task-title-heading button", { hasText: editedTask })).toHaveCount(1);

  await page.getByRole("button", { name: /List/ }).click();
  const editedRow = page.getByRole("row").filter({ hasText: editedTask });
  await expect(editedRow).toBeVisible();
  await expect(editedRow.getByText("In progress")).toBeVisible();

  await page.getByRole("button", { name: /Board/ }).click();
  await taskCard(page, editedTask).locator(".task-title-heading button").click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete task" }).click();
  await expect(taskCard(page, editedTask)).toHaveCount(0);

  await page.getByRole("button", { name: "Reset demo" }).click();
  await expect(page.locator(".task-card")).toHaveCount(6);
  await expect(page.getByRole("heading", { name: "Backlog", exact: true })).toBeVisible();
});

test("filters the list by project, priority and text", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /List/ }).click();

  await page.locator(".side-nav").getByRole("button", { name: /Growth/ }).click();
  await expect(page.locator("tbody tr")).toHaveCount(2);

  await page.getByLabel("Filter by priority").selectOption("low");
  await expect(page.locator("tbody tr")).toHaveCount(2);

  await page.getByRole("textbox", { name: "Search tasks, people or tags" }).fill("pricing");
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await expect(page.locator("tbody")).toContainText("Refresh pricing page copy");

  await page.getByRole("button", { name: "Reset demo" }).click();
  await expect(page.locator("tbody tr")).toHaveCount(6);
});

test("persists new tasks after a browser reload", async ({ page }) => {
  await page.goto("/");
  await createTask(page, "Persistence check", { project: "Growth", priority: "medium" });
  await expect(taskCard(page, "Persistence check")).toHaveCount(1);
  await page.reload();
  await expect(taskCard(page, "Persistence check")).toHaveCount(1);
  await page.getByRole("button", { name: "Reset demo" }).click();
  await expect(page.locator(".task-card")).toHaveCount(6);
});

test("handles corrupt local storage and recovers the sample workspace", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("workboard-demo-v1", "{invalid-json");
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Task board" })).toBeVisible();
  await expect(page.locator(".task-card")).toHaveCount(6);
});

test("keeps editing usable when browser storage quota is exhausted", async ({ page }) => {
  await page.addInitScript(() => {
    const originalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === "workboard-demo-v1") {
        throw new DOMException("Quota exceeded", "QuotaExceededError");
      }
      return originalSetItem.call(this, key, value);
    };
  });

  await page.goto("/");
  const notice = page.getByRole("status");
  await expect(notice).toContainText(
    "Browser storage is unavailable. Changes will not persist after refresh.",
  );

  await createTask(page, "Storage limit check");
  await expect(taskCard(page, "Storage limit check")).toHaveCount(1);
  await expect(notice).toBeVisible();

  await page.reload();
  await expect(page.locator(".task-card")).toHaveCount(6);
  await expect(page.getByRole("status")).toContainText(
    "Browser storage is unavailable. Changes will not persist after refresh.",
  );
});

test("keeps the workspace usable at a narrow mobile viewport", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Task board" })).toBeVisible();

  for (const width of [320, 375, 768]) {
    await page.setViewportSize({ width, height: 812 });
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(dimensions.content, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(dimensions.viewport);
  }
});


test("keeps the task dialog modal, traps keyboard focus and restores focus on Escape", async ({ page }) => {
  await page.goto("/");
  const openButton = page.getByRole("button", { name: /New task/ });
  await openButton.click();

  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(page.locator(".app-shell")).toHaveJSProperty("inert", true);
  await expect(dialog.getByLabel(/Task title/)).toBeFocused();

  const closeButton = dialog.getByRole("button", { name: "Close dialog" });
  await closeButton.focus();
  await page.keyboard.press("Shift+Tab");
  await expect(dialog.getByRole("button", { name: "Create task" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(closeButton).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(openButton).toBeFocused();
  await expect(page.locator(".app-shell")).toHaveJSProperty("inert", false);
});

test("exports a complete JSON backup with the expected file name", async ({ page }, testInfo) => {
  await page.goto("/");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Export task data" }).click(),
  ]);

  expect(download.suggestedFilename()).toBe("workboard-tasks.json");
  const filePath = testInfo.outputPath("workboard-tasks.json");
  await download.saveAs(filePath);
  const exported = JSON.parse(await readFile(filePath, "utf8")) as {
    exportedAt: string;
    tasks: Task[];
  };
  expect(Number.isNaN(Date.parse(exported.exportedAt))).toBe(false);
  expect(exported.tasks).toHaveLength(6);
  expect(exported.tasks.map((task) => task.title)).toContain("Investigate webhook retry behavior");
});


test("prevents creating tasks beyond the validated storage limit", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    const createdAt = "2026-12-17T12:00:00.000Z";
    const tasks = Array.from({ length: 1_000 }, (_, index) => ({
      id: `WB-LIMIT-${String(index).padStart(4, "0")}`,
      title: `Bounded task ${index}`,
      description: "",
      project: "Platform",
      assignee: "Alex Rivera",
      status: "backlog",
      priority: "medium",
      dueDate: "",
      tags: [],
      createdAt,
    }));
    localStorage.setItem("workboard-demo-v1", JSON.stringify(tasks));
  });
  await page.reload();
  await expect(page.locator(".task-card")).toHaveCount(1_000);

  await page.getByRole("button", { name: /New task/ }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel(/Task title/).fill("Must not exceed the limit");
  await dialog.getByRole("button", { name: "Create task" }).click();

  await expect(dialog).toBeVisible();
  await expect(page.getByRole("status")).toContainText(
    "The workspace supports up to 1,000 tasks. Delete a task before creating another.",
  );
  await expect(page.locator(".task-card")).toHaveCount(1_000);

  await page.reload();
  await expect(page.locator(".task-card")).toHaveCount(1_000);
  await expect(page.getByText("Bounded task 999")).toBeVisible();
});
