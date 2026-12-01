import { describe, expect, it } from "vitest";
import {
  buildSubtaskDropUpdates,
  calculateInsertPosition,
  getRootColumnCards,
  wouldCreateCircularSubtask,
} from "./task-board";
import type { TaskCard } from "@/types/task";

const cards: TaskCard[] = [
  {
    id: "a",
    content: "A",
    status_column: "tasks",
    tag: null,
    position: 1000,
  },
  {
    id: "b",
    content: "B",
    status_column: "tasks",
    tag: null,
    position: 2000,
  },
  {
    id: "c",
    content: "C",
    status_column: "doing",
    tag: null,
    position: 1000,
  },
  {
    id: "d",
    content: "D",
    status_column: "tasks",
    tag: null,
    parentId: "a",
  },
];

describe("task board helpers", () => {
  it("calculates stable positions for beginning, middle, and end drops", () => {
    expect(calculateInsertPosition([], 0)).toBe(1000);
    expect(calculateInsertPosition([{ position: 1000 }, { position: 2000 }], 0)).toBe(500);
    expect(calculateInsertPosition([{ position: 1000 }, { position: 2000 }], 1)).toBe(1500);
    expect(calculateInsertPosition([{ position: 1000 }, { position: 2000 }], 2)).toBe(2500);
  });

  it("returns only root cards for a column in position order", () => {
    expect(getRootColumnCards(cards, "tasks").map((card) => card.id)).toEqual([
      "a",
      "b",
    ]);
  });

  it("builds subtask drop updates and moves the child into the parent column", () => {
    expect(buildSubtaskDropUpdates(cards, "c", "a")).toEqual({
      parentId: "a",
      status_column: "tasks",
    });
  });

  it("prevents self drops, drops onto subtasks, duplicate nesting, and circular nesting", () => {
    expect(buildSubtaskDropUpdates(cards, "a", "a")).toBeNull();
    expect(buildSubtaskDropUpdates(cards, "b", "d")).toBeNull();
    expect(buildSubtaskDropUpdates(cards, "d", "a")).toBeNull();
    expect(wouldCreateCircularSubtask(cards, "a", "d")).toBe(true);
  });
});
