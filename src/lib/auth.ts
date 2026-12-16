import crypto from "crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "mml_github_session";
export const OAUTH_STATE_COOKIE_NAME = "mml_oauth_state";

export interface GitHubSessionUser {
  login: string;
  avatar_url?: string;
  name?: string;
}

function getSecret(): string {
  return process.env.AUTH_SECRET || "local-dev-fallback-secret-change-in-prod";
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(payloadB64)
    .digest("base64url");
}

export function encodeSessionToken(user: GitHubSessionUser): string {
  const payload = JSON.stringify({
    ...user,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 hari
  });
  const payloadB64 = Buffer.from(payload, "utf8").toString("base64url");
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function decodeSessionToken(token: string): GitHubSessionUser | null {
  try {
    const [payloadB64, sig] = token.split(".");
    if (!payloadB64 || !sig) return null;

    const expectedSig = signPayload(payloadB64);
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }

    const decoded = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
    if (!decoded.exp || Date.now() > decoded.exp) {
      return null;
    }

    const allowedUser = (process.env.ALLOWED_GITHUB_USERNAME || "Cenilss").toLowerCase();
    if (!decoded.login || decoded.login.toLowerCase() !== allowedUser) {
      return null;
    }

    return {
      login: decoded.login,
      avatar_url: decoded.avatar_url,
      name: decoded.name,
    };
  } catch {
    return null;
  }
}

export function isLocalDev(): boolean {
  return process.env.NODE_ENV === "development";
}

export function getAuthenticatedUser(): {
  authorized: boolean;
  mode: "local" | "github" | "unauthenticated";
  user: GitHubSessionUser | null;
} {
  // Di localhost, otomatis diizinkan tanpa perlu login GitHub
  if (isLocalDev()) {
    return {
      authorized: true,
      mode: "local",
      user: { login: "Localhost Mode" },
    };
  }

  // Di production (Vercel), cek cookie sesi GitHub OAuth
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return { authorized: false, mode: "unauthenticated", user: null };
  }

  const user = decodeSessionToken(token);
  if (!user) {
    return { authorized: false, mode: "unauthenticated", user: null };
  }

  return { authorized: true, mode: "github", user };
}
