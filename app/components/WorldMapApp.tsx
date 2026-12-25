"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  AttributionControl,
  Map as MapLibreMap,
  Marker,
  NavigationControl,
  Popup,
  setWorkerUrl,
  type MapMouseEvent,
  type StyleSpecification,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  decryptMediaBytes,
  decryptVaultPayload,
  deriveSlotKeys,
  encryptMediaBytes,
  encryptVaultPayload,
  importDek,
  unwrapSlotPayload,
  type ExperiencePin,
  type PinPhoto,
} from "../lib/worldMapCrypto";
import {
  cacheEncryptedMediaLocal,
  cacheEncryptedVaultLocal,
  deleteCachedEncryptedMediaLocal,
  loadCachedEncryptedMediaLocal,
  loadCachedEncryptedVaultLocal,
} from "../lib/worldMapLocalCache";

/**
 * Natural satellite 3D globe style with country/state names and borders visible across zoom levels.
 */
const GLOBE_MAP_STYLE: StyleSpecification = {
  version: 8,
  projection: { type: "globe" },
  sources: {
    satellite: {
      type: "raster",
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      maxzoom: 18,
      attribution: "Imagery © Esri",
    },
    places: {
      type: "raster",
      tiles: [
        "https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      maxzoom: 18,
    },
  },
  layers: [
    {
      id: "globe-ocean-bg",
      type: "background",
      paint: {
        "background-color": "#1a3330",
      },
    },
    {
      id: "satellite-layer",
      type: "raster",
      source: "satellite",
      minzoom: 0,
      maxzoom: 22,
    },
    {
      id: "places-labels-layer",
      type: "raster",
      source: "places",
      minzoom: 0,
      maxzoom: 22,
      paint: {
        "raster-opacity": [
          "interpolate",
          ["linear"],
          ["zoom"],
          1.5,
          0.62,
          5,
          0.76,
          9,
          0.88,
        ],
      },
    },
  ],
};

function createRedPinSvg(selected: boolean, isDraft = false): string {
  const width = selected ? 31 : 26;
  const height = selected ? 40 : 34;
  const fill = isDraft ? "#b63224" : "#cc3324";
  const stroke = selected ? "#26211b" : "#6e1b13";
  const strokeWidth = selected ? "2" : "1.5";
  return `
    <svg width="${width}" height="${height}" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg" style="display:block;filter:drop-shadow(0 3px 5px rgba(38,33,27,0.42));transition:transform 150ms ease;">
      <path d="M14 1.5C7.1 1.5 1.5 7.1 1.5 14C1.5 22.9 12.2 33.1 13.3 34.1C13.7 34.5 14.3 34.5 14.7 34.1C15.8 33.1 26.5 22.9 26.5 14C26.5 7.1 20.9 1.5 14 1.5Z" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"/>
      <circle cx="14" cy="13.5" r="4.4" fill="#faf6ee"/>
    </svg>
  `;
}

type SessionState = {
  role: "viewer" | "admin";
  dek: CryptoKey;
  authToken: string;
  writeKey?: string;
};

type DraftPhoto = {
  tempId: string;
  existingPhoto?: PinPhoto;
  plainBytes?: Uint8Array<ArrayBuffer>;
  previewUrl: string;
  mimeType: string;
  width?: number;
  height?: number;
  dateLabel: string;
  caption: string;
};

function formatCoords(lat: number, lng: number): string {
  const ns = lat >= 0 ? "N" : "S";
  const ew = lng >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(4)}° ${ns}, ${Math.abs(lng).toFixed(4)}° ${ew}`;
}

const MONTH_INDEX: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
  spring: 3,
  summer: 6,
  autumn: 9,
  fall: 9,
  winter: 11,
  early: 1,
  mid: 5,
  late: 10,
};

function parseSingleDatePart(
  part: string,
  fallbackYear?: number,
  fallbackMonth?: number,
): number | null {
  const s = part.trim().toLowerCase();
  if (!s) return null;

  if (/\b(present|current|now|today|ongoing)\b/.test(s)) {
    return Date.now();
  }

  // 1. ISO numeric: YYYY-MM-DD or YYYY/MM/DD or YYYY-MM
  const isoMatch = s.match(/^(\d{4})[-/.](\d{1,2})(?:[-/.](\d{1,2}))?$/);
  if (isoMatch) {
    const y = Number(isoMatch[1]);
    const m = Number(isoMatch[2]);
    const d = isoMatch[3] ? Number(isoMatch[3]) : 1;
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return Date.UTC(y, m - 1, d);
    }
  }

  // 2. Day-first numeric (DD/MM/YYYY, DD-MM-YYYY, DD.MM.YYYY, or 2-digit year)
  const dmyMatch = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/);
  if (dmyMatch) {
    let d = Number(dmyMatch[1]);
    let m = Number(dmyMatch[2]);
    let y = Number(dmyMatch[3]);
    if (y < 100) y += 2000;
    // Swap if someone entered US MM/DD/YYYY where second number > 12
    if (m > 12 && d <= 12) {
      const tmp = d;
      d = m;
      m = tmp;
    }
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return Date.UTC(y, m - 1, d);
    }
  }

  // 3. Extract named month/season, 4-digit year, and day of month
  const words = s.replace(/[,]/g, " ").split(/\s+/);
  let month: number | undefined;
  for (const w of words) {
    if (w in MONTH_INDEX) {
      month = MONTH_INDEX[w];
      break;
    }
  }

  const yearMatch = s.match(/\b(19\d{2}|20\d{2})\b/);
  const year = yearMatch ? Number(yearMatch[1]) : fallbackYear;

  const withoutYear = yearMatch ? s.replace(yearMatch[0], " ") : s;
  const dayMatch = withoutYear.match(/\b([12]\d|3[01]|0?[1-9])(?:st|nd|rd|th)?\b/);
  const day = dayMatch ? Number(dayMatch[1]) : 1;

  const resolvedMonth = month ?? fallbackMonth;

  if (year !== undefined) {
    return Date.UTC(year, resolvedMonth ?? 0, resolvedMonth !== undefined ? day : 1);
  }

  const parsed = Date.parse(part);
  return Number.isFinite(parsed) ? parsed : null;
}

function extractMonthAndYearHint(text: string): { year?: number; month?: number } {
  const lower = text.toLowerCase();
  const yearMatch = lower.match(/\b(19\d{2}|20\d{2})\b/);
  let month: number | undefined;
  for (const w of lower.replace(/[,]/g, " ").split(/\s+/)) {
    if (w in MONTH_INDEX) {
      month = MONTH_INDEX[w];
      break;
    }
  }
  return {
    year: yearMatch ? Number(yearMatch[1]) : undefined,
    month,
  };
}

function parsePhotoDateTimestamp(dateLabel?: string): number {
  if (!dateLabel || !dateLabel.trim()) return -Infinity;
  const raw = dateLabel.trim();

  // Check exact single numeric date first so hyphens in YYYY-MM-DD / DD-MM-YYYY aren't split as ranges
  if (
    /^\d{4}[-/.]\d{1,2}(?:[-/.]\d{1,2})?$/.test(raw) ||
    /^\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}$/.test(raw)
  ) {
    return parseSingleDatePart(raw) ?? -Infinity;
  }

  // Year range shorthand like "2025-26" or "2024–2026"
  const yearRangeMatch = raw.match(/^\s*(19\d{2}|20\d{2})\s*(?:–|—|-|\bto\b)\s*(\d{2,4})\s*$/i);
  if (yearRangeMatch) {
    let endYear = Number(yearRangeMatch[2]);
    if (endYear < 100) {
      const century = Math.floor(Number(yearRangeMatch[1]) / 100) * 100;
      endYear += century;
    }
    return Date.UTC(endYear, 11, 31);
  }

  // Split date ranges (e.g., "Aug – Dec 2026", "14 - 21 Jul 2025", "Jul 14 - 21, 2025", "May 2025 to Aug 2025")
  const rangeParts = raw.split(/\s*(?:–|—|\bto\b)\s*|\s+-\s+|(?<=\d)-(?=\d|\s*[A-Za-z])|(?<=[A-Za-z])-(?=[A-Za-z])/i);
  if (rangeParts.length >= 2) {
    const startPart = rangeParts[0];
    const endPart = rangeParts[rangeParts.length - 1];
    const startHints = extractMonthAndYearHint(startPart);
    const endHints = extractMonthAndYearHint(endPart);

    const endTs = parseSingleDatePart(
      endPart,
      endHints.year ?? startHints.year,
      endHints.month ?? startHints.month,
    );
    if (endTs !== null) return endTs;
  }

  return parseSingleDatePart(raw) ?? -Infinity;
}

function sortPhotosLatestFirst(photos: PinPhoto[]): PinPhoto[] {
  return photos
    .map((photo, index) => ({
      photo,
      index,
      ts: parsePhotoDateTimestamp(photo.dateLabel),
    }))
    .sort((a, b) => {
      if (b.ts !== a.ts) return b.ts - a.ts;
      return a.index - b.index;
    })
    .map((item) => item.photo);
}

function normalizePinsLatestPhotosFirst(pinsList: ExperiencePin[]): ExperiencePin[] {
  return pinsList.map((pin) => ({
    ...pin,
    photos: sortPhotosLatestFirst(pin.photos ?? []),
  }));
}

function parseCoordPair(latRaw: string, lngRaw: string): { lat: number; lng: number } | null {
  const latTrimmed = latRaw.trim();
  const lngTrimmed = lngRaw.trim();
  if (!latTrimmed || !lngTrimmed) return null;
  const lat = Number(latTrimmed);
  const lng = Number(lngTrimmed);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -85 || lat > 85 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

async function compressImageFile(file: File): Promise<{
  bytes: Uint8Array<ArrayBuffer>;
  mimeType: string;
  width: number;
  height: number;
}> {
  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not decode selected image."));
      el.src = bitmapUrl;
    });

    const maxDim = 1600;
    let width = img.naturalWidth || 1200;
    let height = img.naturalHeight || 900;
    if (width > maxDim || height > maxDim) {
      const ratio = Math.min(maxDim / width, maxDim / height);
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable");
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Image compression failed"))),
        "image/jpeg",
        0.86,
      );
    });

    const arrBuf = await blob.arrayBuffer();
    const bytes = new Uint8Array(new ArrayBuffer(arrBuf.byteLength));
    bytes.set(new Uint8Array(arrBuf));
    return { bytes, mimeType: "image/jpeg", width, height };
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

export default function WorldMapApp() {
  // Password & Session State
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [session, setSession] = useState<SessionState | null>(null);
  const [pins, setPins] = useState<ExperiencePin[]>([]);

  // Decrypted photo blob URLs
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});
  const photoUrlsRef = useRef<Record<string, string>>({});
  const inFlightMediaRef = useRef<Set<string>>(new Set());

  // Globe, Markers & Above-Pin Popup State
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const draftMarkerRef = useRef<Marker | null>(null);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [popupPhotoIdx, setPopupPhotoIdx] = useState(0);
  const [popupContainerEl, setPopupContainerEl] = useState<HTMLDivElement | null>(null);

  // Fullscreen Lightbox State
  const [lightbox, setLightbox] = useState<{
    photos: PinPhoto[];
    index: number;
    pinTitle: string;
  } | null>(null);

  // Admin All-Entries Filter Page State
  const [adminView, setAdminView] = useState<"globe" | "entries">("globe");
  const [entrySearch, setEntrySearch] = useState("");
  const [entryYearFilter, setEntryYearFilter] = useState<string>("ALL");
  const [entryMediaFilter, setEntryMediaFilter] = useState<
    "all" | "with-photos" | "text-only"
  >("all");
  const [entrySort, setEntrySort] = useState<
    "newest" | "oldest" | "most-photos" | "north-south" | "west-east"
  >("newest");

  // Admin Entry State: (1) Latitude & Longitude, (2) Entry (Text + Date-Tagged Photos)
  const [editorOpen, setEditorOpen] = useState(false);
  const editorOpenRef = useRef(false);
  const [editingPinId, setEditingPinId] = useState<string | null>(null);
  const [formLatStr, setFormLatStr] = useState<string>("");
  const [formLngStr, setFormLngStr] = useState<string>("");
  const [formEntryText, setFormEntryText] = useState<string>("");
  const [draftPhotos, setDraftPhotos] = useState<DraftPhoto[]>([]);
  const [removedMediaIds, setRemovedMediaIds] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  useEffect(() => {
    editorOpenRef.current = editorOpen;
  }, [editorOpen]);

  useEffect(() => {
    photoUrlsRef.current = photoUrls;
  }, [photoUrls]);

  const revokeAllDecryptedUrls = useCallback(() => {
    for (const url of Object.values(photoUrlsRef.current)) {
      URL.revokeObjectURL(url);
    }
    photoUrlsRef.current = {};
    inFlightMediaRef.current.clear();
    setPhotoUrls({});
  }, []);

  useEffect(() => {
    return () => {
      revokeAllDecryptedUrls();
    };
  }, [revokeAllDecryptedUrls]);

  const ensurePhotoDecrypted = useCallback(
    async (mediaId: string, mimeType: string) => {
      if (!session) return;
      if (photoUrlsRef.current[mediaId] || inFlightMediaRef.current.has(mediaId)) {
        return;
      }
      inFlightMediaRef.current.add(mediaId);
      try {
        let encryptedBytes: Uint8Array<ArrayBuffer> | null = null;

        const res = await fetch(`/api/world-map/media/${encodeURIComponent(mediaId)}`, {
          headers: { "X-WorldMap-Auth": session.authToken },
          cache: "no-store",
        });

        if (res.ok) {
          const buf = await res.arrayBuffer();
          encryptedBytes = new Uint8Array(new ArrayBuffer(buf.byteLength));
          encryptedBytes.set(new Uint8Array(buf));
        } else {
          encryptedBytes = await loadCachedEncryptedMediaLocal(mediaId);
        }

        if (!encryptedBytes) return;

        const plainBytes = await decryptMediaBytes(session.dek, mediaId, encryptedBytes);
        const blob = new Blob([plainBytes], { type: mimeType || "image/jpeg" });
        const objUrl = URL.createObjectURL(blob);

        setPhotoUrls((prev) => {
          if (prev[mediaId]) {
            URL.revokeObjectURL(objUrl);
            return prev;
          }
          const next = { ...prev, [mediaId]: objUrl };
          photoUrlsRef.current = next;
          return next;
        });
      } catch {
        // Ignore missing media
      } finally {
        inFlightMediaRef.current.delete(mediaId);
      }
    },
    [session],
  );

  const selectedPin = useMemo(
    () => pins.find((p) => p.id === selectedPinId) ?? null,
    [pins, selectedPinId],
  );

  useEffect(() => {
    setPopupPhotoIdx(0);
    if (!selectedPin || !session) return;
    for (const photo of selectedPin.photos) {
      void ensurePhotoDecrypted(photo.id, photo.mimeType);
    }
  }, [selectedPin, session, ensurePhotoDecrypted]);

  useEffect(() => {
    if (!lightbox) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight") {
        setLightbox((curr) =>
          curr ? { ...curr, index: (curr.index + 1) % curr.photos.length } : null,
        );
      }
      if (e.key === "ArrowLeft") {
        setLightbox((curr) =>
          curr
            ? {
                ...curr,
                index: (curr.index - 1 + curr.photos.length) % curr.photos.length,
              }
            : null,
        );
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  async function handleUnlock(e: FormEvent) {
    e.preventDefault();
    const trimmed = password;
    if (!trimmed || unlocking) return;

    setUnlocking(true);
    setAuthError(null);

    try {
      const paramsRes = await fetch("/api/world-map/params", { cache: "no-store" });
      if (!paramsRes.ok) {
        throw new Error("Unable to load map configuration.");
      }
      const params = (await paramsRes.json()) as {
        iterations: number;
        viewerSalt: string;
        adminSalt: string;
      };

      const [viewerDerived, adminDerived] = await Promise.all([
        deriveSlotKeys(trimmed, params.viewerSalt, params.iterations),
        deriveSlotKeys(trimmed, params.adminSalt, params.iterations),
      ]);

      const unlockRes = await fetch("/api/world-map/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          viewerAuthToken: viewerDerived.authToken,
          adminAuthToken: adminDerived.authToken,
        }),
      });

      if (!unlockRes.ok) {
        const errBody = (await unlockRes.json().catch(() => ({}))) as { error?: string };
        throw new Error(errBody.error ?? "Incorrect password.");
      }

      const unlocked = (await unlockRes.json()) as {
        role: "viewer" | "admin";
        slot: { salt: string; iv: string; wrappedPayload: string };
        vaultData: { iv: string; ciphertext: string; updatedAt: string };
      };

      let dek: CryptoKey;
      let writeKey: string | undefined;
      let activeAuthToken: string;

      if (unlocked.role === "admin") {
        const unwrapped = await unwrapSlotPayload<{ dek: string; writeKey: string }>(
          adminDerived.kek,
          unlocked.slot.iv,
          unlocked.slot.wrappedPayload,
          "admin",
        );
        dek = await importDek(unwrapped.dek, false);
        writeKey = unwrapped.writeKey;
        activeAuthToken = adminDerived.authToken;
      } else {
        const unwrapped = await unwrapSlotPayload<{ dek: string }>(
          viewerDerived.kek,
          unlocked.slot.iv,
          unlocked.slot.wrappedPayload,
          "viewer",
        );
        dek = await importDek(unwrapped.dek, false);
        activeAuthToken = viewerDerived.authToken;
      }

      let vaultToDecrypt = unlocked.vaultData;
      const localCached = await loadCachedEncryptedVaultLocal();
      if (
        localCached &&
        new Date(localCached.updatedAt).getTime() >
          new Date(unlocked.vaultData.updatedAt).getTime()
      ) {
        try {
          await decryptVaultPayload(dek, localCached.iv, localCached.ciphertext);
          vaultToDecrypt = localCached;
        } catch {
          // Ignore stale cache
        }
      }

      const decrypted = await decryptVaultPayload(
        dek,
        vaultToDecrypt.iv,
        vaultToDecrypt.ciphertext,
      );

      setPassword("");
      setPins(normalizePinsLatestPhotosFirst(decrypted.pins ?? []));
      setSession({
        role: unlocked.role,
        dek,
        authToken: activeAuthToken,
        writeKey,
      });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Failed to unlock.");
    } finally {
      setUnlocking(false);
    }
  }

  async function handleLock() {
    await fetch("/api/world-map/lock", { method: "POST" }).catch(() => undefined);
    revokeAllDecryptedUrls();
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }
    setSession(null);
    setPins([]);
    setSelectedPinId(null);
    setPopupContainerEl(null);
    setEditorOpen(false);
    setAdminView("globe");
    setPassword("");
  }

  function openNewPinPanel() {
    setAdminView("globe");
    setEditingPinId(null);
    setFormLatStr("");
    setFormLngStr("");
    setFormEntryText("");
    setDraftPhotos([]);
    setRemovedMediaIds([]);
    setFormError(null);
    setSelectedPinId(null);
    setEditorOpen(true);
  }

  // Initialize MapLibre 3D Globe
  useEffect(() => {
    if (!session || !mapContainerRef.current) return;
    if (mapRef.current) return;

    setWorkerUrl("/maplibre-gl-worker.js");

    const map = new MapLibreMap({
      container: mapContainerRef.current,
      style: GLOBE_MAP_STYLE,
      center: [25, 20],
      zoom: 1.85,
      minZoom: 1.15,
      maxZoom: 18,
      attributionControl: false,
    });

    map.addControl(new AttributionControl({ compact: true }), "bottom-left");
    map.addControl(
      new NavigationControl({ showCompass: true, visualizePitch: true }),
      "bottom-right",
    );

    const enforceGlobe = () => {
      try {
        map.setProjection({ type: "globe" });
      } catch {
        // Ignore until style ready
      }
    };

    map.on("style.load", enforceGlobe);
    map.on("load", enforceGlobe);

    map.on("click", (e: MapMouseEvent) => {
      if (editorOpenRef.current) {
        const lat = Math.max(-85, Math.min(85, Number(e.lngLat.lat.toFixed(5))));
        const lng = Number((((e.lngLat.lng + 180) % 360 + 360) % 360 - 180).toFixed(5));
        setFormLatStr(String(lat));
        setFormLngStr(String(lng));
        setFormError(null);
      } else {
        setSelectedPinId(null);
      }
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [session]);

  // Mount MapLibre Popup anchored directly ABOVE the selected red pin
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedPin || editorOpen) {
      setPopupContainerEl(null);
      return;
    }

    const container = document.createElement("div");
    const stop = (ev: Event) => ev.stopPropagation();
    container.addEventListener("wheel", stop, { passive: true });
    container.addEventListener("dblclick", stop);
    container.addEventListener("click", stop);

    const popup = new Popup({
      anchor: "bottom",
      offset: [0, -38],
      closeButton: false,
      closeOnClick: false,
      maxWidth: "330px",
      className: "earthy-pin-popup",
    })
      .setLngLat([selectedPin.lng, selectedPin.lat])
      .setDOMContent(container)
      .addTo(map);

    setPopupContainerEl(container);

    return () => {
      popup.remove();
      setPopupContainerEl(null);
    };
  }, [selectedPin, editorOpen]);

  // Render classic red pins on the globe
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !session) return;

    for (const m of markersRef.current) {
      m.remove();
    }
    markersRef.current = [];

    for (const pin of pins) {
      if (editorOpen && editingPinId === pin.id) continue;

      const isSelected = pin.id === selectedPinId;
      const label = pin.dateLabel || pin.title || formatCoords(pin.lat, pin.lng);
      const el = document.createElement("button");
      el.type = "button";
      el.setAttribute("aria-label", label);
      el.title = label;
      el.style.cursor = "pointer";
      el.style.background = "transparent";
      el.style.border = "none";
      el.style.padding = "0";
      el.innerHTML = createRedPinSvg(isSelected, false);

      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        setEditorOpen(false);
        setSelectedPinId(pin.id);
        map.flyTo({
          center: [pin.lng, pin.lat],
          zoom: Math.max(map.getZoom(), 4.6),
          offset: [0, 125],
          duration: 950,
          essential: true,
        });
      });

      const marker = new Marker({
        element: el,
        anchor: "bottom",
      })
        .setLngLat([pin.lng, pin.lat])
        .addTo(map);

      markersRef.current.push(marker);
    }
  }, [pins, selectedPinId, session, editorOpen, editingPinId]);

  const parsedDraftCoords = useMemo(
    () => parseCoordPair(formLatStr, formLngStr),
    [formLatStr, formLngStr],
  );

  // Draggable preview red pin while Admin has entered or clicked valid coordinates
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !session || session.role !== "admin" || !editorOpen || !parsedDraftCoords) {
      if (draftMarkerRef.current) {
        draftMarkerRef.current.remove();
        draftMarkerRef.current = null;
      }
      return;
    }

    if (!draftMarkerRef.current) {
      const el = document.createElement("div");
      el.style.cursor = "grab";
      el.innerHTML = createRedPinSvg(true, true);

      const m = new Marker({
        element: el,
        draggable: true,
        anchor: "bottom",
      })
        .setLngLat([parsedDraftCoords.lng, parsedDraftCoords.lat])
        .addTo(map);

      m.on("dragend", () => {
        const pos = m.getLngLat();
        setFormLatStr(String(Number(pos.lat.toFixed(5))));
        setFormLngStr(String(Number(pos.lng.toFixed(5))));
      });
      draftMarkerRef.current = m;
    } else {
      draftMarkerRef.current.setLngLat([parsedDraftCoords.lng, parsedDraftCoords.lat]);
    }
  }, [editorOpen, parsedDraftCoords, session]);

  function handleLatitudeChange(raw: string) {
    // Support pasting "lat, lng" pairs directly (e.g. copied from Google Maps)
    if (raw.includes(",")) {
      const parts = raw.split(",").map((s) => s.trim());
      if (parts.length >= 2 && parts[0] && parts[1]) {
        setFormLatStr(parts[0]);
        setFormLngStr(parts[1]);
        const pair = parseCoordPair(parts[0], parts[1]);
        if (pair) {
          mapRef.current?.flyTo({
            center: [pair.lng, pair.lat],
            zoom: Math.max(mapRef.current.getZoom(), 4.5),
            duration: 850,
          });
        }
        return;
      }
    }
    setFormLatStr(raw);
  }

  function alignGlobeVertically() {
    const map = mapRef.current;
    if (!map) return;
    const center = map.getCenter();
    map.easeTo({
      center: [center.lng, Math.max(-75, Math.min(75, center.lat))],
      bearing: 0,
      pitch: 0,
      duration: 650,
      essential: true,
    });
  }

  function resetGlobeOverview() {
    setSelectedPinId(null);
    mapRef.current?.flyTo({
      center: [25, 20],
      zoom: 1.85,
      pitch: 0,
      bearing: 0,
      duration: 1100,
    });
  }

  function startEditPin(pin: ExperiencePin) {
    setAdminView("globe");
    for (const ph of pin.photos) {
      void ensurePhotoDecrypted(ph.id, ph.mimeType);
    }
    setEditingPinId(pin.id);
    setFormLatStr(String(pin.lat));
    setFormLngStr(String(pin.lng));
    setFormEntryText(pin.description);
    setDraftPhotos(
      pin.photos.map((ph) => ({
        tempId: ph.id,
        existingPhoto: ph,
        previewUrl: photoUrlsRef.current[ph.id] ?? "",
        mimeType: ph.mimeType,
        width: ph.width,
        height: ph.height,
        dateLabel: ph.dateLabel ?? pin.dateLabel ?? "",
        caption: ph.caption ?? "",
      })),
    );
    setRemovedMediaIds([]);
    setFormError(null);
    setEditorOpen(true);
  }

  async function handleSelectPhotos(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    const added: DraftPhoto[] = [];
    for (const file of files) {
      try {
        const compressed = await compressImageFile(file);
        const previewBlob = new Blob([compressed.bytes], {
          type: compressed.mimeType,
        });
        const previewUrl = URL.createObjectURL(previewBlob);
        added.push({
          tempId: crypto.randomUUID(),
          plainBytes: compressed.bytes,
          previewUrl,
          mimeType: compressed.mimeType,
          width: compressed.width,
          height: compressed.height,
          dateLabel: "",
          caption: "",
        });
      } catch {
        setStatusNotice(`Could not load "${file.name}".`);
      }
    }
    setDraftPhotos((prev) => [...prev, ...added]);
    setFormError(null);
  }

  function removeDraftPhoto(item: DraftPhoto) {
    if (item.existingPhoto) {
      setRemovedMediaIds((prev) => [...prev, item.existingPhoto!.id]);
    } else if (item.previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(item.previewUrl);
    }
    setDraftPhotos((prev) => prev.filter((p) => p.tempId !== item.tempId));
  }

  async function persistPinsToVault(
    nextPins: ExperiencePin[],
    mediaToDelete: string[] = [],
  ): Promise<string> {
    if (!session || session.role !== "admin" || !session.writeKey) {
      throw new Error("Admin session required.");
    }

    const encryptedVault = await encryptVaultPayload(session.dek, {
      pins: nextPins,
    });

    await cacheEncryptedVaultLocal(encryptedVault);

    const putRes = await fetch("/api/world-map/vault", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-WorldMap-Auth": session.authToken,
        "X-WorldMap-Write-Key": session.writeKey,
      },
      body: JSON.stringify({
        iv: encryptedVault.iv,
        ciphertext: encryptedVault.ciphertext,
      }),
    });

    if (!putRes.ok) {
      const err = (await putRes.json().catch(() => ({}))) as { error?: string };
      throw new Error(err.error ?? "Failed to save changes.");
    }

    const putResult = (await putRes.json()) as {
      persisted: "filesystem" | "github" | "client-only";
    };

    for (const delId of mediaToDelete) {
      await deleteCachedEncryptedMediaLocal(delId);
      await fetch(`/api/world-map/media/${encodeURIComponent(delId)}`, {
        method: "DELETE",
        headers: {
          "X-WorldMap-Auth": session.authToken,
          "X-WorldMap-Write-Key": session.writeKey,
        },
      }).catch(() => undefined);
    }

    return putResult.persisted;
  }

  async function handleSavePin(e: FormEvent) {
    e.preventDefault();
    if (!session || session.role !== "admin" || !session.writeKey || saving) return;

    const coords = parseCoordPair(formLatStr, formLngStr);
    if (!coords) {
      setFormError("Please enter a valid latitude (-85 to 85) and longitude (-180 to 180).");
      return;
    }

    const entryText = formEntryText.trim();
    if (!entryText && draftPhotos.length === 0) {
      setFormError("Please write an entry or attach at least one photo.");
      return;
    }

    if (draftPhotos.some((p) => !p.dateLabel.trim())) {
      setFormError("Please enter a date (or date range) for each attached photo.");
      return;
    }

    setFormError(null);
    setSaving(true);
    setStatusNotice(null);

    try {
      const finalPhotos: PinPhoto[] = [];

      for (const draft of draftPhotos) {
        const photoDate = draft.dateLabel.trim();
        if (draft.existingPhoto) {
          finalPhotos.push({
            ...draft.existingPhoto,
            dateLabel: photoDate || undefined,
            caption: draft.caption.trim() || undefined,
          });
        } else if (draft.plainBytes) {
          const mediaId = draft.tempId;
          const encryptedMedia = await encryptMediaBytes(
            session.dek,
            mediaId,
            draft.plainBytes,
          );

          await cacheEncryptedMediaLocal(mediaId, encryptedMedia);

          const mediaRes = await fetch("/api/world-map/media", {
            method: "POST",
            headers: {
              "Content-Type": "application/octet-stream",
              "X-Media-Id": mediaId,
              "X-WorldMap-Auth": session.authToken,
              "X-WorldMap-Write-Key": session.writeKey,
            },
            body: encryptedMedia,
          });

          if (!mediaRes.ok) {
            const err = (await mediaRes.json().catch(() => ({}))) as {
              error?: string;
            };
            throw new Error(err.error ?? "Failed to upload photo.");
          }

          setPhotoUrls((prev) => {
            const next = { ...prev, [mediaId]: draft.previewUrl };
            photoUrlsRef.current = next;
            return next;
          });

          finalPhotos.push({
            id: mediaId,
            mimeType: draft.mimeType,
            width: draft.width,
            height: draft.height,
            dateLabel: photoDate || undefined,
            caption: draft.caption.trim() || undefined,
          });
        }
      }

      const now = new Date().toISOString();
      const pinId = editingPinId ?? crypto.randomUUID();
      const existing = pins.find((p) => p.id === editingPinId);
      const coordLabel = formatCoords(coords.lat, coords.lng);

      const sortedPhotos = sortPhotosLatestFirst(finalPhotos);

      const savedPin: ExperiencePin = {
        id: pinId,
        title: coordLabel,
        locationLabel: coordLabel,
        lat: coords.lat,
        lng: coords.lng,
        category: existing?.category ?? "visited",
        dateLabel: undefined,
        description: entryText,
        photos: sortedPhotos,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };

      const nextPins = editingPinId
        ? pins.map((p) => (p.id === editingPinId ? savedPin : p))
        : [savedPin, ...pins];

      const persistedTarget = await persistPinsToVault(nextPins, removedMediaIds);

      setPins(nextPins);
      setEditorOpen(false);
      setSelectedPinId(savedPin.id);
      mapRef.current?.flyTo({
        center: [savedPin.lng, savedPin.lat],
        zoom: Math.max(mapRef.current.getZoom(), 4.6),
        offset: [0, 125],
        duration: 900,
      });

      setStatusNotice(
        persistedTarget === "client-only"
          ? "Saved in browser (run locally or configure GITHUB_TOKEN to publish)."
          : "Entry saved.",
      );
      setTimeout(() => setStatusNotice(null), 3500);
    } catch (err) {
      setStatusNotice(err instanceof Error ? err.message : "Failed to save entry.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeletePin(pin: ExperiencePin) {
    if (!session || session.role !== "admin" || saving) return;
    if (!window.confirm("Delete this pin entry?")) return;

    setSaving(true);
    try {
      const nextPins = pins.filter((p) => p.id !== pin.id);
      const mediaIds = pin.photos.map((ph) => ph.id);
      await persistPinsToVault(nextPins, mediaIds);
      setPins(nextPins);
      if (selectedPinId === pin.id) setSelectedPinId(null);
      setEditorOpen(false);
      setStatusNotice("Pin removed.");
      setTimeout(() => setStatusNotice(null), 3000);
    } catch (err) {
      setStatusNotice(err instanceof Error ? err.message : "Failed to delete pin.");
    } finally {
      setSaving(false);
    }
  }

  // Extract distinct 4-digit years from photo dates for Admin filtering
  const availablePhotoYears = useMemo(() => {
    const years = new Set<string>();
    for (const pin of pins) {
      for (const ph of pin.photos) {
        if (!ph.dateLabel) continue;
        const matches = ph.dateLabel.match(/\b(19|20)\d{2}\b/g);
        if (matches) {
          for (const yr of matches) years.add(yr);
        }
      }
    }
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [pins]);

  const filteredAdminEntries = useMemo(() => {
    const q = entrySearch.trim().toLowerCase();
    const list = pins.filter((pin) => {
      if (entryMediaFilter === "with-photos" && pin.photos.length === 0) return false;
      if (entryMediaFilter === "text-only" && pin.photos.length > 0) return false;
      if (entryYearFilter !== "ALL") {
        const hasYear = pin.photos.some(
          (ph) => ph.dateLabel && ph.dateLabel.includes(entryYearFilter),
        );
        if (!hasYear) return false;
      }
      if (!q) return true;
      const coordFormatted = formatCoords(pin.lat, pin.lng).toLowerCase();
      const coordRaw = `${pin.lat}, ${pin.lng}`.toLowerCase();
      return (
        pin.description.toLowerCase().includes(q) ||
        coordFormatted.includes(q) ||
        coordRaw.includes(q) ||
        pin.photos.some(
          (ph) =>
            (ph.dateLabel && ph.dateLabel.toLowerCase().includes(q)) ||
            (ph.caption && ph.caption.toLowerCase().includes(q)),
        )
      );
    });

    return [...list].sort((a, b) => {
      if (entrySort === "oldest") {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      if (entrySort === "most-photos") {
        return b.photos.length - a.photos.length;
      }
      if (entrySort === "north-south") {
        return b.lat - a.lat;
      }
      if (entrySort === "west-east") {
        return a.lng - b.lng;
      }
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [pins, entrySearch, entryMediaFilter, entryYearFilter, entrySort]);

  const totalPhotosCount = useMemo(
    () => pins.reduce((acc, p) => acc + p.photos.length, 0),
    [pins],
  );

  // Decrypt photos for visible entries when Admin opens the All Entries filter page
  useEffect(() => {
    if (!session || session.role !== "admin" || adminView !== "entries") return;
    for (const pin of filteredAdminEntries) {
      for (const ph of pin.photos) {
        void ensurePhotoDecrypted(ph.id, ph.mimeType);
      }
    }
  }, [session, adminView, filteredAdminEntries, ensurePhotoDecrypted]);

  // Ensure MapLibre canvas resizes cleanly when switching back from Entries view to Globe view
  useEffect(() => {
    if (adminView === "globe") {
      requestAnimationFrame(() => {
        mapRef.current?.resize();
      });
    }
  }, [adminView]);

  // =========================================================================
  // 1. PASSWORD SCREEN — Warm, earthy field-journal aesthetic
  // =========================================================================
  if (!session) {
    return (
      <div className="flex min-h-screen flex-col border-t-[3px] border-t-[#2f4b38] bg-[#efe8db] text-[#26211b]">
        <header className="border-b border-[#d6c9b4] bg-[#efe8db]/95 px-6 py-3.5">
          <div className="mx-auto flex max-w-5xl items-center justify-between">
            <Link
              href="/projects"
              className="text-sm text-[#6b5f50] transition-colors hover:text-[#26211b]"
            >
              ← Back to portfolio
            </Link>
            <span className="font-serif text-base font-medium text-[#2f4b38]">
              World Map
            </span>
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center px-6 py-14">
          <div className="w-full max-w-md rounded-2xl border border-[#d5c7b2] bg-[#faf6ee] p-7 shadow-[0_8px_28px_rgba(45,36,24,0.07)] sm:p-8">
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#26211b]">
              World Map
            </h1>
            <div className="mt-2 h-[2px] w-10 bg-[#a85d38]" aria-hidden="true" />
            <p className="mt-4 text-sm leading-relaxed text-[#544a3e]">
              A personal globe of places I&apos;ve lived, studied, and visited. Enter the
              password to open the map.
            </p>

            <form onSubmit={handleUnlock} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="map-password"
                  className="mb-1.5 block text-xs font-medium text-[#544a3e]"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="map-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    autoComplete="current-password"
                    autoFocus
                    disabled={unlocking}
                    className="w-full rounded-lg border border-[#cbbba3] bg-[#fdfbf6] py-2.5 pl-3.5 pr-14 text-sm text-[#26211b] placeholder:text-[#9c8f7e] focus:border-[#2f4b38] focus:outline-none disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-xs text-[#786c5d] hover:text-[#26211b]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {authError && (
                <p role="alert" className="text-xs font-medium text-[#a32a1f]">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={unlocking || !password}
                className="w-full rounded-lg bg-[#2f4b38] px-5 py-2.5 text-sm font-medium text-[#faf6ee] shadow-sm transition-colors hover:bg-[#243b2b] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {unlocking ? "Opening..." : "Open Map"}
              </button>
            </form>
          </div>
        </main>

        <footer className="border-t border-[#d6c9b4] px-6 py-4 text-center text-xs text-[#786c5d]">
          Haren Raj
        </footer>
      </div>
    );
  }

  const activePopupPhoto =
    selectedPin && selectedPin.photos.length > 0
      ? selectedPin.photos[Math.min(popupPhotoIdx, selectedPin.photos.length - 1)]
      : null;

  function viewEntryOnGlobe(pin: ExperiencePin) {
    setEditorOpen(false);
    setAdminView("globe");
    setSelectedPinId(pin.id);
    requestAnimationFrame(() => {
      mapRef.current?.resize();
      mapRef.current?.flyTo({
        center: [pin.lng, pin.lat],
        zoom: Math.max(mapRef.current.getZoom(), 4.8),
        offset: [0, 125],
        duration: 950,
        essential: true,
      });
    });
  }

  function editEntryFromList(pin: ExperiencePin) {
    startEditPin(pin);
    requestAnimationFrame(() => {
      mapRef.current?.resize();
      mapRef.current?.flyTo({
        center: [pin.lng, pin.lat],
        zoom: Math.max(mapRef.current.getZoom(), 4.8),
        duration: 850,
      });
    });
  }

  const hasEntryFilters =
    Boolean(entrySearch.trim()) ||
    entryYearFilter !== "ALL" ||
    entryMediaFilter !== "all";

  // =========================================================================
  // 2. UNLOCKED 3D GLOBE — Warm earthy parchment & forest green natural theme
  // =========================================================================
  return (
    <div className="earthy-globe-wrap flex h-screen w-screen flex-col overflow-hidden bg-[#efe8db] text-[#26211b]">
      {/* Earthy Top Bar */}
      <header className="z-20 border-t-[3px] border-t-[#2f4b38] border-b border-b-[#d5c7b2] bg-[#efe8db] px-5 py-3">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/projects"
              className="text-sm text-[#6b5f50] transition-colors hover:text-[#26211b]"
            >
              ← Projects
            </Link>
            <span className="text-[#cbbba3]" aria-hidden="true">
              |
            </span>
            <h1 className="font-serif text-lg font-semibold tracking-tight text-[#26211b]">
              World Map
            </h1>

            {session.role === "admin" && (
              <div
                role="tablist"
                aria-label="Admin view switcher"
                className="inline-flex rounded-lg border border-[#cbbba3] bg-[#faf6ee] p-0.5 text-xs font-medium"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={adminView === "globe"}
                  onClick={() => setAdminView("globe")}
                  className={`rounded-md px-3 py-1 transition-colors ${
                    adminView === "globe"
                      ? "bg-[#2f4b38] text-[#faf6ee]"
                      : "text-[#5c5144] hover:text-[#26211b]"
                  }`}
                >
                  Globe
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={adminView === "entries"}
                  onClick={() => setAdminView("entries")}
                  className={`rounded-md px-3 py-1 transition-colors ${
                    adminView === "entries"
                      ? "bg-[#2f4b38] text-[#faf6ee]"
                      : "text-[#5c5144] hover:text-[#26211b]"
                  }`}
                >
                  All entries ({pins.length})
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {adminView === "globe" && (
              <>
                <button
                  type="button"
                  onClick={alignGlobeVertically}
                  title="Align globe North-up vertically"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#cbbba3] bg-[#faf6ee] px-3 py-1.5 text-xs font-medium text-[#26211b] transition-colors hover:border-[#2f4b38] hover:text-[#2f4b38]"
                >
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    className="h-3.5 w-3.5 text-[#a85d38]"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8 13.5V2.5M8 2.5L4.75 5.75M8 2.5L11.25 5.75"
                    />
                  </svg>
                  <span>Align vertically</span>
                </button>

                <button
                  type="button"
                  onClick={resetGlobeOverview}
                  className="rounded-lg border border-[#cbbba3] bg-[#faf6ee] px-3 py-1.5 text-xs font-medium text-[#26211b] transition-colors hover:border-[#2f4b38] hover:text-[#2f4b38]"
                >
                  Reset globe
                </button>
              </>
            )}

            {session.role === "admin" && (
              <button
                type="button"
                onClick={openNewPinPanel}
                className="rounded-lg bg-[#2f4b38] px-3.5 py-1.5 text-xs font-medium text-[#faf6ee] transition-colors hover:bg-[#243b2b]"
              >
                + Add pin
              </button>
            )}

            <button
              type="button"
              onClick={handleLock}
              className="rounded-lg border border-[#cbbba3] bg-[#faf6ee] px-3 py-1.5 text-xs font-medium text-[#5c5144] transition-colors hover:border-[#26211b] hover:text-[#26211b]"
            >
              Lock
            </button>
          </div>
        </div>
      </header>

      {/* Admin-Only All Entries Filter Page */}
      {session.role === "admin" && adminView === "entries" && (
        <main className="flex-1 overflow-y-auto bg-[#efe8db] px-5 py-8 select-text">
          <div className="mx-auto max-w-5xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#26211b]">
                  All Entries
                </h2>
                <div className="mt-2 h-[2px] w-10 bg-[#a85d38]" aria-hidden="true" />
                <p className="mt-3 text-sm text-[#544a3e]">
                  {pins.length} {pins.length === 1 ? "pin" : "pins"} &middot;{" "}
                  {totalPhotosCount} {totalPhotosCount === 1 ? "photo" : "photos"} across
                  your map.
                </p>
              </div>

              {statusNotice && (
                <div className="rounded-lg border border-[#d5c7b2] bg-[#faf6ee] px-3.5 py-2 text-xs font-medium text-[#2f4b38]">
                  {statusNotice}
                </div>
              )}
            </div>

            {/* Filter & Sort Controls */}
            <div className="mt-6 rounded-xl border border-[#d5c7b2] bg-[#faf6ee] p-4 shadow-[0_2px_10px_rgba(42,33,23,0.04)]">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="sm:col-span-2 lg:col-span-1">
                  <label
                    htmlFor="admin-entry-search"
                    className="mb-1 block text-[11px] font-medium text-[#5c5144]"
                  >
                    Search
                  </label>
                  <input
                    id="admin-entry-search"
                    type="search"
                    value={entrySearch}
                    onChange={(e) => setEntrySearch(e.target.value)}
                    placeholder="Text, photo dates, coordinates..."
                    className="w-full rounded-lg border border-[#cbbba3] bg-[#fdfbf6] px-3 py-2 text-xs text-[#26211b] placeholder:text-[#9c8f7e] focus:border-[#2f4b38] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-entry-year"
                    className="mb-1 block text-[11px] font-medium text-[#5c5144]"
                  >
                    Photo Year
                  </label>
                  <select
                    id="admin-entry-year"
                    value={entryYearFilter}
                    onChange={(e) => setEntryYearFilter(e.target.value)}
                    className="w-full rounded-lg border border-[#cbbba3] bg-[#fdfbf6] px-2.5 py-2 text-xs text-[#26211b] focus:border-[#2f4b38] focus:outline-none"
                  >
                    <option value="ALL">All years</option>
                    {availablePhotoYears.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="admin-entry-media"
                    className="mb-1 block text-[11px] font-medium text-[#5c5144]"
                  >
                    Photos
                  </label>
                  <select
                    id="admin-entry-media"
                    value={entryMediaFilter}
                    onChange={(e) =>
                      setEntryMediaFilter(
                        e.target.value as "all" | "with-photos" | "text-only",
                      )
                    }
                    className="w-full rounded-lg border border-[#cbbba3] bg-[#fdfbf6] px-2.5 py-2 text-xs text-[#26211b] focus:border-[#2f4b38] focus:outline-none"
                  >
                    <option value="all">All entries</option>
                    <option value="with-photos">With photos</option>
                    <option value="text-only">Text only</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="admin-entry-sort"
                    className="mb-1 block text-[11px] font-medium text-[#5c5144]"
                  >
                    Sort By
                  </label>
                  <select
                    id="admin-entry-sort"
                    value={entrySort}
                    onChange={(e) =>
                      setEntrySort(
                        e.target.value as
                          | "newest"
                          | "oldest"
                          | "most-photos"
                          | "north-south"
                          | "west-east",
                      )
                    }
                    className="w-full rounded-lg border border-[#cbbba3] bg-[#fdfbf6] px-2.5 py-2 text-xs text-[#26211b] focus:border-[#2f4b38] focus:outline-none"
                  >
                    <option value="newest">Recently updated</option>
                    <option value="oldest">Oldest added</option>
                    <option value="most-photos">Most photos</option>
                    <option value="north-south">North → South (Latitude)</option>
                    <option value="west-east">West → East (Longitude)</option>
                  </select>
                </div>
              </div>

              {(hasEntryFilters || filteredAdminEntries.length !== pins.length) && (
                <div className="mt-3 flex items-center justify-between border-t border-[#e5dac8] pt-2.5 text-xs text-[#6e6253]">
                  <span>
                    Showing {filteredAdminEntries.length} of {pins.length}{" "}
                    {pins.length === 1 ? "entry" : "entries"}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEntrySearch("");
                      setEntryYearFilter("ALL");
                      setEntryMediaFilter("all");
                    }}
                    className="font-medium text-[#2f4b38] underline underline-offset-4 hover:text-[#243b2b]"
                  >
                    Reset filters
                  </button>
                </div>
              )}
            </div>

            {/* Filtered Entries List */}
            {filteredAdminEntries.length === 0 ? (
              <div className="mt-6 rounded-xl border border-[#d5c7b2] bg-[#faf6ee] px-6 py-12 text-center text-sm text-[#5c5144]">
                {pins.length === 0
                  ? "No pin entries added yet. Click \"+ Add pin\" to create your first entry."
                  : "No entries match your current filters."}
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {filteredAdminEntries.map((pin) => (
                  <article
                    key={pin.id}
                    className="rounded-xl border border-[#d5c7b2] bg-[#faf6ee] p-5 shadow-[0_2px_10px_rgba(42,33,23,0.05)]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8decb] pb-3.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="rounded-md border border-[#d5c7b2] bg-[#efe8db] px-2.5 py-1 font-mono text-xs font-medium text-[#2f4b38]">
                          {formatCoords(pin.lat, pin.lng)}
                        </span>
                        <span className="text-xs text-[#786c5d]">
                          {pin.photos.length}{" "}
                          {pin.photos.length === 1 ? "photo" : "photos"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => viewEntryOnGlobe(pin)}
                          className="rounded-md border border-[#cbbba3] bg-[#fdfbf6] px-3 py-1.5 text-xs font-medium text-[#26211b] transition-colors hover:border-[#2f4b38] hover:text-[#2f4b38]"
                        >
                          View on globe →
                        </button>
                        <button
                          type="button"
                          onClick={() => editEntryFromList(pin)}
                          className="rounded-md bg-[#2f4b38] px-3 py-1.5 text-xs font-medium text-[#faf6ee] transition-colors hover:bg-[#243b2b]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePin(pin)}
                          disabled={saving}
                          className="rounded-md border border-[#d5c7b2] bg-[#fdfbf6] px-2.5 py-1.5 text-xs font-medium text-[#a32a1f] transition-colors hover:border-[#a32a1f] disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    {pin.description ? (
                      <div className="mt-3.5 space-y-2.5">
                        {pin.description.split(/\n\n+/).map((para, idx) => (
                          <p
                            key={idx}
                            className="text-sm leading-relaxed text-[#3d352c]"
                          >
                            {para}
                          </p>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-3 text-xs italic text-[#786c5d]">
                        No written text on this entry.
                      </p>
                    )}

                    {pin.photos.length > 0 && (
                      <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                        {pin.photos.map((photo, idx) => {
                          const src = photoUrls[photo.id];
                          return (
                            <figure
                              key={photo.id}
                              className="overflow-hidden rounded-lg border border-[#dfd3bf] bg-[#f3ede1]"
                            >
                              {src ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setLightbox({
                                      photos: pin.photos,
                                      index: idx,
                                      pinTitle: formatCoords(pin.lat, pin.lng),
                                    })
                                  }
                                  className="group block w-full overflow-hidden bg-[#e5dac8] text-left"
                                >
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={src}
                                    alt={
                                      photo.caption ||
                                      photo.dateLabel ||
                                      formatCoords(pin.lat, pin.lng)
                                    }
                                    className="h-40 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                                  />
                                </button>
                              ) : (
                                <div className="flex h-40 items-center justify-center text-xs text-[#786c5d]">
                                  Loading photo...
                                </div>
                              )}
                              {(photo.dateLabel || photo.caption) && (
                                <figcaption className="px-3 py-2">
                                  {photo.dateLabel && (
                                    <p className="font-mono text-[11px] font-medium text-[#8a5232]">
                                      {photo.dateLabel}
                                    </p>
                                  )}
                                  {photo.caption && (
                                    <p className="mt-0.5 text-xs text-[#544a3e]">
                                      {photo.caption}
                                    </p>
                                  )}
                                </figcaption>
                              )}
                            </figure>
                          );
                        })}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        </main>
      )}

      {/* Main Globe Viewport */}
      <div
        className={`relative flex-1 overflow-hidden ${
          session.role === "admin" && adminView === "entries" ? "hidden" : ""
        }`}
        style={{
          background:
            "radial-gradient(circle at 50% 50%, #e7decb 0%, #d8ccb6 68%, #cabca3 100%)",
        }}
      >
        <div
          ref={mapContainerRef}
          className={`h-full w-full ${
            editorOpen ? "[&_.maplibregl-canvas]:!cursor-crosshair" : ""
          }`}
        />

        {/* Status Toast */}
        {statusNotice && (
          <div className="pointer-events-auto absolute bottom-5 left-1/2 z-30 -translate-x-1/2 rounded-lg border border-[#d5c7b2] bg-[#faf6ee] px-4 py-2 text-xs font-medium text-[#2f4b38] shadow-md">
            {statusNotice}
          </div>
        )}

        {/* Portal: Pin Popup anchored directly ABOVE the selected red pin */}
        {selectedPin &&
          !editorOpen &&
          popupContainerEl &&
          createPortal(
            <div className="w-[305px] max-w-[82vw] text-[#26211b] select-text">
              {/* Top coordinates & close bar */}
              <div className="flex items-center justify-between gap-2 border-b border-[#e5dac8] bg-[#f3ede1] px-3.5 py-2">
                <span className="font-mono text-[10.5px] text-[#6e6253]">
                  {formatCoords(selectedPin.lat, selectedPin.lng)}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedPinId(null)}
                  aria-label="Close popup"
                  className="shrink-0 rounded border border-[#ded2be] bg-[#faf6ee] px-1.5 py-0.5 text-[11px] text-[#5c5144] hover:border-[#26211b] hover:text-[#26211b]"
                >
                  ✕
                </button>
              </div>

              {activePopupPhoto && (
                <div className="border-b border-[#e5dac8] bg-[#efe8db]/60">
                  <div className="relative bg-[#e9e0cf]">
                    {photoUrls[activePopupPhoto.id] ? (
                      <button
                        type="button"
                        onClick={() =>
                          setLightbox({
                            photos: selectedPin.photos,
                            index: popupPhotoIdx,
                            pinTitle: formatCoords(selectedPin.lat, selectedPin.lng),
                          })
                        }
                        className="group block w-full overflow-hidden text-left"
                        title="Click to enlarge photo"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photoUrls[activePopupPhoto.id]}
                          alt={
                            activePopupPhoto.caption ||
                            activePopupPhoto.dateLabel ||
                            "Pin photo"
                          }
                          className="h-44 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      </button>
                    ) : (
                      <div className="flex h-36 items-center justify-center text-xs text-[#786c5d]">
                        Loading photo...
                      </div>
                    )}

                    {selectedPin.photos.length > 1 && (
                      <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded-md bg-[#26211b]/75 px-2 py-0.5 text-[11px] text-[#faf6ee]">
                        <button
                          type="button"
                          onClick={() =>
                            setPopupPhotoIdx(
                              (popupPhotoIdx - 1 + selectedPin.photos.length) %
                                selectedPin.photos.length,
                            )
                          }
                          className="px-1 hover:text-[#e6b88a]"
                          aria-label="Previous photo"
                        >
                          ‹
                        </button>
                        <span className="font-mono text-[10px]">
                          {popupPhotoIdx + 1}/{selectedPin.photos.length}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setPopupPhotoIdx(
                              (popupPhotoIdx + 1) % selectedPin.photos.length,
                            )
                          }
                          className="px-1 hover:text-[#e6b88a]"
                          aria-label="Next photo"
                        >
                          ›
                        </button>
                      </div>
                    )}
                  </div>

                  {(activePopupPhoto.dateLabel || activePopupPhoto.caption) && (
                    <div className="px-3.5 py-2">
                      {activePopupPhoto.dateLabel && (
                        <p className="font-mono text-[11px] font-medium text-[#8a5232]">
                          {activePopupPhoto.dateLabel}
                        </p>
                      )}
                      {activePopupPhoto.caption && (
                        <p className="mt-0.5 text-xs italic text-[#5c5144]">
                          {activePopupPhoto.caption}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {selectedPin.description && (
                <div className="p-4">
                  <div className="mb-2.5 h-[2px] w-7 bg-[#a85d38]" aria-hidden="true" />
                  <div className="max-h-40 space-y-2 overflow-y-auto pr-1">
                    {selectedPin.description.split(/\n\n+/).map((para, idx) => (
                      <p
                        key={idx}
                        className="text-[13px] leading-relaxed text-[#4a4137]"
                      >
                        {para}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {session.role === "admin" && (
                <div className="flex items-center justify-between gap-2 border-t border-[#e5dac8] bg-[#f2ece0] px-4 py-2.5">
                  <button
                    type="button"
                    onClick={() => handleDeletePin(selectedPin)}
                    disabled={saving}
                    className="rounded border border-[#d5c7b2] bg-[#faf6ee] px-2.5 py-1 text-[11px] font-medium text-[#a32a1f] hover:border-[#a32a1f] disabled:opacity-50"
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => startEditPin(selectedPin)}
                    className="rounded bg-[#2f4b38] px-3 py-1 text-[11px] font-medium text-[#faf6ee] hover:bg-[#243b2b]"
                  >
                    Edit entry
                  </button>
                </div>
              )}
            </div>,
            popupContainerEl,
          )}

        {/* Admin Pin Entry Drawer: (1) Latitude & Longitude, (2) Entry (Text & Date-Tagged Photos) */}
        {session.role === "admin" && editorOpen && (
          <aside
            aria-label={editingPinId ? "Edit pin entry" : "New pin entry"}
            className="absolute bottom-4 right-4 top-4 z-20 flex w-[370px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border border-[#d5c7b2] bg-[#faf6ee] shadow-[0_10px_32px_rgba(42,33,23,0.18)] sm:w-[395px]"
          >
            <div className="flex items-center justify-between border-b border-[#e5dac8] bg-[#f3ede1] px-5 py-4">
              <div>
                <h2 className="font-serif text-lg font-semibold text-[#26211b]">
                  {editingPinId ? "Edit Pin Entry" : "New Pin Entry"}
                </h2>
                <p className="mt-0.5 text-xs text-[#6e6253]">
                  Enter coordinates (or click the globe) and your entry.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="rounded-md border border-[#d5c7b2] bg-[#faf6ee] px-2 py-1 text-xs text-[#5c5144] hover:border-[#26211b] hover:text-[#26211b]"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleSavePin}
              className="flex-1 overflow-y-auto px-5 py-4 space-y-4"
            >
              {/* 1. Latitude & Longitude */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="pin-lat"
                    className="mb-1 block text-xs font-medium text-[#3d352c]"
                  >
                    Latitude *
                  </label>
                  <input
                    id="pin-lat"
                    type="text"
                    inputMode="decimal"
                    required
                    value={formLatStr}
                    onChange={(e) => handleLatitudeChange(e.target.value)}
                    placeholder="e.g., 1.3521"
                    className="w-full rounded-lg border border-[#cbbba3] bg-[#fdfbf6] px-3 py-2 font-mono text-xs text-[#26211b] placeholder:text-[#9c8f7e] focus:border-[#2f4b38] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="pin-lng"
                    className="mb-1 block text-xs font-medium text-[#3d352c]"
                  >
                    Longitude *
                  </label>
                  <input
                    id="pin-lng"
                    type="text"
                    inputMode="decimal"
                    required
                    value={formLngStr}
                    onChange={(e) => setFormLngStr(e.target.value)}
                    placeholder="e.g., 103.8198"
                    className="w-full rounded-lg border border-[#cbbba3] bg-[#fdfbf6] px-3 py-2 font-mono text-xs text-[#26211b] placeholder:text-[#9c8f7e] focus:border-[#2f4b38] focus:outline-none"
                  />
                </div>
              </div>

              {/* 2. The Entry (Text & Date-Tagged Photos) */}
              <div className="space-y-3 rounded-xl border border-[#e2d6c3] bg-[#f3ede1]/70 p-3.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="pin-entry-text"
                    className="text-xs font-medium text-[#3d352c]"
                  >
                    Entry
                  </label>
                  <label className="cursor-pointer rounded-md border border-[#cbbba3] bg-[#faf6ee] px-2.5 py-1 text-xs font-medium text-[#2f4b38] transition-colors hover:border-[#2f4b38]">
                    + Add photos
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleSelectPhotos}
                      className="hidden"
                    />
                  </label>
                </div>

                <textarea
                  id="pin-entry-text"
                  rows={6}
                  value={formEntryText}
                  onChange={(e) => setFormEntryText(e.target.value)}
                  placeholder="Write your entry for this place..."
                  className="w-full rounded-lg border border-[#cbbba3] bg-[#fdfbf6] p-2.5 text-xs leading-relaxed text-[#26211b] placeholder:text-[#9c8f7e] focus:border-[#2f4b38] focus:outline-none"
                />

                {draftPhotos.length > 0 && (
                  <div className="space-y-2.5 pt-1">
                    {draftPhotos.map((item) => {
                      const src =
                        item.previewUrl ||
                        (item.existingPhoto ? photoUrls[item.existingPhoto.id] : "");
                      return (
                        <div
                          key={item.tempId}
                          className="space-y-2 rounded-lg border border-[#dfd3bf] bg-[#faf6ee] p-2.5"
                        >
                          <div className="flex items-start gap-2.5">
                            <div className="h-16 w-20 shrink-0 overflow-hidden rounded bg-[#dfd4c1]">
                              {src ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={src}
                                  alt="Preview"
                                  className="h-full w-full object-cover"
                                />
                              ) : null}
                            </div>
                            <div className="flex flex-1 flex-col gap-1.5">
                              <div>
                                <label className="mb-0.5 block text-[11px] font-medium text-[#3d352c]">
                                  Photo date (or date range) *
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={item.dateLabel}
                                  onChange={(e) =>
                                    setDraftPhotos((prev) =>
                                      prev.map((p) =>
                                        p.tempId === item.tempId
                                          ? { ...p, dateLabel: e.target.value }
                                          : p,
                                      ),
                                    )
                                  }
                                  placeholder="e.g., 14 Jul 2025 or Aug – Dec 2026"
                                  className="w-full rounded border border-[#cbbba3] bg-[#fdfbf6] px-2 py-1 text-xs text-[#26211b] placeholder:text-[#9c8f7e] focus:border-[#2f4b38] focus:outline-none"
                                />
                              </div>
                              <input
                                type="text"
                                value={item.caption}
                                onChange={(e) =>
                                  setDraftPhotos((prev) =>
                                    prev.map((p) =>
                                      p.tempId === item.tempId
                                        ? { ...p, caption: e.target.value }
                                        : p,
                                    ),
                                  )
                                }
                                placeholder="Caption (optional)"
                                className="w-full rounded border border-[#cbbba3] bg-[#fdfbf6] px-2 py-1 text-xs text-[#26211b] placeholder:text-[#9c8f7e] focus:border-[#2f4b38] focus:outline-none"
                              />
                            </div>
                          </div>
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => removeDraftPhoto(item)}
                              className="text-[11px] font-medium text-[#a32a1f] hover:underline"
                            >
                              Remove photo
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {formError && (
                <p role="alert" className="text-xs font-medium text-[#a32a1f]">
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 border-t border-[#e5dac8] pt-3">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="rounded-lg border border-[#cbbba3] bg-[#faf6ee] px-3.5 py-2 text-xs font-medium text-[#5c5144] hover:border-[#26211b] hover:text-[#26211b]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#2f4b38] px-4 py-2 text-xs font-medium text-[#faf6ee] hover:bg-[#243b2b] disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save entry"}
                </button>
              </div>
            </form>
          </aside>
        )}
      </div>

      {/* Earthy Photo Lightbox */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1813]/85 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl overflow-hidden rounded-xl border border-[#d5c7b2] bg-[#faf6ee] shadow-2xl"
          >
            <div className="relative flex aspect-[4/3] w-full items-center justify-center bg-[#1e1a16]">
              {photoUrls[lightbox.photos[lightbox.index].id] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photoUrls[lightbox.photos[lightbox.index].id]}
                  alt={
                    lightbox.photos[lightbox.index].caption || lightbox.pinTitle
                  }
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <span className="text-xs text-[#dfd4c1]">Loading...</span>
              )}
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-[#e2d6c3] bg-[#efe8db] px-5 py-3 text-sm">
              <div>
                {lightbox.photos[lightbox.index].dateLabel && (
                  <p className="font-mono text-xs font-medium text-[#8a5232]">
                    {lightbox.photos[lightbox.index].dateLabel}
                  </p>
                )}
                <p className="font-medium text-[#26211b]">
                  {lightbox.photos[lightbox.index].caption || lightbox.pinTitle}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {lightbox.photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightbox({
                          ...lightbox,
                          index:
                            (lightbox.index - 1 + lightbox.photos.length) %
                            lightbox.photos.length,
                        })
                      }
                      className="rounded-md border border-[#cbbba3] bg-[#faf6ee] px-2.5 py-1 text-xs font-medium text-[#5c5144] hover:border-[#26211b] hover:text-[#26211b]"
                    >
                      Prev
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLightbox({
                          ...lightbox,
                          index: (lightbox.index + 1) % lightbox.photos.length,
                        })
                      }
                      className="rounded-md border border-[#cbbba3] bg-[#faf6ee] px-2.5 py-1 text-xs font-medium text-[#5c5144] hover:border-[#26211b] hover:text-[#26211b]"
                    >
                      Next
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  className="rounded-md bg-[#2f4b38] px-3 py-1 text-xs font-medium text-[#faf6ee] hover:bg-[#243b2b]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
