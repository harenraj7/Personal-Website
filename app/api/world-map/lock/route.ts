import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME } from "../../../lib/worldMapServer";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(AUTH_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/api/world-map",
    maxAge: 0,
  });
  return res;
}
