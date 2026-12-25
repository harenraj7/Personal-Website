import { NextRequest, NextResponse } from "next/server";
import {
  deleteEncryptedMedia,
  isValidMediaId,
  readEncryptedMedia,
  readEncryptedVault,
  verifyAdminWriteAccess,
  verifyReadAccess,
} from "../../../../lib/worldMapServer";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  if (!isValidMediaId(id)) {
    return NextResponse.json({ error: "Invalid media ID." }, { status: 400 });
  }

  const vault = await readEncryptedVault();
  const role = verifyReadAccess(req, vault);
  if (!role) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const bytes = await readEncryptedMedia(id);
  if (!bytes) {
    return NextResponse.json({ error: "Media not found." }, { status: 404 });
  }

  const body = new Uint8Array(new ArrayBuffer(bytes.byteLength));
  body.set(bytes);

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "application/octet-stream",
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  if (!isValidMediaId(id)) {
    return NextResponse.json({ error: "Invalid media ID." }, { status: 400 });
  }

  const vault = await readEncryptedVault();
  if (!verifyAdminWriteAccess(req, vault)) {
    return NextResponse.json({ error: "Admin authorization required." }, { status: 403 });
  }

  await deleteEncryptedMedia(id);
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
