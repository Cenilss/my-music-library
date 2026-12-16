import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  encodeSessionToken,
  OAUTH_STATE_COOKIE_NAME,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const rawState = url.searchParams.get("state") || "";
  const [returnedState, encodedNext] = rawState.split(":");
  const nextPath = encodedNext ? decodeURIComponent(encodedNext) : "/generator";

  const cookieStore = cookies();
  const savedState = cookieStore.get(OAUTH_STATE_COOKIE_NAME)?.value;

  if (!code || !returnedState || !savedState || returnedState !== savedState) {
    return NextResponse.redirect(`${url.origin}/generator?auth_error=invalid_state`);
  }

  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(`${url.origin}/generator?auth_error=missing_oauth_env`);
  }

  try {
    // Tukar code menjadi access token GitHub
    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) {
      return NextResponse.redirect(`${url.origin}/generator?auth_error=token_failed`);
    }

    // Ambil profil user GitHub
    const userRes = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        Accept: "application/vnd.github+json",
      },
    });

    if (!userRes.ok) {
      return NextResponse.redirect(`${url.origin}/generator?auth_error=user_fetch_failed`);
    }

    const ghUser = await userRes.json();
    const allowedUsername = (process.env.ALLOWED_GITHUB_USERNAME || "Cenilss").toLowerCase();

    if (!ghUser.login || ghUser.login.toLowerCase() !== allowedUsername) {
      return NextResponse.redirect(
        `${url.origin}/generator?auth_error=unauthorized_user&user=${encodeURIComponent(ghUser.login || "")}`
      );
    }

    const sessionToken = encodeSessionToken({
      login: ghUser.login,
      avatar_url: ghUser.avatar_url,
      name: ghUser.name,
    });

    const response = NextResponse.redirect(`${url.origin}${nextPath}`);
    response.cookies.delete(OAUTH_STATE_COOKIE_NAME);
    response.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60, // 7 hari
    });

    return response;
  } catch {
    return NextResponse.redirect(`${url.origin}/generator?auth_error=server_error`);
  }
}
