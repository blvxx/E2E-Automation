import { describe, expect, it } from "vitest";
import {
  createTask,
  deleteTask,
  isValidDateOnly,
  MAX_TASKS,
  filterTasks,
  moveTask,
  moveTaskForward,
  parseTasks,
  reopenTask,
  summarizeTasks,
  updateTask,
  type Task,
  type TaskDraft,
} from "./domain";

const draft: TaskDraft = {
  title: "  Review onboarding flow  ",
  description: " Check empty, loading and error states. ",
  project: "Platform",
  assignee: "Alex Rivera",
  status: "backlog",
  priority: "high",
  dueDate: "2026-12-02",
  tags: ["UX", "frontend", "UX"],
};

const fixtures: Task[] = [
  createTask(draft, "WB-101", "2026-11-20T10:00:00.000Z"),
  createTask(
    { ...draft, title: "Investigate webhook retries", status: "in-progress", priority: "urgent", project: "Platform" },
    "WB-102",
    "2026-11-21T10:00:00.000Z",
  ),
  createTask(
    { ...draft, title: "Prepare release notes", status: "review", priority: "medium", project: "Growth" },
    "WB-103",
    "2026-11-22T10:00:00.000Z",
  ),
  createTask(
    { ...draft, title: "Publish Q4 checklist", status: "done", priority: "low", project: "Growth" },
    "WB-104",
    "2026-11-23T10:00:00.000Z",
  ),
];

describe("task domain", () => {
  it("normalises task input and removes duplicate tags", () => {
    const task = createTask(draft, "WB-200", "2026-11-23T12:00:00.000Z");
    expect(task.title).toBe("Review onboarding flow");
    expect(task.description).toBe("Check empty, loading and error states.");
    expect(task.tags).toEqual(["UX", "frontend"]);
  });

  it("rejects a blank task title", () => {
    expect(() => createTask({ ...draft, title: "  " }, "WB-201")).toThrow(
      "Task title is required.",
    );
  });

  it("updates an existing task without changing its identity", () => {
    const updated = updateTask(fixtures, "WB-101", { ...draft, title: "Updated onboarding" });
    expect(updated[0]?.title).toBe("Updated onboarding");
    expect(updated[0]?.id).toBe("WB-101");
    expect(updated[1]?.title).toBe("Investigate webhook retries");
  });

  it("normalises updated fields and tags through the same validation path", () => {
    const updated = updateTask(fixtures, "WB-101", { ...draft, title: "  Clean title  ", tags: ["UX", "UX", ""] });
    expect(updated[0]?.title).toBe("Clean title");
    expect(updated[0]?.tags).toEqual(["UX"]);
    expect(updated[0]?.createdAt).toBe(fixtures[0]?.createdAt);
  });

  it("moves a task to a selected status", () => {
    const moved = moveTask(fixtures, "WB-101", "review");
    expect(moved[0]?.status).toBe("review");
  });

  it("moves tasks forward one stage and leaves Done unchanged", () => {
    expect(moveTaskForward(fixtures, "WB-101")[0]?.status).toBe("in-progress");
    expect(moveTaskForward(fixtures, "WB-104")).toEqual(fixtures);
  });

  it("reopens a completed task into Backlog", () => {
    expect(reopenTask(fixtures, "WB-104")[3]?.status).toBe("backlog");
  });

  it("deletes only the selected task", () => {
    const remaining = deleteTask(fixtures, "WB-102");
    expect(remaining).toHaveLength(3);
    expect(remaining.some((task) => task.id === "WB-102")).toBe(false);
  });

  it("combines free-text, project and priority filters", () => {
    const found = filterTasks(fixtures, { query: "webhook", project: "Platform", priority: "urgent" });
    expect(found.map((task) => task.id)).toEqual(["WB-102"]);
  });

  it("summarises status and priority counts", () => {
    expect(summarizeTasks(fixtures)).toEqual({
      total: 4,
      active: 3,
      completed: 1,
      urgent: 1,
      inReview: 1,
    });
  });

  it("uses fallback data for malformed persisted JSON", () => {
    expect(parseTasks("{broken", fixtures)).toEqual(fixtures);
  });

  it("filters invalid records from persisted JSON", () => {
    const raw = JSON.stringify([fixtures[0], { id: "bad", title: "missing fields" }]);
    expect(parseTasks(raw, fixtures)).toEqual([fixtures[0]]);
  });
});


