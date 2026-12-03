import { describe, it, expect } from "vitest";
import { matchingTotpStep } from "../src/lib/admin-totp";
describe("administrator TOTP", () => {
  const secret = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";
  it("matches the RFC 6238 SHA1 vector truncated to six digits", () => {
    expect(matchingTotpStep(secret, "287082", 59_000)).toBe(1);
  });
  it("rejects incorrect, malformed and short-secret codes", () => {
    expect(matchingTotpStep(secret, "000000", 59_000)).toBeNull();
    expect(matchingTotpStep(secret, "12345", 59_000)).toBeNull();
    expect(matchingTotpStep("ABC", "287082", 59_000)).toBeNull();
  });
});
