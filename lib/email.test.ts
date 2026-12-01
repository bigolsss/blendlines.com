import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildClientResponseEmail,
  isEmailNotificationConfigured,
  notifyClientResponse,
} from "@/lib/email";

describe("email notification client", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it("escapes HTML safely and formats status labels", () => {
    const email = buildClientResponseEmail({
      taskTitle: "Homepage <script>alert(1)</script>",
      responseStatus: "approval_approved",
      responseText: "Looks <b>great</b>!\nShip it.",
      respondedAt: "2026-12-01T10:00:00Z",
    });

    expect(email.subject).toContain("Client replied (Approved):");
    expect(email.html).not.toContain("<script>");
    expect(email.html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(email.html).toContain("Looks &lt;b&gt;great&lt;/b&gt;!<br />Ship it.");
    expect(email.text).toContain("Status: Approved");
  });

  it("sends through notification-server /send when NOTIFY_API_KEY is configured", async () => {
    process.env.NOTIFY_API_KEY = "test-notify-key";
    process.env.NOTIFY_SERVER_URL = "http://127.0.0.1:3000";
    delete process.env.RESEND_API_KEY;

    expect(isEmailNotificationConfigured()).toBe(true);

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => '{"success":true}',
    });
    vi.stubGlobal("fetch", fetchMock);

    const sent = await notifyClientResponse({
      ownerEmail: "owner@example.com",
      taskTitle: "Logo concepts",
      responseStatus: "feedback_submitted",
      responseText: "Option 2 is our favorite",
      respondedAt: "2026-12-01T10:00:00Z",
    });

    expect(sent).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://127.0.0.1:3000/send");
    expect(init.headers["x-api-key"]).toBe("test-notify-key");
    const parsedBody = JSON.parse(init.body);
    expect(parsedBody.to).toBe("owner@example.com");
    expect(parsedBody.subject).toContain("Feedback sent");
    expect(parsedBody.html).toContain("Option 2 is our favorite");
    expect(parsedBody.text).toContain("Option 2 is our favorite");
  });
});
