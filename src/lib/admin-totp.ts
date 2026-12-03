import { createHmac, timingSafeEqual } from "node:crypto";

// RFC 6238: six digits, HMAC-SHA1, 30-second steps.
function decodeBase32(value: string): Buffer | null {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const input = value.toUpperCase().replace(/=+$/, "");
  if (!/^[A-Z2-7]+$/.test(input)) return null;
  let bits = 0, buffer = 0;
  const bytes: number[] = [];
  for (const ch of input) {
    buffer = (buffer << 5) | alphabet.indexOf(ch);
    bits += 5;
    if (bits >= 8) { bits -= 8; bytes.push((buffer >>> bits) & 255); }
  }
  return bytes.length >= 20 ? Buffer.from(bytes) : null;
}

export function matchingTotpStep(secret: string, code: string, now = Date.now()): number | null {
  const key = decodeBase32(secret);
  if (!key || !/^\d{6}$/.test(code)) return null;
  const step = Math.floor(now / 30_000);
  for (const candidate of [step, step - 1, step + 1]) {
    if (candidate < 0) continue;
    const counter = Buffer.alloc(8);
    counter.writeBigUInt64BE(BigInt(candidate));
    const digest = createHmac("sha1", key).update(counter).digest();
    const offset = digest[digest.length - 1] & 15;
    const expected = String((digest.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, "0");
    if (timingSafeEqual(Buffer.from(code), Buffer.from(expected))) return candidate;
  }
  return null;
}

export function adminTotpSecret(email: string): string | null {
  try {
    const secrets: unknown = JSON.parse(process.env.ADMIN_TOTP_SECRETS ?? "{}");
    if (!secrets || typeof secrets !== "object" || !Object.hasOwn(secrets, email)) return null;
    const secret = (secrets as Record<string, unknown>)[email];
    return typeof secret === "string" ? secret : null;
  } catch { return null; }
}
