import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "mml_github_session";
export const OAUTH_STATE_COOKIE_NAME = "mml_oauth_state";

export interface AuthStatus {
  authorized: boolean;
  mode: "local" | "github" | "unauthenticated";
  username: string;
  avatar_url?: string;
  name?: string;
  user?: {
    login: string;
    avatar_url?: string;
    name?: string | null;
  } | null;
}

export interface SessionPayload {
  login?: string;
  username?: string;
  avatar_url?: string;
  name?: string | null;
  accessToken?: string;
  exp?: number;
}

export function encodeSessionToken(payload: SessionPayload): string {
  const data: SessionPayload = {
    ...payload,
    username: payload.username || payload.login,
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
      user: {
        login: "local",
        name: "Local Developer",
      },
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
      user: null,
    };
  }

  try {
    const allowedUser = (
      process.env.ALLOWED_GITHUB_USERNAME || "Cenilss"
    ).toLowerCase();
    const parsed = JSON.parse(
      Buffer.from(session, "base64url").toString("utf-8")
    ) as SessionPayload;

    const userLogin = parsed.login || parsed.username || "";

    if (
      userLogin &&
      userLogin.toLowerCase() === allowedUser &&
      (!parsed.exp || Date.now() < parsed.exp)
    ) {
      return {
        authorized: true,
        mode: "github",
        username: userLogin,
        avatar_url: parsed.avatar_url,
        name: parsed.name ?? undefined,
        user: {
          login: userLogin,
          avatar_url: parsed.avatar_url,
          name: parsed.name ?? null,
        },
      };
    }
  } catch {
    // Cookie tidak valid
  }

  return {
    authorized: false,
    mode: "unauthenticated",
    username: "",
    user: null,
  };
}

// Alias agar file yang memanggil getAuthStatus() tetap jalan normal
export function getAuthStatus(): AuthStatus {
  return getAuthenticatedUser();
}