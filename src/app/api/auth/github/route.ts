import { NextResponse } from "next/server";
import crypto from "crypto";
import { OAUTH_STATE_COOKIE_NAME } from "@/lib/auth";

export async function GET(request: Request) {
  const clientId = process.env.GITHUB_CLIENT_ID;
  if (!clientId) {
    return NextResponse.json(
      { error: "GITHUB_CLIENT_ID belum dikonfigurasi di Environment Variables." },
      { status: 500 }
    );
  }

  const { origin, searchParams } = new URL(request.url);
  const nextPath = searchParams.get("next") || "/generator";

  const state = crypto.randomBytes(24).toString("hex");
  const redirectUri = `${origin}/api/auth/callback`;

  const githubAuthUrl = new URL("https://github.com/login/oauth/authorize");
  githubAuthUrl.searchParams.set("client_id", clientId);
  githubAuthUrl.searchParams.set("redirect_uri", redirectUri);
  githubAuthUrl.searchParams.set("scope", "read:user");
  githubAuthUrl.searchParams.set("state", `${state}:${encodeURIComponent(nextPath)}`);

  const response = NextResponse.redirect(githubAuthUrl.toString());
  response.cookies.set(OAUTH_STATE_COOKIE_NAME, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  return response;
}
