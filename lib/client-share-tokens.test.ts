import { describe, expect, it } from "vitest";
import {
  buildClientSharePath,
  buildClientShareUrl,
  CLIENT_SHARE_TOKEN_PATTERN,
  isValidClientShareToken,
  normalizeClientShareTag,
} from "./client-share-tokens";

describe("client share tokens", () => {
  it("accepts the 22-character token shape used by 128-bit base64url tokens", () => {
    const token = "abcdefghijklmnopqrstuv";

    expect(token).toMatch(CLIENT_SHARE_TOKEN_PATTERN);
    expect(isValidClientShareToken(token)).toBe(true);
  });

  it("builds short /c links instead of exposing user ids", () => {
    const token = "abcdefghijklmnopqrstuv";

    expect(buildClientSharePath(token)).toBe("/c/abcdefghijklmnopqrstuv");
    expect(buildClientShareUrl("https://blendlines.test", token)).toBe(
      "https://blendlines.test/c/abcdefghijklmnopqrstuv"
    );
  });

  it("normalizes safe tag keys and rejects malformed tags", () => {
    expect(normalizeClientShareTag(" Job1 ")).toBe("job1");
    expect(normalizeClientShareTag("../job1")).toBeNull();
    expect(normalizeClientShareTag("")).toBeNull();
  });
});
