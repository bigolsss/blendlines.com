import { describe, expect, it } from "vitest";
import {
  buildOpenClientRequestUpdates,
  buildReopenedClientRequestUpdates,
  buildResolvedClientRequestUpdates,
  getClientRequestState,
} from "./client-requests";

describe("client request state", () => {
  it("classifies waiting, responded, resolved, and empty states", () => {
    expect(getClientRequestState({})).toBe("none");
    expect(getClientRequestState({ needs_client_input: true })).toBe("waiting");
    expect(
      getClientRequestState({
        needs_client_input: true,
        client_responded_at: "2026-05-06T10:00:00.000Z",
      })
    ).toBe("responded");
    expect(
      getClientRequestState({
        needs_client_input: false,
        client_responded_at: "2026-05-06T10:00:00.000Z",
      })
    ).toBe("cleared");
  });

  it("opens requests with visibility, default type, and timestamp metadata", () => {
    expect(
      buildOpenClientRequestUpdates({}, "2026-05-06T10:00:00.000Z")
    ).toMatchObject({
      needs_client_input: true,
      waiting_on_client: true,
      client_visible: true,
      client_request_type: "general_feedback",
      client_requested_at: "2026-05-06T10:00:00.000Z",
    });
  });

  it("resolves and reopens request transitions without losing the request type", () => {
    expect(buildResolvedClientRequestUpdates()).toEqual({
      needs_client_input: false,
      waiting_on_client: false,
    });

    expect(
      buildReopenedClientRequestUpdates(
        { client_request_type: "approval" },
        "2026-05-06T10:05:00.000Z"
      )
    ).toMatchObject({
      client_request_type: "approval",
      client_response: null,
      client_response_status: null,
      client_responded_at: null,
      client_requested_at: "2026-05-06T10:05:00.000Z",
    });
  });
});