describe("task validation and persisted data boundaries", () => {
  it("accepts empty optional due dates and validates real calendar dates", () => {
    expect(isValidDateOnly("")).toBe(true);
    expect(isValidDateOnly("2024-02-29")).toBe(true);
    expect(isValidDateOnly("2026-02-29")).toBe(false);
    expect(isValidDateOnly("2026-13-01")).toBe(false);
    expect(isValidDateOnly("17-12-2026")).toBe(false);
  });

  it("rejects task titles longer than the UI contract", () => {
    expect(() => createTask({ ...draft, title: "x".repeat(101) }, "WB-300")).toThrow(
      "Task title must be 100 characters or fewer.",
    );
  });

  it("rejects an invalid due date and invalid status", () => {
    expect(() => createTask({ ...draft, dueDate: "2026-02-29" }, "WB-301")).toThrow(
      "Due date must be a real calendar date",
    );
    expect(() => createTask({ ...draft, status: "archived" as Task["status"] }, "WB-302")).toThrow(
      "A valid task status is required.",
    );
  });

  it("rejects more than ten unique tags and normalises repeated tags", () => {
    const normalised = createTask({ ...draft, tags: [" API ", "API", "UX"] }, "WB-303");
    expect(normalised.tags).toEqual(["API", "UX"]);
    expect(() => createTask({ ...draft, tags: Array.from({ length: 11 }, (_, i) => `tag-${i}`) }, "WB-304"))
      .toThrow("A task can have no more than 10 tags.");
  });

  it("normalises stored records and strips unexpected properties", () => {
    const stored = { ...fixtures[0], unexpected: "not retained", title: "  Stored task  " };
    const parsed = parseTasks(JSON.stringify([stored]), fixtures);
    expect(parsed).toHaveLength(1);
    expect(parsed[0]?.title).toBe("Stored task");
    expect(parsed[0]).not.toHaveProperty("unexpected");
  });

  it("drops malformed records and duplicate IDs without losing valid tasks", () => {
    const valid = fixtures[0]!;
    const duplicate = { ...fixtures[1]!, id: valid.id };
    const invalid = { ...fixtures[2]!, status: "unknown" };
    const parsed = parseTasks(JSON.stringify([valid, duplicate, invalid]), fixtures);
    expect(parsed).toHaveLength(1);
    expect(parsed[0]?.id).toBe(valid.id);
  });

  it("uses the supplied fallback when persisted data exceeds the task limit", () => {
    const oversized = JSON.stringify(Array.from({ length: MAX_TASKS + 1 }, (_, index) => ({
      ...fixtures[0],
      id: `WB-${index}`,
    })));
    expect(parseTasks(oversized, fixtures)).toBe(fixtures);
  });


  it("rejects impossible calendar dates in creation timestamps", () => {
    expect(() => createTask(draft, "WB-305", "2026-02-31T12:00:00.000Z")).toThrow(
      "A valid ISO 8601 creation timestamp is required.",
    );
    expect(() => createTask(draft, "WB-306", "2026-13-01T12:00:00.000Z")).toThrow(
      "A valid ISO 8601 creation timestamp is required.",
    );
  });

  it("rejects a stored task with an invalid creation timestamp", () => {
    const invalid = { ...fixtures[0], createdAt: "yesterday" };
    expect(parseTasks(JSON.stringify([invalid]), fixtures)).toEqual([]);
  });
});
