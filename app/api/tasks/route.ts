import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  OPTIONAL_TASK_COLUMNS,
  extractMissingColumnName,
  stripColumnsFromRecord,
} from "@/lib/supabase-sync-helpers";

const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

function rateLimit(identifier: string, maxRequests: number = 100, windowMs: number = 60000): boolean {
  const now = Date.now();

  for (const [key, value] of rateLimitMap.entries()) {
    if (value.resetTime < now) {
      rateLimitMap.delete(key);
    }
  }

  const current = rateLimitMap.get(identifier);
  if (!current || current.resetTime < now) {
    rateLimitMap.set(identifier, { count: 1, resetTime: now + windowMs });
    return true;
  }

  if (current.count >= maxRequests) return false;

  current.count++;
  return true;
}

async function createSupabaseClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Handle cookie setting errors
          }
        },
      },
    }
  );
}

export async function GET(request: Request) {
  try {
    const forwarded = request.headers.get("x-forwarded-for");
    const ip = forwarded ? forwarded.split(",")[0] : "unknown";

    if (!rateLimit(`tasks-${ip}`, 100, 60000)) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const supabase = await createSupabaseClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!rateLimit(`tasks-user-${user.id}`, 200, 60000)) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const { data: tasks, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("user_id", user.id)
      .order("position", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Error fetching tasks:", error);
      return NextResponse.json({ error: "Failed to fetch tasks" }, { status: 500 });
    }

    return NextResponse.json({ tasks });
  } catch (error) {
    console.error("Unexpected error in GET /api/tasks:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createSupabaseClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      content,
      status_column,
      tag,
      parent_id,
      is_collapsed,
      client_visible,
      waiting_on_client,
      needs_client_input,
      client_request_type,
      client_request_instructions,
      client_requested_at,
      google_drive_links,
      due_date,
      is_milestone,
    } = body;

    if (!content || !status_column) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const missingCols = new Set<string>();
    const baseInsert: Record<string, unknown> = {
      user_id: user.id,
      content,
      status_column,
      tag: tag || null,
      parent_id: parent_id || null,
      is_collapsed: is_collapsed || false,
      client_visible: client_visible || false,
      waiting_on_client: waiting_on_client || false,
      needs_client_input: needs_client_input || false,
      client_request_type: client_request_type || null,
      client_request_instructions: client_request_instructions || null,
      client_requested_at: client_requested_at || null,
    };
    if (Array.isArray(google_drive_links) && google_drive_links.length > 0) {
      baseInsert.google_drive_links = google_drive_links;
    }
    if (due_date) {
      baseInsert.due_date = due_date;
    }
    if (is_milestone) {
      baseInsert.is_milestone = true;
    }

    let task = null;
    let error = null;
    for (let attempt = 0; attempt <= OPTIONAL_TASK_COLUMNS.size; attempt++) {
      const result = await supabase
        .from("tasks")
        .insert(stripColumnsFromRecord(baseInsert, missingCols))
        .select()
        .single();

      task = result.data;
      error = result.error;
      if (!error) break;

      const missingCol = extractMissingColumnName(error);
      if (missingCol && OPTIONAL_TASK_COLUMNS.has(missingCol)) {
        missingCols.add(missingCol);
        continue;
      }
      break;
    }

    if (error) {
      console.error("Error creating task:", error);
      return NextResponse.json(
        { error: "Failed to create task", details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ task });
  } catch (error) {
    console.error("Unexpected error in POST /api/tasks:", error);
    return NextResponse.json(
      { error: "Internal server error", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const supabase = await createSupabaseClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ error: "Missing task ID" }, { status: 400 });
    }

    const { data: task, error } = await supabase
      .from("tasks")
      .update(updates)
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) {
      console.error("Error updating task:", error);
      return NextResponse.json(
        { error: "Failed to update task", details: error.message },
        { status: 500 }
      );
    }

    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    return NextResponse.json({ task });
  } catch (error) {
    console.error("Unexpected error in PUT /api/tasks:", error);
    return NextResponse.json(
      { error: "Internal server error", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const supabase = await createSupabaseClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { updates } = body;

    if (!updates || !Array.isArray(updates)) {
      return NextResponse.json({ error: "Missing or invalid updates array" }, { status: 400 });
    }

    const updatePromises = updates.map(
      ({ id, position }: { id: string; position: number }) =>
        supabase
          .from("tasks")
          .update({ position })
          .eq("id", id)
          .eq("user_id", user.id)
          .select()
          .single()
    );

    const results = await Promise.all(updatePromises);
    const errorResults = results.filter((result) => result.error);

    if (errorResults.length > 0) {
      console.error("Error updating task positions:", errorResults.map((r) => r.error));
      return NextResponse.json(
        { error: "Failed to update some task positions", details: errorResults.map((r) => r.error?.message).join(", ") },
        { status: 500 }
      );
    }

    return NextResponse.json({ tasks: results.map((r) => r.data) });
  } catch (error) {
    console.error("Unexpected error in PATCH /api/tasks:", error);
    return NextResponse.json(
      { error: "Internal server error", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const supabase = await createSupabaseClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing task ID" }, { status: 400 });
    }

    const { error } = await supabase
      .from("tasks")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      console.error("Error deleting task:", error);
      return NextResponse.json(
        { error: "Failed to delete task", details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Unexpected error in DELETE /api/tasks:", error);
    return NextResponse.json(
      { error: "Internal server error", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
