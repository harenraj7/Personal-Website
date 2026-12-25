import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import type { NextRequest } from "next/server";
import type { EncryptedVaultFile } from "./worldMapCrypto";

const VAULT_REL_DIR = path.join("data", "world-map");
const VAULT_REL_FILE = path.join(VAULT_REL_DIR, "vault.enc.json");
const VAULT_ABS_DIR = path.join(process.cwd(), VAULT_REL_DIR);
const VAULT_ABS_FILE = path.join(process.cwd(), VAULT_REL_FILE);
const MEDIA_ABS_DIR = path.join(VAULT_ABS_DIR, "media");

export const AUTH_COOKIE_NAME = "wm_vault_session";
const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidMediaId(id: string): boolean {
  return UUID_V4_REGEX.test(id);
}

// Sliding-window brute-force rate limiter per IP
type AttemptBucket = { fails: number; blockedUntil: number; lastAttempt: number };
const rateLimitMap = new Map<string, AttemptBucket>();
const MAX_FAILS = 8;
const WINDOW_MS = 5 * 60 * 1000;
const BLOCK_MS = 3 * 60 * 1000;

export function getClientIp(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "local";
}

export function checkUnlockRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry) return { allowed: true, retryAfterSec: 0 };

  if (entry.blockedUntil > now) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((entry.blockedUntil - now) / 1000),
    };
  }

  if (now - entry.lastAttempt > WINDOW_MS) {
    rateLimitMap.delete(ip);
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordUnlockFailure(ip: string): void {
  const now = Date.now();
  const prev = rateLimitMap.get(ip);
  const fails = prev && now - prev.lastAttempt <= WINDOW_MS ? prev.fails + 1 : 1;
  const blockedUntil = fails >= MAX_FAILS ? now + BLOCK_MS : 0;
  rateLimitMap.set(ip, { fails, blockedUntil, lastAttempt: now });
}

export function clearUnlockFailures(ip: string): void {
  rateLimitMap.delete(ip);
}

/**
 * Constant-time SHA-256 preimage verification against stored base64url digest.
 */
export function verifyTokenConstantTime(
  candidateB64Url: string | null | undefined,
  expectedSha256B64Url: string,
): boolean {
  const expectedBuf = Buffer.from(expectedSha256B64Url, "base64url");
  if (expectedBuf.length !== 32) return false;

  let candidateBuf: Buffer;
  try {
    if (!candidateB64Url || candidateB64Url.length > 128) {
      candidateBuf = Buffer.alloc(32, 0);
    } else {
      candidateBuf = Buffer.from(candidateB64Url, "base64url");
    }
  } catch {
    candidateBuf = Buffer.alloc(32, 0);
  }

  const validLength = candidateBuf.length === 32;
  const padded = validLength ? candidateBuf : Buffer.alloc(32, 0);
  const actualDigest = crypto.createHash("sha256").update(padded).digest();
  const hashesMatch = crypto.timingSafeEqual(actualDigest, expectedBuf);
  return validLength && hashesMatch;
}

export function extractAuthToken(req: NextRequest): string | null {
  const headerToken = req.headers.get("x-worldmap-auth");
  if (headerToken) return headerToken;
  const cookieVal = req.cookies.get(AUTH_COOKIE_NAME)?.value;
  return cookieVal ?? null;
}

export function verifyReadAccess(
  req: NextRequest,
  vault: EncryptedVaultFile,
): "admin" | "viewer" | null {
  const token = extractAuthToken(req);
  const isAdmin = verifyTokenConstantTime(token, vault.slots.admin.authVerifier);
  const isViewer = verifyTokenConstantTime(token, vault.slots.viewer.authVerifier);
  if (isAdmin) return "admin";
  if (isViewer) return "viewer";
  return null;
}

export function verifyAdminWriteAccess(
  req: NextRequest,
  vault: EncryptedVaultFile,
): boolean {
  const authToken = extractAuthToken(req);
  const writeKey = req.headers.get("x-worldmap-write-key");
  const validAuth = verifyTokenConstantTime(authToken, vault.slots.admin.authVerifier);
  const validWriteKey = verifyTokenConstantTime(writeKey, vault.slots.admin.writeVerifier);
  return validAuth && validWriteKey;
}

function isReadOnlyFsError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const code = (err as NodeJS.ErrnoException).code;
  return code === "EROFS" || code === "EACCES" || code === "EPERM";
}

