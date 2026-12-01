import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import logger from "@/lib/logger";

const RATE_LIMIT_WINDOW_MS = 60_000;
const IP_RATE_LIMIT = 10;
const USER_RATE_LIMIT = 20;
const AI_MODEL = "gemini-2.5-flash";
const AI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/" + AI_MODEL + ":generateContent";

const AI_SYSTEM_PROMPT = `You are a task breakdown assistant. Your job is to analyze the user's task and break it down into 2-4 logical, actionable subtasks.

ANALYZE THE TASK FIRST:
- What type of task is this? (coding, writing, planning, research, administrative, etc.)
- What's the end goal?
- What are the natural steps to get there?

BREAKDOWN RULES:
- Return exactly 2-4 subtasks
- Each subtask must be actionable and specific to THIS task
- Follow the logical flow: start with research/planning, move to execution, end with review
- Keep each subtask concise but meaningful (20-60 characters)
- Use strong verbs: Build, Design, Research, Test, Review, Create, Implement
- Make subtasks that build on each other
- If the task is already small, break it into 2 complementary next steps

EXAMPLES:

Task: "Build a todo app"
["Design database schema", "Create API endpoints", "Build frontend UI", "Add authentication"]

Task: "Write a blog post about productivity"
["Research key points", "Outline structure", "Write first draft", "Edit and publish"]

Task: "Fix login bug"
["Reproduce the error", "Debug root cause", "Apply fix", "Test all scenarios"]

Task: "Plan team offsite"
["Survey team preferences", "Book venue and activities", "Communicate details", "Finalize agenda"]

Task: "Learn TypeScript"
["Set up TypeScript project", "Learn basic types", "Build practice app", "Read advanced docs"]

YOUR TURN - Break down this task:
"\${TASK}"

Respond with ONLY a JSON array of strings (no markdown, no code blocks, no explanation):`;

const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
let lastCleanup = Date.now();
const CLEANUP_INTERVAL_MS = 60_000;

function cleanupOldEntries(now: number) {
  if (now - lastCleanup < CLEANUP_INTERVAL_MS) return;
  for (const [key, value] of rateLimitMap.entries()) {
    if (value.resetTime < now) {
      rateLimitMap.delete(key);
    }
  }
  lastCleanup = now;
}

function rateLimit(identifier: string, maxRequests: number): boolean {
  const now = Date.now();
  cleanupOldEntries(now);

  const current = rateLimitMap.get(identifier);
  if (!current || current.resetTime < now) {
    rateLimitMap.set(identifier, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }

  if (current.count >= maxRequests) return false;

  current.count++;
  return true;
}

function rateLimitExceededResponse(identifier: string, isIp: boolean): NextResponse {
  logger.warn(`Rate limit exceeded for ${isIp ? 'IP' : 'user'}: ${identifier}`);
  return NextResponse.json(
    { error: "Too many requests. Please try again later." },
    { status: 429 }
  );
}

function errorResponse(message: string, status: number, error?: unknown): NextResponse {
  if (error) logger.error(`${message}:`, error);
  return NextResponse.json({ error: message }, { status });
}

function parseSubtasks(rawContent: string): string[] {
  let subtasks: string[];

  const cleanContent = rawContent
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .replace(/^\s*\[|\]\s*$/g, '')
    .trim();

  try {
    subtasks = JSON.parse(`[${cleanContent}]`);
  } catch {
    const listMatch = rawContent.match(/["']([^"']+)["']/g);
    if (listMatch) {
      subtasks = listMatch.map(item => item.replace(/["']/g, ''));
    } else {
      subtasks = cleanContent.split(/,\n|,\s|\n/).map(s => s.trim()).filter(Boolean);
    }
  }

  if (!Array.isArray(subtasks) || !subtasks.every(task => typeof task === 'string')) {
    throw new Error("Response is not an array of strings");
  }

  subtasks = subtasks
    .map(task => task.replace(/^["']|["']$|^-|^•|^\d+[\.)]\s*/g, '').trim())
    .filter(task => task.length > 3 && task.length < 100);

  subtasks = subtasks.slice(0, 4);
  if (subtasks.length < 2) {
    const addenda = ["Review and refine", "Test implementation", "Document progress"];
    subtasks.push(...addenda.slice(0, 2 - subtasks.length));
  }

  return subtasks;
}

function getFallbackSubtasks(taskContent: string): string[] {
  const taskLower = taskContent.toLowerCase();

  if (taskLower.includes('build') || taskLower.includes('create') || taskLower.includes('develop')) {
    return ["Plan the approach", "Build core features", "Test and refine"];
  }
  if (taskLower.includes('fix') || taskLower.includes('debug')) {
    return ["Identify the issue", "Apply the fix", "Verify solution"];
  }
  if (taskLower.includes('write') || taskLower.includes('document')) {
    return ["Gather information", "Draft content", "Review and edit"];
  }

  return ["Plan and research", "Execute main work", "Review and finalize"];
}

export async function POST(request: Request) {
  logger.debug("POST /api/ai/breakdown-task");

  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0] : "unknown";

  if (!rateLimit(`ai-breakdown-${ip}`, IP_RATE_LIMIT)) {
    return rateLimitExceededResponse(ip, true);
  }

  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll(); },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        },
      },
    }
  );

  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return errorResponse("Authentication required", 401, authError);
  }

  if (!rateLimit(`ai-breakdown-user-${user.id}`, USER_RATE_LIMIT)) {
    return rateLimitExceededResponse(user.id, false);
  }

  const body = await request.json();
  const { taskContent } = body;

  if (!taskContent) {
    return errorResponse("Task content is required", 400);
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return errorResponse("AI service not configured", 500);
  }

  const prompt = AI_SYSTEM_PROMPT.replace("${TASK}", taskContent);

  try {
    const response = await fetch(AI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      logger.error(`Gemini API error: ${response.status}`, errorText);
      return errorResponse("Failed to connect to AI service", 500);
    }

    const data = await response.json();

    if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
      return errorResponse("Invalid response from AI service", 500);
    }

    let subtasks: string[];
    try {
      subtasks = parseSubtasks(data.candidates[0].content.parts[0].text.trim());
    } catch (parseError) {
      logger.error("Failed to parse AI response:", parseError);
      subtasks = getFallbackSubtasks(taskContent);
    }

    logger.debug("Generated subtasks:", subtasks);
    return NextResponse.json({ subtasks });

  } catch (error) {
    return errorResponse(
      "Internal server error",
      500,
      error instanceof Error ? error.message : String(error)
    );
  }
}