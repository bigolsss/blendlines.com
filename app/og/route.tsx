import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";

function clampText(value: string | null, fallback: string, maxLength: number) {
  const cleaned = (value ?? "").replace(/\s+/g, " ").trim();
  if (!cleaned) return fallback;
  if (cleaned.length <= maxLength) return cleaned;
  return `${cleaned.slice(0, maxLength - 1).trimEnd()}…`;
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const title = clampText(
    searchParams.get("title"),
    "Task boards without the bloat.",
    115
  );
  const eyebrow = clampText(searchParams.get("eyebrow"), "BlendLines", 36);
  const subtitle = clampText(
    searchParams.get("subtitle"),
    "Calm visual task board for freelancers and small teams — free and open source under MIT.",
    165
  );
  const meta = clampText(searchParams.get("meta"), "", 48);

  const titleSize =
    title.length <= 42 ? 62 : title.length <= 72 ? 50 : 42;

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#141311",
          backgroundImage:
            "radial-gradient(circle at 88% 12%, rgba(223, 91, 61, 0.18), transparent 45%), radial-gradient(circle at 12% 88%, rgba(124, 108, 240, 0.10), transparent 45%)",
          color: "#f5f4f0",
          fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
        }}
      >
        {/* Top Signal progress bar */}
        <div
          style={{
            display: "flex",
            width: "100%",
            height: "5px",
            backgroundColor: "rgba(255, 255, 255, 0.08)",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              backgroundImage:
                "linear-gradient(90deg, #df5b3d 0%, #ea7854 60%, rgba(223, 91, 61, 0.28) 100%)",
            }}
          />
        </div>

        {/* Main editorial content */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            justifyContent: "center",
            padding: "44px 72px 36px",
            gap: "24px",
          }}
        >
          {/* Top brand & category pills */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <div
                style={{
                  display: "flex",
                  fontSize: "28px",
                  fontWeight: 800,
                  letterSpacing: "-0.04em",
                  color: "#f5f4f0",
                }}
              >
                <span>BLEND</span>
                <span style={{ color: "#df5b3d" }}>LINES</span>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "6px 14px",
                  borderRadius: "999px",
                  border: "1px solid rgba(223, 91, 61, 0.45)",
                  backgroundColor: "rgba(223, 91, 61, 0.14)",
                  color: "#f4a18d",
                  fontSize: "14px",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                }}
              >
                {eyebrow}
              </div>
            </div>

            {meta ? (
              <div
                style={{
                  display: "flex",
                  fontSize: "16px",
                  fontWeight: 600,
                  color: "#a8a399",
                }}
              >
                {meta}
              </div>
            ) : (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "6px 14px",
                  borderRadius: "999px",
                  border: "1px solid rgba(255, 255, 255, 0.14)",
                  backgroundColor: "rgba(255, 255, 255, 0.05)",
                  fontSize: "13px",
                  fontWeight: 600,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "#d6d3cb",
                }}
              >
                <div
                  style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "999px",
                    backgroundColor: "#34c385",
                  }}
                />
                <span>Open Source · MIT</span>
              </div>
            )}
          </div>

          {/* Main title */}
          <div
            style={{
              display: "flex",
              fontSize: `${titleSize}px`,
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
              color: "#faf9f6",
              maxWidth: "1020px",
            }}
          >
            {title}
          </div>

          {/* Subtitle */}
          <div
            style={{
              display: "flex",
              fontSize: "23px",
              lineHeight: 1.45,
              color: "#a8a399",
              maxWidth: "940px",
            }}
          >
            {subtitle}
          </div>

          {/* Subtle Signal accent tags */}
          <div style={{ display: "flex", gap: "10px", marginTop: "6px" }}>
            {[
              { color: "#3898ec", label: "Visual Kanban" },
              { color: "#2db87d", label: "Client Portals" },
              { color: "#8b7cf6", label: "AI Breakdown" },
              { color: "#e39a32", label: "⌘K Search" },
            ].map((item) => (
              <div
                key={item.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "6px 12px",
                  borderRadius: "7px",
                  backgroundColor: "rgba(255, 255, 255, 0.045)",
                  border: "1px solid rgba(255, 255, 255, 0.09)",
                  fontSize: "14px",
                  fontWeight: 600,
                  color: "#dcd8ce",
                }}
              >
                <div
                  style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "999px",
                    backgroundColor: item.color,
                  }}
                />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "20px 72px 24px",
            borderTop: "1px solid rgba(255, 255, 255, 0.09)",
            fontSize: "17px",
            color: "#9f9a90",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <span style={{ fontWeight: 700, color: "#e8e5dc" }}>
              blendlines.com
            </span>
            <span style={{ color: "#5c5850" }}>·</span>
            <span>Built by Ollie Micek</span>
          </div>
          <div
            style={{
              display: "flex",
              color: "#b8b3a8",
              fontSize: "15px",
            }}
          >
            github.com/bigolsss/blendlines.com
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        "Cache-Control":
          "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
      },
    }
  );
}
