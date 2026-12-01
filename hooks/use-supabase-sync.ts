import { createClient } from "@/lib/supabase/client";
import { TaskCard } from "@/types/task";
import logger from "@/lib/logger";
import {
  OPTIONAL_TASK_COLUMNS,
  extractMissingColumnName,
  stripColumnsFromRecord,
} from "@/lib/supabase-sync-helpers";

export interface OptimisticOperation {
  opKey?: string;
  id: string;
  type: "create" | "update" | "delete";
  payload: Partial<TaskCard> & { id?: string };
  timestamp: number;
  retryCount: number;
}

interface SyncResultItem {
  type: "create" | "update" | "delete";
  id: string;
  realId?: string;
  success: boolean;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// Session cache of optional columns not yet present on the live DB so we never
// repeatedly fail inserts/updates against an unmigrated schema.
const knownMissingTaskColumns = new Set<string>();

function buildCreatePayload(
  op: OptimisticOperation,
  currentUserId: string,
  tempIdToRealIdMap: Record<string, string>
): Record<string, unknown> {
  const rawParentId = op.payload.parentId || null;
  const resolvedParentId =
    rawParentId && rawParentId.startsWith("temp_")
      ? tempIdToRealIdMap[rawParentId] || null
      : rawParentId && UUID_RE.test(rawParentId)
        ? rawParentId
        : null;

  const payload: Record<string, unknown> = {
    user_id: currentUserId,
    content: op.payload.content || "Empty task",
    status_column: op.payload.status_column || "tasks",
    tag: op.payload.tag || null,
    parent_id: resolvedParentId,
    is_collapsed: op.payload.isCollapsed || false,
    position: op.payload.position ?? 1000,
    archived: op.payload.archived || false,
    client_visible: op.payload.client_visible || false,
    waiting_on_client: op.payload.waiting_on_client || false,
    needs_client_input: op.payload.needs_client_input || false,
    client_request_type: op.payload.client_request_type || null,
    client_request_instructions: op.payload.client_request_instructions || null,
    client_response: op.payload.client_response || null,
    client_response_status: op.payload.client_response_status || null,
    client_responded_at: op.payload.client_responded_at || null,
    client_requested_at: op.payload.client_requested_at || null,
  };

  // Only include newer optional metadata columns when actually populated and not known missing
  if (
    Array.isArray(op.payload.google_drive_links) &&
    op.payload.google_drive_links.length > 0 &&
    !knownMissingTaskColumns.has("google_drive_links")
  ) {
    payload.google_drive_links = op.payload.google_drive_links;
  }
  if (op.payload.due_date && !knownMissingTaskColumns.has("due_date")) {
    payload.due_date = op.payload.due_date;
  }
  if (op.payload.is_milestone && !knownMissingTaskColumns.has("is_milestone")) {
    payload.is_milestone = true;
  }

  return stripColumnsFromRecord(payload, knownMissingTaskColumns);
}

async function insertTaskWaveWithSchemaRetry(
  supabase: ReturnType<typeof createClient>,
  ops: OptimisticOperation[],
  currentUserId: string,
  tempIdToRealIdMap: Record<string, string>,
  results: SyncResultItem[]
): Promise<void> {
  if (ops.length === 0) return;

  for (let attempt = 0; attempt <= OPTIONAL_TASK_COLUMNS.size; attempt++) {
    const payloads = ops.map((op) =>
      buildCreatePayload(op, currentUserId, tempIdToRealIdMap)
    );

    const { data, error } = await supabase
      .from("tasks")
      .insert(payloads)
      .select();

    if (!error) {
      data?.forEach((task, index) => {
        const tempId = ops[index].id;
        tempIdToRealIdMap[tempId] = task.id;
        results.push({
          id: tempId,
          realId: task.id,
          type: "create",
          success: true,
        });
      });
      return;
    }

    const missingCol = extractMissingColumnName(error);
    if (missingCol && OPTIONAL_TASK_COLUMNS.has(missingCol)) {
      logger.warn(
        `Live tasks table missing optional column "${missingCol}"; retrying insert without it.`
      );
      knownMissingTaskColumns.add(missingCol);
      continue;
    }

    throw error;
  }
}

async function updateTaskWithSchemaRetry(
  supabase: ReturnType<typeof createClient>,
  actualId: string,
  currentUserId: string,
  initialUpdateFields: Record<string, unknown>
): Promise<void> {
  let updateFields = stripColumnsFromRecord(
    initialUpdateFields,
    knownMissingTaskColumns
  );

  for (let attempt = 0; attempt <= OPTIONAL_TASK_COLUMNS.size; attempt++) {
    if (Object.keys(updateFields).length === 0) {
      // Only unmigrated optional columns were in this update; nothing left to write
      return;
    }

    const { error } = await supabase
      .from("tasks")
      .update(updateFields)
      .eq("id", actualId)
      .eq("user_id", currentUserId)
      .select()
      .single();

    if (!error) return;

    const missingCol = extractMissingColumnName(error);
    if (missingCol && OPTIONAL_TASK_COLUMNS.has(missingCol)) {
      logger.warn(
        `Live tasks table missing optional column "${missingCol}"; retrying update without it.`
      );
      knownMissingTaskColumns.add(missingCol);
      updateFields = stripColumnsFromRecord(updateFields, knownMissingTaskColumns);
      continue;
    }

    throw error;
  }
}

export async function syncWithSupabase(
  operations: OptimisticOperation[],
  userId?: string
): Promise<{
  success: boolean;
  results?: SyncResultItem[];
  error?: string;
}> {
  try {
    logger.debug("Starting sync with operations", operations?.length || 0);

    if (!operations || operations.length === 0) {
      return { success: true, results: [] };
    }

    const supabase = createClient();
    if (!supabase) {
      throw new Error("Failed to create Supabase client");
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error("Missing Supabase configuration");
    }

    let currentUserId = userId;
    if (!currentUserId) {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error("No authenticated user found");
      currentUserId = user.id;
    }

    const results: SyncResultItem[] = [];
    const tempIdToRealIdMap: Record<string, string> = {};

    const createOps = operations.filter((op) => op.type === "create");
    const updateOps = operations.filter((op) => op.type === "update");
    const deleteOps = operations.filter((op) => op.type === "delete");

    // 1. Process creates in two waves: root/existing-parent tasks first, then subtasks referencing temp parents
    if (createOps.length > 0) {
      const validCreateOps = createOps.filter((op) => op.id.startsWith("temp_"));
      const firstWave = validCreateOps.filter(
        (op) => !op.payload.parentId || !op.payload.parentId.startsWith("temp_")
      );
      const secondWave = validCreateOps.filter(
        (op) => Boolean(op.payload.parentId && op.payload.parentId.startsWith("temp_"))
      );

      await insertTaskWaveWithSchemaRetry(
        supabase,
        firstWave,
        currentUserId,
        tempIdToRealIdMap,
        results
      );
      await insertTaskWaveWithSchemaRetry(
        supabase,
        secondWave,
        currentUserId,
        tempIdToRealIdMap,
        results
      );
    }

    // 2. Position-only updates via batch RPC (with safe individual fallback if RPC unavailable)
    const positionOnlyOps = updateOps.filter((op) => {
      const payloadKeys = Object.keys(op.payload).filter((k) => k !== "id");
      const resolvedId = tempIdToRealIdMap[op.id] || op.id;
      return (
        payloadKeys.length === 1 &&
        payloadKeys[0] === "position" &&
        UUID_RE.test(resolvedId)
      );
    });

    const fallbackPositionOps: OptimisticOperation[] = [];
    if (positionOnlyOps.length > 0) {
      const batchUpdates = positionOnlyOps.map((op) => ({
        id: tempIdToRealIdMap[op.id] || op.id,
        position: op.payload.position,
      }));
      const { error: batchError } = await supabase.rpc(
        "batch_update_task_positions",
        {
          p_user_id: currentUserId,
          p_updates: batchUpdates,
        }
      );

      if (batchError) {
        logger.warn(
          "batch_update_task_positions RPC unavailable, falling back to individual updates",
          batchError
        );
        fallbackPositionOps.push(...positionOnlyOps);
      } else {
        positionOnlyOps.forEach((op) =>
          results.push({ id: op.id, type: "update", success: true })
        );
      }
    }

    // 3. Process all remaining update operations
    const remainingUpdateOps = [
      ...updateOps.filter((op) => !positionOnlyOps.includes(op)),
      ...fallbackPositionOps,
    ];

    for (const operation of remainingUpdateOps) {
      if (!UUID_RE.test(operation.id) && !operation.id.startsWith("temp_")) {
        continue;
      }

      if (operation.id.startsWith("temp_") && !tempIdToRealIdMap[operation.id]) {
        continue;
      }

      const actualId = tempIdToRealIdMap[operation.id] || operation.id;

      const updateFields: Record<string, unknown> = {};
      if (operation.payload.content !== undefined)
        updateFields.content = operation.payload.content;
      if (operation.payload.status_column !== undefined)
        updateFields.status_column = operation.payload.status_column;
      if (operation.payload.tag !== undefined)
        updateFields.tag = operation.payload.tag;
      if ("parentId" in operation.payload) {
        const rawParent = operation.payload.parentId;
        updateFields.parent_id =
          rawParent && rawParent.startsWith("temp_")
            ? tempIdToRealIdMap[rawParent] || null
            : rawParent ?? null;
      }
      if (operation.payload.isCollapsed !== undefined)
        updateFields.is_collapsed = operation.payload.isCollapsed;
      if (operation.payload.position !== undefined)
        updateFields.position = operation.payload.position;
      if (operation.payload.archived !== undefined)
        updateFields.archived = operation.payload.archived;
      if (operation.payload.client_visible !== undefined)
        updateFields.client_visible = operation.payload.client_visible;
      if (operation.payload.waiting_on_client !== undefined)
        updateFields.waiting_on_client = operation.payload.waiting_on_client;
      if (operation.payload.needs_client_input !== undefined)
        updateFields.needs_client_input = operation.payload.needs_client_input;
      if (operation.payload.client_request_type !== undefined)
        updateFields.client_request_type =
          operation.payload.client_request_type;
      if (operation.payload.client_request_instructions !== undefined)
        updateFields.client_request_instructions =
          operation.payload.client_request_instructions;
      if (operation.payload.client_response !== undefined)
        updateFields.client_response = operation.payload.client_response;
      if (operation.payload.client_response_status !== undefined)
        updateFields.client_response_status =
          operation.payload.client_response_status;
      if (operation.payload.client_responded_at !== undefined)
        updateFields.client_responded_at =
          operation.payload.client_responded_at;
      if (operation.payload.client_requested_at !== undefined)
        updateFields.client_requested_at =
          operation.payload.client_requested_at;
      if (operation.payload.google_drive_links !== undefined)
        updateFields.google_drive_links = operation.payload.google_drive_links;
      if (operation.payload.due_date !== undefined)
        updateFields.due_date = operation.payload.due_date;
      if (operation.payload.is_milestone !== undefined)
        updateFields.is_milestone = operation.payload.is_milestone;

      await updateTaskWithSchemaRetry(
        supabase,
        actualId,
        currentUserId,
        updateFields
      );
      results.push({ id: operation.id, type: "update", success: true });
    }

    // 4. Process deletes
    for (const operation of deleteOps) {
      if (!UUID_RE.test(operation.id) && !operation.id.startsWith("temp_")) {
        continue;
      }

      if (operation.id.startsWith("temp_") && !tempIdToRealIdMap[operation.id]) {
        continue;
      }

      const actualId = tempIdToRealIdMap[operation.id] || operation.id;

      const { error: deleteError } = await supabase
        .from("tasks")
        .delete()
        .eq("id", actualId)
        .eq("user_id", currentUserId);

      if (deleteError) throw deleteError;
      results.push({ id: operation.id, type: "delete", success: true });
    }

    return { success: true, results };
  } catch (error) {
    logger.error("Sync error caught", error);

    let errorMessage = "Unknown sync error";
    if (error instanceof Error) {
      errorMessage = error.message;
    } else if (typeof error === "object" && error !== null) {
      const errorObj = error as Record<string, unknown>;
      if ("message" in errorObj && typeof errorObj.message === "string") {
        errorMessage = errorObj.message;
      } else {
        const errorStr = JSON.stringify(error);
        errorMessage = errorStr !== "{}" ? errorStr : "Empty error object";
      }
    } else if (typeof error === "string") {
      errorMessage = error;
    }

    return {
      success: false,
      error: errorMessage,
    };
  }
}

export async function loadTasksFromSupabase(
  userId: string
): Promise<{
  success: boolean;
  tasks?: TaskCard[];
  error?: string;
}> {
  try {
    logger.debug("Loading tasks from database for user", userId);

    const supabase = createClient();

    const { data: tasks, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      logger.error("Error loading tasks", error);
      throw error;
    }

    const transformedTasks: TaskCard[] = (tasks || []).map((task) => ({
      id: task.id,
      content: task.content,
      status_column: task.status_column,
      tag: task.tag,
      parentId: task.parent_id,
      isCollapsed: task.is_collapsed || false,
      position: task.position,
      archived: task.archived || false,
      client_visible: task.client_visible || false,
      waiting_on_client: task.waiting_on_client || false,
      needs_client_input: task.needs_client_input || false,
      client_request_type: task.client_request_type || null,
      client_request_instructions: task.client_request_instructions || null,
      client_response: task.client_response || null,
      client_response_status: task.client_response_status || null,
      client_responded_at: task.client_responded_at || null,
      client_requested_at: task.client_requested_at || null,
      google_drive_links: task.google_drive_links || [],
      due_date: task.due_date || null,
      is_milestone: task.is_milestone || false,
    }));

    return { success: true, tasks: transformedTasks };
  } catch (error) {
    logger.error("Load tasks error", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
