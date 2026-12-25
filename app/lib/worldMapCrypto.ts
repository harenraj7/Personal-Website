export type PinCategory = "lived" | "studied" | "visited" | "adventure";

export type PinPhoto = {
  id: string;
  mimeType: string;
  width?: number;
  height?: number;
  dateLabel?: string;
  caption?: string;
};

export type ExperiencePin = {
  id: string;
  title: string;
  locationLabel: string;
  lat: number;
  lng: number;
  category: PinCategory;
  dateLabel?: string;
  description: string;
  photos: PinPhoto[];
  createdAt: string;
  updatedAt: string;
};

export type WorldMapVaultPayload = {
  pins: ExperiencePin[];
};

export type KeySlotPublicParams = {
  salt: string;
  iterations: number;
};

export type EncryptedVaultFile = {
  version: 1;
  kdf: {
    algorithm: "PBKDF2-HMAC-SHA512";
    iterations: number;
    hkdf: "HKDF-SHA256";
    cipher: "AES-256-GCM";
  };
  slots: {
    viewer: {
      salt: string;
      iv: string;
      wrappedPayload: string;
      authVerifier: string;
    };
    admin: {
      salt: string;
      iv: string;
      wrappedPayload: string;
      authVerifier: string;
      writeVerifier: string;
    };
  };
  vaultData: {
    iv: string;
    ciphertext: string;
    updatedAt: string;
  };
};

export const KDF_ITERATIONS = 600_000;
const VAULT_AAD = "world-map-vault-v1";
const SLOT_VIEWER_AAD = "world-map-slot-viewer-v1";
const SLOT_ADMIN_AAD = "world-map-slot-admin-v1";

function getSubtle(): SubtleCrypto {
  if (!globalThis.crypto?.subtle) {
    throw new Error("Web Crypto API is unavailable in this environment.");
  }
  return globalThis.crypto.subtle;
}

export function bytesToBase64Url(bytes: Uint8Array): string {
  const chunks: string[] = [];
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    let part = "";
    for (let j = 0; j < slice.length; j++) {
      part += String.fromCharCode(slice[j]);
    }
    chunks.push(part);
  }
  return btoa(chunks.join(""))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

export function base64UrlToBytes(b64url: string): Uint8Array<ArrayBuffer> {
  const base64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (base64.length % 4)) % 4;
  const padded = base64 + "=".repeat(padLen);
  const binary = atob(padded);
  const out = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

function encodeText(text: string): Uint8Array<ArrayBuffer> {
  const encoded = new TextEncoder().encode(text);
  const out = new Uint8Array(new ArrayBuffer(encoded.byteLength));
  out.set(encoded);
  return out;
}

export function randomBytes(length: number): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(new ArrayBuffer(length));
  globalThis.crypto.getRandomValues(out);
  return out;
}

export async function sha256Base64Url(data: Uint8Array<ArrayBuffer>): Promise<string> {
  const digest = await getSubtle().digest("SHA-256", data);
  return bytesToBase64Url(new Uint8Array(digest));
}

/**
 * Derives two domain-separated keys from (password, salt):
 * 1. `kek` (non-extractable AES-256-GCM CryptoKey) — stays strictly in memory to unwrap DEK.
 * 2. `authToken` (base64url 256-bit token) — sent to server where only SHA-256(authToken) is stored.
 */
