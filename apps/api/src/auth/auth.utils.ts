import { createHash, randomBytes } from "node:crypto";

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function createSessionToken(): { token: string; tokenHash: string } {
  const token = randomBytes(32).toString("base64url");
  return { token, tokenHash: hashSessionToken(token) };
}

export function createPasswordResetToken(): {
  token: string;
  tokenHash: string;
} {
  return createSessionToken();
}

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
