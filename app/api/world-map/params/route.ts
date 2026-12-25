import { NextResponse } from "next/server";
import { readEncryptedVault } from "../../../lib/worldMapServer";

export const dynamic = "force-dynamic";

export async function GET() {
  const vault = await readEncryptedVault();
  return NextResponse.json(
    {
      iterations: vault.kdf.iterations,
      viewerSalt: vault.slots.viewer.salt,
      adminSalt: vault.slots.admin.salt,
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    },
  );
}
