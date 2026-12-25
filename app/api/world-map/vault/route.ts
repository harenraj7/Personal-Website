import { NextRequest, NextResponse } from "next/server";
import {
  readEncryptedVault,
  saveEncryptedVaultData,
  verifyAdminWriteAccess,
} from "../../../lib/worldMapServer";

export const dynamic = "force-dynamic";

const BASE64URL_REGEX = /^[A-Za-z0-9_-]+$/;

export async function PUT(req: NextRequest) {
  const vault = await readEncryptedVault();
  if (!verifyAdminWriteAccess(req, vault)) {
    return NextResponse.json({ error: "Admin authorization required." }, { status: 403 });
  }

  let body: { iv?: string; ciphertext?: string };
  try {
    body = (await req.json()) as { iv?: string; ciphertext?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const { iv, ciphertext } = body;
  if (
    !iv ||
    !ciphertext ||
    !BASE64URL_REGEX.test(iv) ||
    !BASE64URL_REGEX.test(ciphertext) ||
    Buffer.from(iv, "base64url").length !== 12 ||
    ciphertext.length > 4_000_000
  ) {
    return NextResponse.json({ error: "Malformed encrypted vault payload." }, { status: 400 });
  }

  const result = await saveEncryptedVaultData(iv, ciphertext);
  return NextResponse.json(
    {
      ok: true,
      updatedAt: result.updatedAt,
      persisted: result.persisted,
    },
    {
      status: result.persisted === "client-only" ? 202 : 200,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
