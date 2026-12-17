export const TASK_STATUSES = ["backlog", "in-progress", "review", "done"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_PRIORITIES = ["urgent", "high", "medium", "low"] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export interface Task {
  id: string;
  title: string;
  description: string;
  project: string;
  assignee: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  tags: string[];
  createdAt: string;
}

export type TaskDraft = Omit<Task, "id" | "createdAt">;

export interface TaskFilters {
  query?: string;
  project?: string;
  priority?: TaskPriority | "all";
}

export interface TaskSummary {
  total: number;
  active: number;
  completed: number;
  urgent: number;
  inReview: number;
}

export const MAX_TASKS = 1_000;
const MAX_STORAGE_CHARACTERS = 2_000_000;
const MAX_TITLE_LENGTH = 100;
const MAX_DESCRIPTION_LENGTH = 400;
const MAX_PROJECT_LENGTH = 80;
const MAX_ASSIGNEE_LENGTH = 80;
const MAX_TAGS = 10;
const MAX_TAG_LENGTH = 32;

const validStatuses = new Set<string>(TASK_STATUSES);
const validPriorities = new Set<string>(TASK_PRIORITIES);

export function isValidDateOnly(value: string): boolean {
  if (value === "") return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function cleanText(value: unknown, label: string, maxLength: number, required = true): string {
  if (typeof value !== "string") {
    throw new Error(`${label} must be text.`);
  }

  const cleaned = value.trim();
  if (required && !cleaned) {
    throw new Error(`${label} is required.`);
  }
  if (cleaned.length > maxLength) {
    throw new Error(`${label} must be ${maxLength} characters or fewer.`);
  }
  return cleaned;
}

function isValidCreatedAt(value: string): boolean {
  return (
    /^\d{4}-\d{2}-\d{2}T/.test(value) &&
    isValidDateOnly(value.slice(0, 10)) &&
    /(?:Z|[+-]\d{2}:\d{2})$/.test(value) &&
    Number.isFinite(Date.parse(value))
  );
}

export function createTask(
  draft: TaskDraft,
  id: string,
  createdAt = new Date().toISOString(),
): Task {
  const safeId = cleanText(id, "Task id", 80);
  const title = cleanText(draft?.title, "Task title", MAX_TITLE_LENGTH);
  const description = cleanText(draft?.description, "Description", MAX_DESCRIPTION_LENGTH, false);
  const project = cleanText(draft?.project, "Project", MAX_PROJECT_LENGTH);
  const assignee = cleanText(draft?.assignee, "Assignee", MAX_ASSIGNEE_LENGTH);

  if (!validStatuses.has(draft?.status)) {
    throw new Error("A valid task status is required.");
  }
  if (!validPriorities.has(draft?.priority)) {
    throw new Error("A valid task priority is required.");
  }
  if (typeof draft?.dueDate !== "string" || !isValidDateOnly(draft.dueDate)) {
    throw new Error("Due date must be a real calendar date in YYYY-MM-DD format.");
  }
  if (!Array.isArray(draft?.tags)) {
    throw new Error("Tags must be a list of text values.");
  }

  const tags = [...new Set(
    draft.tags.map((tag) => cleanText(tag, "Tag", MAX_TAG_LENGTH, false)).filter(Boolean),
  )];
  if (tags.length > MAX_TAGS) {
    throw new Error(`A task can have no more than ${MAX_TAGS} tags.`);
  }
  if (typeof createdAt !== "string" || !isValidCreatedAt(createdAt)) {
    throw new Error("A valid ISO 8601 creation timestamp is required.");
  }

  return {
    id: safeId,
    title,
    description,
    project,
    assignee,
    status: draft.status,
    priority: draft.priority,
    dueDate: draft.dueDate,
    tags,
    createdAt,
  };
}

export function updateTask(tasks: Task[], id: string, draft: TaskDraft): Task[] {
  return tasks.map((task) =>
    task.id === id ? createTask(draft, task.id, task.createdAt) : task,
  );
}

export function moveTask(tasks: Task[], id: string, status: TaskStatus): Task[] {
  if (!validStatuses.has(status)) return tasks;
  return tasks.map((task) => (task.id === id ? { ...task, status } : task));
}

export function moveTaskForward(tasks: Task[], id: string): Task[] {
  const current = tasks.find((task) => task.id === id);
  if (!current) return tasks;
  const currentIndex = TASK_STATUSES.indexOf(current.status);
  const nextStatus = TASK_STATUSES[Math.min(currentIndex + 1, TASK_STATUSES.length - 1)] ?? current.status;
  return nextStatus === current.status ? tasks : moveTask(tasks, id, nextStatus);
}

export function reopenTask(tasks: Task[], id: string): Task[] {
  return moveTask(tasks, id, "backlog");
}

export function deleteTask(tasks: Task[], id: string): Task[] {
  return tasks.filter((task) => task.id !== id);
}

export function filterTasks(tasks: Task[], filters: TaskFilters = {}): Task[] {
  const query = filters.query?.trim().toLocaleLowerCase() ?? "";
  return tasks.filter((task) => {
    const matchesQuery =
      !query ||
      [task.title, task.description, task.project, task.assignee, ...task.tags]
        .join(" ")
        .toLocaleLowerCase()
        .includes(query);
    const matchesProject = !filters.project || filters.project === "all" || task.project === filters.project;
    const matchesPriority =
      !filters.priority || filters.priority === "all" || task.priority === filters.priority;
    return matchesQuery && matchesProject && matchesPriority;
  });
}

export function summarizeTasks(tasks: Task[]): TaskSummary {
  return {
    total: tasks.length,
    active: tasks.filter((task) => task.status !== "done").length,
    completed: tasks.filter((task) => task.status === "done").length,
    urgent: tasks.filter((task) => task.priority === "urgent" && task.status !== "done").length,
    inReview: tasks.filter((task) => task.status === "review").length,
  };
}

export function parseTasks(raw: string | null, fallback: Task[]): Task[] {
  if (!raw || raw.length > MAX_STORAGE_CHARACTERS) return fallback;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length > MAX_TASKS) return fallback;

    const tasks: Task[] = [];
    const seenIds = new Set<string>();

    for (const value of parsed) {
      if (!value || typeof value !== "object" || Array.isArray(value)) continue;
      const record = value as Record<string, unknown>;

      try {
        const task = createTask(
          {
            title: record.title as string,
            description: record.description as string,
            project: record.project as string,
            assignee: record.assignee as string,
            status: record.status as TaskStatus,
            priority: record.priority as TaskPriority,
            dueDate: record.dueDate as string,
            tags: record.tags as string[],
          },
          record.id as string,
          record.createdAt as string,
        );

        if (!seenIds.has(task.id)) {
          seenIds.add(task.id);
          tasks.push(task);
        }
      } catch {
        // Ignore invalid or incompatible records while preserving valid tasks.
      }
    }

    return tasks;
  } catch {
    return fallback;
  }
}
