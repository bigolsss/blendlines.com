import { siteConfig } from "@/lib/seo";

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    approval_approved: "Approved",
    approval_changes_requested: "Requested changes",
    text_submitted: "Text submitted",
    decision_submitted: "Decision sent",
    feedback_submitted: "Feedback sent",
    payment_confirmed: "Payment confirmed",
    file_link_submitted: "File link sent",
    submitted: "Submitted",
  };
  return labels[status] || status;
}

export function isEmailNotificationConfigured(): boolean {
  return Boolean(process.env.NOTIFY_API_KEY || process.env.RESEND_API_KEY);
}

export function buildClientResponseEmail(params: {
  taskTitle: string;
  responseStatus: string;
  responseText: string;
  respondedAt: string;
}): { subject: string; html: string; text: string } {
  const statusLabel = formatStatusLabel(params.responseStatus);
  const safeTitle = escapeHtml(params.taskTitle);
  const safeStatus = escapeHtml(statusLabel);
  const safeResponse = params.responseText
    ? escapeHtml(params.responseText).replace(/\n/g, "<br />")
    : "";
  const formattedTime = new Date(params.respondedAt).toUTCString();

  const subject = `Client replied (${statusLabel}): ${params.taskTitle.slice(0, 70)}`;

  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:24px 16px;background:#faf8f5;">
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#ffffff;border:1px solid #e6e1d9;border-radius:12px;color:#1f1e1c;">
      <p style="font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#b85c2b;margin:0 0 12px;">
        BlendLines · Client Update
      </p>
      <h2 style="font-size:20px;line-height:1.3;margin:0 0 16px;">
        Client responded to: ${safeTitle}
      </h2>
      <div style="background:#f6f4f0;border:1px solid #e5e0d8;border-radius:8px;padding:16px;margin-bottom:20px;">
        <p style="margin:0 0 8px;font-size:14px;">
          <strong>Status:</strong> ${safeStatus}
        </p>
        ${
          safeResponse
            ? `<p style="margin:0;font-size:14px;line-height:1.5;"><strong>Message:</strong><br />${safeResponse}</p>`
            : ""
        }
      </div>
      <a href="${siteConfig.url}" style="display:inline-block;background:#1f1e1c;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:10px 18px;border-radius:6px;">
        Open BlendLines Board
      </a>
      <p style="margin:20px 0 0;font-size:12px;color:#78736a;">
        Responded at ${escapeHtml(formattedTime)}
      </p>
    </div>
  </body>
</html>`;

  const textLines = [
    `Client responded to: ${params.taskTitle}`,
    "",
    `Status: ${statusLabel}`,
    ...(params.responseText ? ["", "Message:", params.responseText] : []),
    "",
    `Open your board: ${siteConfig.url}`,
    "",
    `Responded at ${formattedTime}`,
  ];

  return { subject, html, text: textLines.join("\n") };
}

/**
 * Sends a transactional client-reply alert.
 * Prefers the local centralized notification-server (NOTIFY_API_KEY + NOTIFY_SERVER_URL),
 * and falls back to Resend's REST API if RESEND_API_KEY is configured directly.
 */
export async function notifyClientResponse(params: {
  ownerEmail: string;
  taskTitle: string;
  responseStatus: string;
  responseText: string;
  respondedAt: string;
}): Promise<boolean> {
  const notifyApiKey = process.env.NOTIFY_API_KEY;
  const resendApiKey = process.env.RESEND_API_KEY;
  if (!notifyApiKey && !resendApiKey) return false;

  const { subject, html, text } = buildClientResponseEmail(params);

  // 1. Centralized notification-server (127.0.0.1:3000/send)
  if (notifyApiKey) {
    const baseUrl = (
      process.env.NOTIFY_SERVER_URL || "http://127.0.0.1:3000"
    ).replace(/\/$/, "");

    try {
      const response = await fetch(`${baseUrl}/send`, {
        method: "POST",
        headers: {
          "x-api-key": notifyApiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          to: params.ownerEmail,
          subject,
          html,
          text,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => "");
        console.error(
          `notification-server /send failed (${response.status}):`,
          errorText
        );
        return false;
      }

      return true;
    } catch (err) {
      console.error("Failed to call notification-server /send:", err);
      return false;
    }
  }

  // 2. Fallback: direct Resend REST API
  const fromAddress =
    process.env.RESEND_FROM_EMAIL || "BlendLines <notifications@blendlines.com>";

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [params.ownerEmail],
        subject,
        html,
        text,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      console.error(
        `Failed to send client response email (${response.status}):`,
        errorText
      );
      return false;
    }

    return true;
  } catch (err) {
    console.error("Failed to send client response notification:", err);
    return false;
  }
}
