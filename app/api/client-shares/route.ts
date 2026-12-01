import { randomBytes } from "crypto";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  buildClientShareUrl,
  CLIENT_SHARE_TOKEN_BYTES,
  normalizeClientShareTag,
} from "@/lib/client-share-tokens";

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
            // Server Components can call this route without a mutable cookie jar.
          }
        },
      },
    }
  );
}

function createShareToken() {
  return randomBytes(CLIENT_SHARE_TOKEN_BYTES).toString("base64url");
}

export async function POST(request: Request) {
  try {
    const supabase = await createSupabaseClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const tag = normalizeClientShareTag(body.tag);

    if (!tag) {
      return NextResponse.json({ error: "Invalid tag" }, { status: 400 });
    }

    const now = Date.now();
    const { data: existingTokens, error: existingError } = await supabase
      .from("client_share_tokens")
      .select("token, expires_at")
      .eq("user_id", user.id)
      .eq("tag", tag)
      .is("revoked_at", null)
      .order("created_at", { ascending: false });

    if (existingError) {
      console.error("Error loading client share token:", existingError);
      return NextResponse.json(
        { error: "Failed to load share link" },
        { status: 500 }
      );
    }

    const existingToken = existingTokens?.find(
      (share) => !share.expires_at || new Date(share.expires_at).getTime() > now
    );

    const token = existingToken?.token || createShareToken();

    if (!existingToken) {
      const { error: insertError } = await supabase
        .from("client_share_tokens")
        .insert({
          user_id: user.id,
          tag,
          token,
        });

      if (insertError) {
        console.error("Error creating client share token:", insertError);
        return NextResponse.json(
          { error: "Failed to create share link" },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({
      token,
      tag,
      shareUrl: buildClientShareUrl(new URL(request.url).origin, token),
    });
  } catch (error) {
    console.error("Unexpected client share creation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const supabase = await createSupabaseClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const tag = normalizeClientShareTag(body.tag);

    if (!tag) {
      return NextResponse.json({ error: "Invalid tag" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("client_share_tokens")
      .update({ revoked_at: new Date().toISOString() })
      .eq("user_id", user.id)
      .eq("tag", tag)
      .is("revoked_at", null)
      .select("id");

    if (error) {
      console.error("Error revoking client share tokens:", error);
      return NextResponse.json(
        { error: "Failed to reset share link" },
        { status: 500 }
      );
    }

    return NextResponse.json({ revoked: data?.length || 0, tag });
  } catch (error) {
    console.error("Unexpected client share revocation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
