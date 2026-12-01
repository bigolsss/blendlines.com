import type { TaskCard } from "@/types/task";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function startOfUtcDay(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

export function parseDueDateMs(dueDate?: string | null): number | null {
  if (!dueDate) return null;
  const trimmed = dueDate.trim();
  if (!trimmed) return null;

  // Support YYYY-MM-DD cleanly in UTC to avoid local timezone off-by-one shifts
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (dateOnlyMatch) {
    const [, y, m, d] = dateOnlyMatch;
    return Date.UTC(Number(y), Number(m) - 1, Number(d));
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  return startOfUtcDay(parsed);
}

export function isTaskOverdue(
  task: Pick<TaskCard, "due_date" | "status_column" | "archived">,
  now: Date = new Date()
): boolean {
  if (task.status_column === "done" || task.archived) return false;
  const dueMs = parseDueDateMs(task.due_date);
  if (dueMs === null) return false;
  return dueMs < startOfUtcDay(now);
}

export function isTaskDueSoon(
  task: Pick<TaskCard, "due_date" | "status_column" | "archived">,
  windowDays: number = 7,
  now: Date = new Date()
): boolean {
  if (task.status_column === "done" || task.archived) return false;
  const dueMs = parseDueDateMs(task.due_date);
  if (dueMs === null) return false;
  const todayMs = startOfUtcDay(now);
  return dueMs <= todayMs + windowDays * MS_PER_DAY;
}

export interface TagProgressStats {
  total: number;
  done: number;
  inProgress: number;
  overdue: number;
  percentage: number;
}

export function getTagProgressStats(
  tasks: TaskCard[],
  tagKey: string | "unassigned",
  now: Date = new Date()
): TagProgressStats {
  const matching = tasks.filter((task) => {
    if (task.parentId || task.archived) return false;
    if (tagKey === "unassigned") {
      return task.tag === null || task.tag === undefined;
    }
    return task.tag === tagKey;
  });

  const total = matching.length;
  const done = matching.filter((t) => t.status_column === "done").length;
  const inProgress = matching.filter(
    (t) => t.status_column === "waiting" || t.status_column === "doing"
  ).length;
  const overdue = matching.filter((t) => isTaskOverdue(t, now)).length;
  const percentage = total > 0 ? Math.round((done / total) * 100) : 0;

  return { total, done, inProgress, overdue, percentage };
}
