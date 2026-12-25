import { NextRequest, NextResponse } from "next/server";
import {
  AUTH_COOKIE_NAME,
  checkUnlockRateLimit,
  clearUnlockFailures,
  getClientIp,
  readEncryptedVault,
  recordUnlockFailure,
  verifyTokenConstantTime,
} from "../../../lib/worldMapServer";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rate = checkUnlockRateLimit(ip);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Too many failed unlock attempts. Please wait ${rate.retryAfterSec}s before trying again.`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rate.retryAfterSec),
          "Cache-Control": "no-store",
        },
      },
    );
  }

  let body: { viewerAuthToken?: string; adminAuthToken?: string };
  try {
    body = (await req.json()) as { viewerAuthToken?: string; adminAuthToken?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const vault = await readEncryptedVault();

  // Always check both slots in constant time without short-circuiting
  const isAdmin = verifyTokenConstantTime(body.adminAuthToken, vault.slots.admin.authVerifier);
  const isViewer = verifyTokenConstantTime(body.viewerAuthToken, vault.slots.viewer.authVerifier);

  if (!isAdmin && !isViewer) {
    recordUnlockFailure(ip);
    return NextResponse.json(
      { error: "Incorrect password. Access denied." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  clearUnlockFailures(ip);

  const role = isAdmin ? "admin" : "viewer";
  const matchedToken = isAdmin ? body.adminAuthToken! : body.viewerAuthToken!;
  const slot = isAdmin
    ? {
        salt: vault.slots.admin.salt,
        iv: vault.slots.admin.iv,
        wrappedPayload: vault.slots.admin.wrappedPayload,
      }
    : {
        salt: vault.slots.viewer.salt,
        iv: vault.slots.viewer.iv,
        wrappedPayload: vault.slots.viewer.wrappedPayload,
      };

  const res = NextResponse.json(
    {
      role,
      slot,
      vaultData: vault.vaultData,
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    },
  );

  res.cookies.set(AUTH_COOKIE_NAME, matchedToken, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/api/world-map",
    maxAge: 60 * 60 * 12,
  });

  return res;
}
