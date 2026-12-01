import { describe, expect, it } from "vitest";
import {
  extractMissingColumnName,
  remapTempIdsInTasks,
  stripColumnsFromRecord,
} from "@/lib/supabase-sync-helpers";

describe("supabase sync resilience helpers", () => {
  it("parses missing column names from Postgres and PostgREST error messages", () => {
    expect(
      extractMissingColumnName({
        code: "42703",
        message: "column tasks.google_drive_links does not exist",
      })
    ).toBe("google_drive_links");

    expect(
      extractMissingColumnName({
        code: "PGRST204",
        message:
          "Could not find the 'due_date' column of 'tasks' in the schema cache",
      })
    ).toBe("due_date");

    expect(
      extractMissingColumnName({
        code: "42703",
        message: 'column "is_milestone" of relation "tasks" does not exist',
      })
    ).toBe("is_milestone");

    expect(extractMissingColumnName({ message: "permission denied" })).toBeNull();
  });

  it("strips missing columns from insert/update records", () => {
    const row = {
      content: "Ship feature",
      google_drive_links: [],
      due_date: "2026-12-05",
      is_milestone: true,
    };
    const cleaned = stripColumnsFromRecord(
      row,
      new Set(["google_drive_links", "due_date", "is_milestone"])
    );
    expect(cleaned).toEqual({ content: "Ship feature" });
  });

  it("remaps both task.id and subtask.parentId from temp IDs to real UUIDs", () => {
    const tasks = [
      { id: "temp_1", content: "Parent", parentId: null },
      { id: "temp_2", content: "Child", parentId: "temp_1" },
      { id: "real-existing", content: "Other", parentId: null },
    ];
    const remapped = remapTempIdsInTasks(tasks, {
      temp_1: "uuid-parent",
      temp_2: "uuid-child",
    });
    expect(remapped).toEqual([
      { id: "uuid-parent", content: "Parent", parentId: null },
      { id: "uuid-child", content: "Child", parentId: "uuid-parent" },
      { id: "real-existing", content: "Other", parentId: null },
    ]);
  });
});
