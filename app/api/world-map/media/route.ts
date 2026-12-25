import { NextRequest, NextResponse } from "next/server";
import {
  isValidMediaId,
  readEncryptedVault,
  saveEncryptedMedia,
  verifyAdminWriteAccess,
} from "../../../lib/worldMapServer";

export const dynamic = "force-dynamic";

const MAX_ENCRYPTED_MEDIA_BYTES = 8 * 1024 * 1024; // 8 MB

export async function POST(req: NextRequest) {
  const vault = await readEncryptedVault();
  if (!verifyAdminWriteAccess(req, vault)) {
    return NextResponse.json({ error: "Admin authorization required." }, { status: 403 });
  }

  const mediaId = req.headers.get("x-media-id") ?? "";
  if (!isValidMediaId(mediaId)) {
    return NextResponse.json({ error: "Invalid media identifier." }, { status: 400 });
  }

  const arrayBuf = await req.arrayBuffer();
  if (arrayBuf.byteLength < 29 || arrayBuf.byteLength > MAX_ENCRYPTED_MEDIA_BYTES) {
    return NextResponse.json(
      { error: "Encrypted media size is invalid or exceeds 8 MB." },
      { status: 400 },
    );
  }

  const persisted = await saveEncryptedMedia(mediaId, Buffer.from(arrayBuf));
  return NextResponse.json(
    { ok: true, id: mediaId, persisted },
    {
      status: persisted === "client-only" ? 202 : 200,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
