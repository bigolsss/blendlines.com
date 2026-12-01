import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

// Normalize tag colors from Tailwind classes and CSS variables to hex values
function normalizeTagConfig(tagConfig: Record<string, unknown>): Record<string, unknown> {
  const normalized: Record<string, unknown> = {};
  const TAILWIND_COLOR_MAP: Record<string, string> = {
    "bg-blue-400": "#60a5fa", "bg-blue-500": "#3b82f6", "bg-blue-600": "#2563eb",
    "bg-green-400": "#4ade80", "bg-green-500": "#22c55e", "bg-green-600": "#16a34a",
    "bg-purple-400": "#c084fc", "bg-purple-500": "#a855f7", "bg-purple-600": "#9333ea",
    "bg-orange-400": "#fb923c", "bg-orange-500": "#f97316", "bg-orange-600": "#ea580c",
    "bg-amber-400": "#fbbf24", "bg-amber-500": "#f59e0b", "bg-amber-600": "#d97706",
    "bg-red-400": "#f87171", "bg-red-500": "#ef4444", "bg-red-600": "#dc2626",
    "bg-pink-400": "#f472b6", "bg-pink-500": "#ec4899", "bg-pink-600": "#db2777",
    "bg-indigo-400": "#818cf8", "bg-indigo-500": "#6366f1", "bg-indigo-600": "#4f46e5",
    "bg-violet-400": "#a78bfa", "bg-violet-500": "#8b5cf6", "bg-violet-600": "#7c3aed",
    "bg-teal-400": "#2dd4bf", "bg-teal-500": "#14b8a6", "bg-teal-600": "#0d9488",
    "bg-cyan-400": "#22d3ee", "bg-cyan-500": "#06b6d4", "bg-cyan-600": "#0891b2",
    "bg-sky-400": "#38bdf8", "bg-sky-500": "#0ea5e9", "bg-sky-600": "#0284c7",
    "bg-slate-400": "#94a3b8", "bg-slate-500": "#64748b", "bg-slate-600": "#475569",
    "bg-gray-400": "#9ca3af", "bg-gray-500": "#6b7280", "bg-gray-600": "#4b5563",
    "bg-zinc-400": "#a1a1aa", "bg-zinc-500": "#71717a", "bg-zinc-600": "#52525b",
    "bg-neutral-400": "#a3a3a3", "bg-neutral-500": "#737373", "bg-neutral-600": "#525252",
    "bg-stone-400": "#a8a29e", "bg-stone-500": "#78716c", "bg-stone-600": "#57534e",
  };
  const CSS_VARIABLE_MAP: Record<string, string> = {
    "var(--chart-1)": "#8b5cf6",
    "var(--chart-2)": "#0ea5e9",
    "var(--chart-3)": "#10b981",
    "var(--chart-4)": "#f59e0b",
    "var(--chart-5)": "#64748b",
  };

  for (const [key, config] of Object.entries(tagConfig)) {
    if (typeof config === 'object' && config !== null && 'color' in config) {
      const color = (config as Record<string, unknown>).color as string;
      let normalizedColor: string;
      if (color?.startsWith('#')) {
        normalizedColor = color;
      } else {
        normalizedColor = TAILWIND_COLOR_MAP[color] || CSS_VARIABLE_MAP[color] || "#64748b";
      }
      normalized[key] = {
        ...config,
        color: normalizedColor,
        bgColor: normalizedColor,
      };
    }
  }
  return normalized;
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

// GET - Load user preferences
export async function GET() {
  try {
    const supabase = await createSupabaseClient();

    // Check if user is authenticated
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Try to get user preferences
    const { data: preferences, error } = await supabase
      .from("user_preferences")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (error && error.code !== "PGRST116") { // PGRST116 is "not found" error
      console.error("Error fetching user preferences:", error);
      return NextResponse.json(
        { error: "Failed to fetch preferences" },
        { status: 500 }
      );
    }

    const hasPreferences = !!(preferences?.tag_config || preferences?.active_filters);

    const rawTagConfig = preferences?.tag_config;
    const tagConfig = rawTagConfig ? normalizeTagConfig(rawTagConfig) : {
      personal: {
        label: "Personal",
        color: "#8b5cf6",
        textColor: "text-white",
        bgColor: "#8b5cf6",
      },
      job1: {
        label: "Job 1",
        color: "#0ea5e9",
        textColor: "text-white",
        bgColor: "#0ea5e9",
      },
      job2: {
        label: "Job 2",
        color: "#10b981",
        textColor: "text-white",
        bgColor: "#10b981",
      },
      job3: {
        label: "Job 3",
        color: "#f59e0b",
        textColor: "text-white",
        bgColor: "#f59e0b",
      },
    };

    const activeFilters = (preferences?.active_filters && preferences.active_filters.length > 0) ? preferences.active_filters : ["personal", "job1", "job2", "job3", "unassigned"];

    const branding = {
      clientPageTitle: preferences?.client_page_title || null,
      clientPageLogoUrl: preferences?.client_page_logo_url || null,
      clientPageAccentColor: preferences?.client_page_accent_color || null,
      clientPageIntro: preferences?.client_page_intro || null,
      clientPageContactUrl: preferences?.client_page_contact_url || null,
    };

    const hasPin = !!(preferences?.client_page_pin);

    return NextResponse.json({ tagConfig, activeFilters, hasPreferences, branding, hasPin });
  } catch (error) {
    console.error("Unexpected error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST - Save user preferences
export async function POST(request: Request) {
  try {
    const supabase = await createSupabaseClient();

    // Check if user is authenticated
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { tagConfig, activeFilters, branding, pin } = body;

    if (!tagConfig && !activeFilters && branding === undefined && pin === undefined) {
      return NextResponse.json(
        { error: "Missing preferences data" },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {
      user_id: user.id,
      updated_at: new Date().toISOString(),
    };

    if (tagConfig) updateData.tag_config = normalizeTagConfig(tagConfig);
    if (activeFilters && activeFilters.length > 0) updateData.active_filters = activeFilters;

    if (branding !== undefined) {
      if (typeof branding.clientPageTitle === "string")
        updateData.client_page_title = branding.clientPageTitle.slice(0, 100) || null;
      if (typeof branding.clientPageLogoUrl === "string")
        updateData.client_page_logo_url = branding.clientPageLogoUrl.slice(0, 500) || null;
      if (typeof branding.clientPageAccentColor === "string")
        updateData.client_page_accent_color = /^#[0-9a-f]{6}$/i.test(branding.clientPageAccentColor)
          ? branding.clientPageAccentColor
          : null;
      if (typeof branding.clientPageIntro === "string")
        updateData.client_page_intro = branding.clientPageIntro.slice(0, 500) || null;
      if (typeof branding.clientPageContactUrl === "string")
        updateData.client_page_contact_url = branding.clientPageContactUrl.slice(0, 500) || null;
    }

    if (pin !== undefined) {
      const sanitizedPin = typeof pin === "string" ? pin.replace(/\D/g, "").slice(0, 8) : "";
      updateData.client_page_pin = sanitizedPin ? await bcrypt.hash(sanitizedPin, 10) : null;
    }

    // Upsert user preferences
    const { data: preferences, error } = await supabase
      .from("user_preferences")
      .upsert(updateData, {
        onConflict: 'user_id'
      })
      .select()
      .single();

    if (error) {
      console.error("Error saving user preferences:", error);
      return NextResponse.json(
        { error: "Failed to save preferences" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, preferences });
  } catch (error) {
    console.error("Unexpected error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}