export async function deriveSlotKeys(
  password: string,
  saltB64: string,
  iterations: number = KDF_ITERATIONS,
): Promise<{ kek: CryptoKey; authToken: string }> {
  const subtle = getSubtle();
  const salt = base64UrlToBytes(saltB64);

  const pbkdf2Base = await subtle.importKey(
    "raw",
    encodeText(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );

  const masterBits = await subtle.deriveBits(
    {
      name: "PBKDF2",
      salt,
      iterations,
      hash: "SHA-512",
    },
    pbkdf2Base,
    256,
  );

  const hkdfBase = await subtle.importKey("raw", masterBits, "HKDF", false, [
    "deriveKey",
    "deriveBits",
  ]);

  const [kek, authBits] = await Promise.all([
    subtle.deriveKey(
      {
        name: "HKDF",
        hash: "SHA-256",
        salt,
        info: encodeText("world-map-kek-v1"),
      },
      hkdfBase,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    ),
    subtle.deriveBits(
      {
        name: "HKDF",
        hash: "SHA-256",
        salt,
        info: encodeText("world-map-auth-v1"),
      },
      hkdfBase,
      256,
    ),
  ]);

  return {
    kek,
    authToken: bytesToBase64Url(new Uint8Array(authBits)),
  };
}

export async function importDek(rawDekB64: string, extractable = false): Promise<CryptoKey> {
  return getSubtle().importKey(
    "raw",
    base64UrlToBytes(rawDekB64),
    { name: "AES-GCM", length: 256 },
    extractable,
    ["encrypt", "decrypt"],
  );
}

export async function unwrapSlotPayload<T>(
  kek: CryptoKey,
  ivB64: string,
  wrappedPayloadB64: string,
  role: "viewer" | "admin",
): Promise<T> {
  const aad = role === "admin" ? SLOT_ADMIN_AAD : SLOT_VIEWER_AAD;
  const plainBuf = await getSubtle().decrypt(
    {
      name: "AES-GCM",
      iv: base64UrlToBytes(ivB64),
      additionalData: encodeText(aad),
    },
    kek,
    base64UrlToBytes(wrappedPayloadB64),
  );
  const json = new TextDecoder().decode(plainBuf);
  return JSON.parse(json) as T;
}

export async function wrapSlotPayload(
  kek: CryptoKey,
  payload: Record<string, string>,
  role: "viewer" | "admin",
): Promise<{ iv: string; wrappedPayload: string }> {
  const iv = randomBytes(12);
  const aad = role === "admin" ? SLOT_ADMIN_AAD : SLOT_VIEWER_AAD;
  const cipherBuf = await getSubtle().encrypt(
    {
      name: "AES-GCM",
      iv,
      additionalData: encodeText(aad),
    },
    kek,
    encodeText(JSON.stringify(payload)),
  );
  return {
    iv: bytesToBase64Url(iv),
    wrappedPayload: bytesToBase64Url(new Uint8Array(cipherBuf)),
  };
}

export async function encryptVaultPayload(
  dek: CryptoKey,
  payload: WorldMapVaultPayload,
): Promise<{ iv: string; ciphertext: string; updatedAt: string }> {
  const iv = randomBytes(12);
  const cipherBuf = await getSubtle().encrypt(
    {
      name: "AES-GCM",
      iv,
      additionalData: encodeText(VAULT_AAD),
    },
    dek,
    encodeText(JSON.stringify(payload)),
  );
  return {
    iv: bytesToBase64Url(iv),
    ciphertext: bytesToBase64Url(new Uint8Array(cipherBuf)),
    updatedAt: new Date().toISOString(),
  };
}

export async function decryptVaultPayload(
  dek: CryptoKey,
  ivB64: string,
  ciphertextB64: string,
): Promise<WorldMapVaultPayload> {
  const plainBuf = await getSubtle().decrypt(
    {
      name: "AES-GCM",
      iv: base64UrlToBytes(ivB64),
      additionalData: encodeText(VAULT_AAD),
    },
    dek,
    base64UrlToBytes(ciphertextB64),
  );
  return JSON.parse(new TextDecoder().decode(plainBuf)) as WorldMapVaultPayload;
}

/**
 * Encrypts binary media bytes into `[12-byte IV][AES-256-GCM ciphertext + 16-byte tag]`
 * bound to `mediaId` via GCM Additional Authenticated Data (AAD).
 */
export async function encryptMediaBytes(
  dek: CryptoKey,
  mediaId: string,
  plainBytes: Uint8Array<ArrayBuffer>,
): Promise<Uint8Array<ArrayBuffer>> {
  const iv = randomBytes(12);
  const cipherBuf = await getSubtle().encrypt(
    {
      name: "AES-GCM",
      iv,
      additionalData: encodeText(`world-map-media:${mediaId}`),
    },
    dek,
    plainBytes,
  );
  const cipherBytes = new Uint8Array(cipherBuf);
  const combined = new Uint8Array(new ArrayBuffer(iv.byteLength + cipherBytes.byteLength));
  combined.set(iv, 0);
  combined.set(cipherBytes, iv.byteLength);
  return combined;
}

export async function decryptMediaBytes(
  dek: CryptoKey,
  mediaId: string,
  encryptedBlob: Uint8Array<ArrayBuffer>,
): Promise<Uint8Array<ArrayBuffer>> {
  if (encryptedBlob.byteLength < 29) {
    throw new Error("Encrypted media blob is truncated or corrupted.");
  }
  const iv = new Uint8Array(new ArrayBuffer(12));
  iv.set(encryptedBlob.subarray(0, 12));

  const cipherLen = encryptedBlob.byteLength - 12;
  const ciphertext = new Uint8Array(new ArrayBuffer(cipherLen));
  ciphertext.set(encryptedBlob.subarray(12));

  const plainBuf = await getSubtle().decrypt(
    {
      name: "AES-GCM",
      iv,
      additionalData: encodeText(`world-map-media:${mediaId}`),
    },
    dek,
    ciphertext,
  );
  const out = new Uint8Array(new ArrayBuffer(plainBuf.byteLength));
  out.set(new Uint8Array(plainBuf));
  return out;
}
