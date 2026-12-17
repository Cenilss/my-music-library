import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "mml_github_session";
export const OAUTH_STATE_COOKIE_NAME = "mml_oauth_state";

export interface AuthStatus {
  authorized: boolean;
  mode: "local" | "github" | "unauthenticated";
  username: string;
}

export interface SessionPayload {
  username: string;
  accessToken?: string;
  exp?: number;
}

export function encodeSessionToken(payload: SessionPayload): string {
  const data: SessionPayload = {
    ...payload,
    exp: payload.exp ?? Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 hari
  };
  return Buffer.from(JSON.stringify(data), "utf-8").toString("base64url");
}

export function getAuthenticatedUser(): AuthStatus {
  // Di lokal (development), langsung buka akses tanpa perlu login
  if (process.env.NODE_ENV === "development") {
    return {
      authorized: true,
      mode: "local",
      username: "local",
    };
  }

  // Di Vercel (production), cek cookie sesi GitHub OAuth
  const cookieStore = cookies();
  const session = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!session) {
    return {
      authorized: false,
      mode: "unauthenticated",
      username: "",
    };
  }

  try {
    const allowedUser = (
      process.env.ALLOWED_GITHUB_USERNAME || "Cenilss"
    ).toLowerCase();
    const parsed = JSON.parse(
      Buffer.from(session, "base64url").toString("utf-8")
    ) as SessionPayload;

    if (
      parsed.username &&
      parsed.username.toLowerCase() === allowedUser &&
      (!parsed.exp || Date.now() < parsed.exp)
    ) {
      return {
        authorized: true,
        mode: "github",
        username: parsed.username,
      };
    }
  } catch {
    // Cookie tidak valid
  }

  return {
    authorized: false,
    mode: "unauthenticated",
    username: "",
  };
}

// Alias agar file yang memanggil getAuthStatus() tetap jalan normal
export function getAuthStatus(): AuthStatus {
  return getAuthenticatedUser();
}