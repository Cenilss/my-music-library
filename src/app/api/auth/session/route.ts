import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = getAuthenticatedUser();
  return NextResponse.json(auth);
}
