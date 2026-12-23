import { describe, expect, it } from "vitest";
import { isClientReviewPath, keysMatch } from "@/lib/clientReviewAccess";

describe("client review access", () => {
  it("accepts only the matching private key", () => {
    expect(keysMatch("abc123", "abc123")).toBe(true);
    expect(keysMatch("abc123", "abc124")).toBe(false);
    expect(keysMatch("short", "longer-key")).toBe(false);
    expect(keysMatch("", "abc123")).toBe(false);
  });

  it("covers the review page and its save API", () => {
    expect(isClientReviewPath("/client-review")).toBe(true);
    expect(isClientReviewPath("/api/client-review")).toBe(true);
    expect(isClientReviewPath("/services")).toBe(false);
  });
});
