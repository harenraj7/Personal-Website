const DB_NAME = "world-map-encrypted-cache-v2";
const VAULT_STORE = "vault";
const MEDIA_STORE = "media";

export type CachedVaultCipher = {
  iv: string;
  ciphertext: string;
  updatedAt: string;
};

function openCacheDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(VAULT_STORE)) {
        db.createObjectStore(VAULT_STORE);
      }
      if (!db.objectStoreNames.contains(MEDIA_STORE)) {
        db.createObjectStore(MEDIA_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function cacheEncryptedVaultLocal(data: CachedVaultCipher): Promise<void> {
  try {
    const db = await openCacheDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(VAULT_STORE, "readwrite");
      tx.objectStore(VAULT_STORE).put(data, "latest");
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore if private browsing disables IndexedDB
  }
}

export async function loadCachedEncryptedVaultLocal(): Promise<CachedVaultCipher | null> {
  try {
    const db = await openCacheDb();
    const res = await new Promise<CachedVaultCipher | null>((resolve, reject) => {
      const tx = db.transaction(VAULT_STORE, "readonly");
      const req = tx.objectStore(VAULT_STORE).get("latest");
      req.onsuccess = () => resolve((req.result as CachedVaultCipher | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return res;
  } catch {
    return null;
  }
}

export async function cacheEncryptedMediaLocal(
  mediaId: string,
  encryptedBytes: Uint8Array<ArrayBuffer>,
): Promise<void> {
  try {
    const db = await openCacheDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE, "readwrite");
      tx.objectStore(MEDIA_STORE).put(encryptedBytes, mediaId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}

export async function loadCachedEncryptedMediaLocal(
  mediaId: string,
): Promise<Uint8Array<ArrayBuffer> | null> {
  try {
    const db = await openCacheDb();
    const res = await new Promise<Uint8Array<ArrayBuffer> | null>((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE, "readonly");
      const req = tx.objectStore(MEDIA_STORE).get(mediaId);
      req.onsuccess = () => {
        const val = req.result as Uint8Array | ArrayBuffer | undefined;
        if (!val) {
          resolve(null);
          return;
        }
        const src = val instanceof Uint8Array ? val : new Uint8Array(val);
        const copy = new Uint8Array(new ArrayBuffer(src.byteLength));
        copy.set(src);
        resolve(copy);
      };
      req.onerror = () => reject(req.error);
    });
    db.close();
    return res;
  } catch {
    return null;
  }
}

export async function deleteCachedEncryptedMediaLocal(mediaId: string): Promise<void> {
  try {
    const db = await openCacheDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE, "readwrite");
      tx.objectStore(MEDIA_STORE).delete(mediaId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}