async function githubPutFile(
  repoPath: string,
  contentBase64: string,
  message: string,
): Promise<boolean> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return false;
  const repo = process.env.GITHUB_REPO ?? "harenraj7/Personal-Website";
  const branch = process.env.GITHUB_BRANCH ?? "main";
  const apiUrl = `https://api.github.com/repos/${repo}/contents/${repoPath}`;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };

  let sha: string | undefined;
  const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, {
    headers,
    cache: "no-store",
  });
  if (getRes.ok) {
    const meta = (await getRes.json()) as { sha?: string };
    sha = meta.sha;
  }

  const putRes = await fetch(apiUrl, {
    method: "PUT",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      content: contentBase64,
      branch,
      ...(sha ? { sha } : {}),
    }),
  });
  return putRes.ok;
}

async function githubDeleteFile(repoPath: string, message: string): Promise<boolean> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return false;
  const repo = process.env.GITHUB_REPO ?? "harenraj7/Personal-Website";
  const branch = process.env.GITHUB_BRANCH ?? "main";
  const apiUrl = `https://api.github.com/repos/${repo}/contents/${repoPath}`;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };

  const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, {
    headers,
    cache: "no-store",
  });
  if (!getRes.ok) return false;
  const meta = (await getRes.json()) as { sha?: string };
  if (!meta.sha) return false;

  const delRes = await fetch(apiUrl, {
    method: "DELETE",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      sha: meta.sha,
      branch,
    }),
  });
  return delRes.ok;
}

export async function readEncryptedVault(): Promise<EncryptedVaultFile> {
  const raw = await fs.readFile(VAULT_ABS_FILE, "utf8");
  return JSON.parse(raw) as EncryptedVaultFile;
}

export type PersistTarget = "filesystem" | "github" | "client-only";

export async function saveEncryptedVaultData(
  iv: string,
  ciphertext: string,
): Promise<{ updatedAt: string; persisted: PersistTarget }> {
  const vault = await readEncryptedVault();
  const updatedAt = new Date().toISOString();
  const nextVault: EncryptedVaultFile = {
    ...vault,
    vaultData: {
      iv,
      ciphertext,
      updatedAt,
    },
  };
  const serialized = JSON.stringify(nextVault, null, 2) + "\n";

  try {
    await fs.mkdir(VAULT_ABS_DIR, { recursive: true });
    const tmpPath = `${VAULT_ABS_FILE}.${crypto.randomBytes(6).toString("hex")}.tmp`;
    await fs.writeFile(tmpPath, serialized, "utf8");
    await fs.rename(tmpPath, VAULT_ABS_FILE);
    return { updatedAt, persisted: "filesystem" };
  } catch (err) {
    if (isReadOnlyFsError(err)) {
      const committed = await githubPutFile(
        "data/world-map/vault.enc.json",
        Buffer.from(serialized, "utf8").toString("base64"),
        "Update encrypted world map vault",
      );
      return {
        updatedAt,
        persisted: committed ? "github" : "client-only",
      };
    }
    throw err;
  }
}

export async function readEncryptedMedia(mediaId: string): Promise<Buffer | null> {
  if (!isValidMediaId(mediaId)) return null;
  const filePath = path.join(MEDIA_ABS_DIR, `${mediaId}.enc`);
  try {
    return await fs.readFile(filePath);
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
}

export async function saveEncryptedMedia(
  mediaId: string,
  encryptedBytes: Buffer,
): Promise<PersistTarget> {
  if (!isValidMediaId(mediaId)) {
    throw new Error("Invalid media ID");
  }
  const filePath = path.join(MEDIA_ABS_DIR, `${mediaId}.enc`);
  try {
    await fs.mkdir(MEDIA_ABS_DIR, { recursive: true });
    const tmpPath = `${filePath}.${crypto.randomBytes(6).toString("hex")}.tmp`;
    await fs.writeFile(tmpPath, encryptedBytes);
    await fs.rename(tmpPath, filePath);
    return "filesystem";
  } catch (err) {
    if (isReadOnlyFsError(err)) {
      const committed = await githubPutFile(
        `data/world-map/media/${mediaId}.enc`,
        encryptedBytes.toString("base64"),
        `Add encrypted world map media ${mediaId}`,
      );
      return committed ? "github" : "client-only";
    }
    throw err;
  }
}

export async function deleteEncryptedMedia(mediaId: string): Promise<void> {
  if (!isValidMediaId(mediaId)) return;
  const filePath = path.join(MEDIA_ABS_DIR, `${mediaId}.enc`);
  try {
    await fs.unlink(filePath);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === "ENOENT") return;
    if (isReadOnlyFsError(err)) {
      await githubDeleteFile(
        `data/world-map/media/${mediaId}.enc`,
        `Remove encrypted world map media ${mediaId}`,
      );
      return;
    }
    throw err;
  }
}
