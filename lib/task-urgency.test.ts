import { describe, expect, it } from "vitest";
import {
  getTagProgressStats,
  isTaskDueSoon,
  isTaskOverdue,
  parseDueDateMs,
} from "@/lib/task-urgency";
import type { TaskCard } from "@/types/task";

const FIXED_NOW = new Date("2026-12-01T12:00:00Z");

function makeTask(overrides: Partial<TaskCard> = {}): TaskCard {
  return {
    id: "t1",
    content: "Test task",
    status_column: "tasks",
    tag: "job1",
    ...overrides,
  };
}

describe("task urgency and client progress helpers", () => {
  it("detects overdue and due-soon tasks accurately", () => {
    const overdue = makeTask({ due_date: "2026-11-30" });
    const dueToday = makeTask({ due_date: "2026-12-01" });
    const dueIn5Days = makeTask({ due_date: "2026-12-06" });
    const dueIn20Days = makeTask({ due_date: "2026-12-21" });
    const completedOverdue = makeTask({
      due_date: "2026-11-20",
      status_column: "done",
    });

    expect(parseDueDateMs("2026-12-01")).toBe(Date.UTC(2026, 11, 1));
    expect(isTaskOverdue(overdue, FIXED_NOW)).toBe(true);
    expect(isTaskOverdue(dueToday, FIXED_NOW)).toBe(false);
    expect(isTaskOverdue(completedOverdue, FIXED_NOW)).toBe(false);

    expect(isTaskDueSoon(overdue, 7, FIXED_NOW)).toBe(true);
    expect(isTaskDueSoon(dueToday, 7, FIXED_NOW)).toBe(true);
    expect(isTaskDueSoon(dueIn5Days, 7, FIXED_NOW)).toBe(true);
    expect(isTaskDueSoon(dueIn20Days, 7, FIXED_NOW)).toBe(false);
    expect(isTaskDueSoon(completedOverdue, 7, FIXED_NOW)).toBe(false);
  });

  it("computes per-tag progress stats excluding subtasks and archived cards", () => {
    const tasks: TaskCard[] = [
      makeTask({ id: "1", tag: "job1", status_column: "done" }),
      makeTask({ id: "2", tag: "job1", status_column: "doing" }),
      makeTask({ id: "3", tag: "job1", status_column: "tasks", due_date: "2026-11-28" }),
      makeTask({ id: "4", tag: "job1", status_column: "done", archived: true }),
      makeTask({ id: "5", tag: "job1", status_column: "tasks", parentId: "3" }),
      makeTask({ id: "6", tag: "personal", status_column: "done" }),
    ];

    const stats = getTagProgressStats(tasks, "job1", FIXED_NOW);
    expect(stats).toEqual({
      total: 3,
      done: 1,
      inProgress: 1,
      overdue: 1,
      percentage: 33,
    });
  });
});
