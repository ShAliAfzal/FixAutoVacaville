export const CLIENT_REVIEW_COOKIE = "fav_client_review";
export const CLIENT_REVIEW_COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

export function clientReviewAccessKey() {
  return (process.env.CLIENT_REVIEW_KEY || "").trim();
}

export function keysMatch(provided: string, expected: string) {
  if (!provided || !expected || provided.length !== expected.length) return false;
  let mismatch = 0;
  for (let i = 0; i < expected.length; i += 1) {
    mismatch |= provided.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return mismatch === 0;
}

export function clientReviewCookieSecure() {
  if (process.env.AUTH_COOKIE_SECURE === "false") return false;
  if (process.env.AUTH_COOKIE_SECURE === "true") return true;
  return process.env.NODE_ENV === "production";
}

export function isClientReviewPath(pathname: string) {
  return (
    pathname === "/client-review" ||
    pathname.startsWith("/client-review/") ||
    pathname === "/api/client-review"
  );
}
