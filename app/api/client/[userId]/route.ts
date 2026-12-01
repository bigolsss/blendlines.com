import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseAdminClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { PAID_FEATURES } from "@/lib/features";
import {
  isEmailNotificationConfigured,
  notifyClientResponse,
} from "@/lib/email";
import { isValidClientShareToken } from "@/lib/client-share-tokens";

type ClientTaskRow = {
  id: string;
  content: string;
  status_column: "tasks" | "waiting" | "doing" | "done";
  tag: string | null;
  waiting_on_client?: boolean;
  needs_client_input?: boolean;
  client_request_type?: string | null;
  client_request_instructions?: string | null;
  client_response?: string | null;
  client_response_status?: string | null;
  client_responded_at?: string | null;
  client_requested_at?: string | null;
  google_drive_links?: string[] | null;
  due_date?: string | null;
  is_milestone?: boolean | null;
  updated_at: string;
};

type ClientBrandingRow = {
  user_id: string;
  tag: string | null;
  tag_label?: string | null;
  client_page_title: string | null;
  client_page_logo_url: string | null;
  client_page_accent_color: string | null;
  client_page_pin: string | null;
  client_page_intro: string | null;
  client_page_contact_url: string | null;
};

type ClientShareRow = {
  user_id: string;
  tag: string | null;
};

const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

function rateLimit(
  identifier: string,
  maxRequests: number = 100,
  windowMs: number = 60000
) {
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
            // Public route handlers may not always have a mutable cookie jar.
          }
        },
      },
    }
  );
}

function createAdminClient() {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return null;

  return createSupabaseAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}

function firstRow<T>(data: T[] | T | null) {
  return Array.isArray(data) ? data[0] || null : data;
}

function taskNeedsClientInput(task: ClientTaskRow) {
  return task.needs_client_input || task.waiting_on_client;
}

function groupClientTasks(clientTasks: ClientTaskRow[]) {
  const waitingOnClient = clientTasks.filter(taskNeedsClientInput);
  const completed = clientTasks.filter(
    (task) => task.status_column === "done" && !taskNeedsClientInput(task)
  );
  const inProgress = clientTasks.filter(
    (task) =>
      (task.status_column === "waiting" || task.status_column === "doing") &&
      !taskNeedsClientInput(task)
  );
  const nextUp = clientTasks.filter(
    (task) => task.status_column === "tasks" && !taskNeedsClientInput(task)
  );

  return {
    completed,
    inProgress,
    waitingOnClient,
    nextUp,
  };
}

function invalidTokenResponse() {
  return NextResponse.json(
    { error: "Invalid or expired client link" },
    { status: 404 }
  );
}

async function getClientShareBranding(
  supabase: Awaited<ReturnType<typeof createSupabaseClient>>,
  shareToken: string
) {
  const { data, error } = await supabase.rpc("get_client_share_branding", {
    p_token: shareToken,
  });

  if (error) throw error;

  return firstRow<ClientBrandingRow>(data as ClientBrandingRow[] | null);
}

async function resolveClientShare(
  supabase: Awaited<ReturnType<typeof createSupabaseClient>>,
  shareToken: string
) {
  const { data, error } = await supabase.rpc("resolve_client_share_token", {
    p_token: shareToken,
  });

  if (error) throw error;

  return firstRow<ClientShareRow>(data as ClientShareRow[] | null);
}

