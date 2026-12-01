export const OPTIONAL_TASK_COLUMNS = new Set([
  "google_drive_links",
  "due_date",
  "is_milestone",
]);

/**
 * Extracts the column name from Postgres (42703) or PostgREST (PGRST204)
 * missing-column errors so callers can strip unmigrated optional columns and retry.
 */
export function extractMissingColumnName(error: unknown): string | null {
  if (!error || typeof error !== "object") return null;
  const errObj = error as { message?: unknown; code?: unknown };
  const message = typeof errObj.message === "string" ? errObj.message : "";
  if (!message) return null;

  // PostgREST schema cache error: "Could not find the 'google_drive_links' column of 'tasks' in the schema cache"
  const pgrstMatch = /Could not find the '([a-z0-9_]+)' column/i.exec(message);
  if (pgrstMatch) return pgrstMatch[1];

  // Postgres 42703: "column tasks.google_drive_links does not exist"
  const pgDotMatch = /column\s+[a-z0-9_]+\.([a-z0-9_]+)\s+does not exist/i.exec(
    message
  );
  if (pgDotMatch) return pgDotMatch[1];

  // Postgres 42703: 'column "google_drive_links" of relation "tasks" does not exist'
  const pgQuotedMatch = /column\s+"([a-z0-9_]+)"\s+of relation/i.exec(message);
  if (pgQuotedMatch) return pgQuotedMatch[1];

  return null;
}

export function stripColumnsFromRecord<T extends Record<string, unknown>>(
  row: T,
  columnsToStrip: ReadonlySet<string>
): Record<string, unknown> {
  if (columnsToStrip.size === 0) return { ...row };
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    if (!columnsToStrip.has(key)) {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

/**
 * Rewrites temp IDs to real UUIDs on both task IDs and parentId references.
 */
export function remapTempIdsInTasks<T extends { id: string; parentId?: string | null }>(
  tasks: T[],
  tempToRealMap: Record<string, string>
): T[] {
  if (Object.keys(tempToRealMap).length === 0) return tasks;
  return tasks.map((task) => {
    const nextId = tempToRealMap[task.id] || task.id;
    const nextParentId =
      task.parentId && tempToRealMap[task.parentId]
        ? tempToRealMap[task.parentId]
        : task.parentId;
    if (nextId === task.id && nextParentId === task.parentId) {
      return task;
    }
    return {
      ...task,
      id: nextId,
      ...(nextParentId !== undefined ? { parentId: nextParentId } : {}),
    };
  });
}
