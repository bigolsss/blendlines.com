export const CLIENT_SHARE_TOKEN_BYTES = 16;
export const CLIENT_SHARE_TOKEN_PATTERN = /^[A-Za-z0-9_-]{22,96}$/;

export function isValidClientShareToken(token: string) {
  return CLIENT_SHARE_TOKEN_PATTERN.test(token);
}

export function normalizeClientShareTag(tag: unknown) {
  if (typeof tag !== "string") return null;

  const normalized = tag.trim().toLowerCase();
  if (!normalized) return null;
  if (!/^[a-z0-9_-]{1,32}$/.test(normalized)) return null;

  return normalized;
}

export function buildClientSharePath(token: string) {
  return `/c/${encodeURIComponent(token)}`;
}

export function buildClientShareUrl(origin: string, token: string) {
  return `${origin}${buildClientSharePath(token)}`;
}
