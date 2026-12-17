import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "mml_github_session";

export interface AuthStatus {
  authorized: boolean;
  mode: "local" | "github" | "unauthenticated";
  username: string;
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
    ) as { username?: string; exp?: number };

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