export async function GET(
  request: Request,
  context: { params: Promise<{ userId: string }> }
) {
  try {
    const forwarded = request.headers.get("x-forwarded-for");
    const ip = forwarded ? forwarded.split(",")[0] : "unknown";

    if (!rateLimit(`client-${ip}`, 100, 60000)) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const { userId: shareToken } = await context.params;
    if (!isValidClientShareToken(shareToken)) {
      return invalidTokenResponse();
    }

    const supabase = await createSupabaseClient();
    const { searchParams } = new URL(request.url);
    const pinParam = searchParams.get("pin");

    const prefs = await getClientShareBranding(supabase, shareToken);
    if (!prefs) {
      return invalidTokenResponse();
    }

    if (PAID_FEATURES.PASSWORD_PROTECTION && prefs.client_page_pin) {
      const pinValid = pinParam ? await bcrypt.compare(pinParam, prefs.client_page_pin) : false;
      if (!pinValid) {
        return NextResponse.json(
          { error: "PIN required", pinRequired: true },
          { status: 401 }
        );
      }
    }

    const { data, error } = await supabase.rpc("get_client_share_tasks", {
      p_token: shareToken,
    });

    if (error) {
      console.error("Error fetching client share tasks:", error);
      return NextResponse.json(
        { error: "Failed to fetch tasks" },
        { status: 500 }
      );
    }

    const tasks = (data || []) as ClientTaskRow[];
    const lastUpdated = tasks.length > 0 ? tasks[0].updated_at : null;
    const branding = PAID_FEATURES.CUSTOM_BRANDING
      ? {
          title: prefs.client_page_title || null,
          logoUrl: prefs.client_page_logo_url || null,
          accentColor: prefs.client_page_accent_color || null,
          intro: prefs.client_page_intro || null,
          contactUrl: prefs.client_page_contact_url || null,
        }
      : null;

    return NextResponse.json({
      tasks,
      lastUpdated,
      grouped: groupClientTasks(tasks),
      tagName: prefs.tag || "all",
      tagLabel: prefs.tag_label || null,
      branding,
    });
  } catch (error) {
    console.error("Unexpected client share GET error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ userId: string }> }
) {
  try {
    const forwarded = request.headers.get("x-forwarded-for");
    const ip = forwarded ? forwarded.split(",")[0] : "unknown";

    if (!rateLimit(`client-response-${ip}`, 20, 60000)) {
      return NextResponse.json(
        { error: "Too many submissions. Please try again later." },
        { status: 429 }
      );
    }

    const { userId: shareToken } = await context.params;
    if (!isValidClientShareToken(shareToken)) {
      return invalidTokenResponse();
    }

    const body = await request.json();
    const taskId = typeof body.taskId === "string" ? body.taskId.trim() : "";
    const responseText =
      typeof body.response === "string" ? body.response.trim() : "";
    const responseStatus =
      typeof body.responseStatus === "string"
        ? body.responseStatus.trim()
        : "submitted";
    const pin = typeof body.pin === "string" ? body.pin.trim() : "";

    if (!taskId) {
      return NextResponse.json({ error: "Missing task ID" }, { status: 400 });
    }

    if (!responseStatus) {
      return NextResponse.json(
        { error: "Missing response status" },
        { status: 400 }
      );
    }

    if (responseText.length > 5000) {
      return NextResponse.json(
        { error: "Response is too long" },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseClient();
    const prefs = await getClientShareBranding(supabase, shareToken);
    if (!prefs) {
      return invalidTokenResponse();
    }

    if (PAID_FEATURES.PASSWORD_PROTECTION && prefs.client_page_pin) {
      const pinValid = pin ? await bcrypt.compare(pin, prefs.client_page_pin) : false;
      if (!pinValid) {
        return NextResponse.json(
          { error: "PIN required", pinRequired: true },
          { status: 401 }
        );
      }
    }

    const { data, error } = await supabase.rpc(
      "submit_client_task_response_for_share",
      {
        p_token: shareToken,
        p_task_id: taskId,
        p_response_text: responseText,
        p_response_status: responseStatus,
      }
    );

    if (error) {
      console.error("Error submitting client response:", error);
      return NextResponse.json(
        { error: "Failed to submit response" },
        { status: 500 }
      );
    }

    const updatedTask = firstRow<ClientTaskRow>(data as ClientTaskRow[] | null);

    if (!updatedTask) {
      return NextResponse.json(
        { error: "Request is no longer open for responses" },
        { status: 409 }
      );
    }

    if (PAID_FEATURES.EMAIL_NOTIFICATIONS || isEmailNotificationConfigured()) {
      try {
        const share = await resolveClientShare(supabase, shareToken);
        const adminClient = createAdminClient();

        if (share && adminClient) {
          const { data: ownerData } =
            await adminClient.auth.admin.getUserById(share.user_id);
          const { data: taskData } = await adminClient
            .from("tasks")
            .select("content")
            .eq("id", taskId)
            .eq("user_id", share.user_id)
            .maybeSingle();

          if (ownerData?.user?.email) {
            await notifyClientResponse({
              ownerEmail: ownerData.user.email,
              taskTitle: taskData?.content || "a task",
              responseStatus,
              responseText,
              respondedAt:
                updatedTask.client_responded_at || new Date().toISOString(),
            });
          }
        }
      } catch (emailErr) {
        console.error("Non-fatal: failed to send notification email:", emailErr);
      }
    }

    return NextResponse.json({ task: updatedTask });
  } catch (error) {
    console.error("Unexpected client response error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
