export type VinDecodeResult = {
  ok: boolean;
  vin: string;
  year: string;
  make: string;
  model: string;
  trim: string;
  label: string;
  errorCode: string;
  suggestedVin: string;
  unavailable: boolean;
};

type CacheEntry = { expires: number; value: VinDecodeResult };

const cache = new Map<string, CacheEntry>();
const TTL_MS = 1000 * 60 * 60 * 12;

export function decodeErrorCodes(errorCode: string): string[] {
  return errorCode
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

export function nhtsaDecodeSucceeded(errorCode: string): boolean {
  const codes = decodeErrorCodes(errorCode);
  return codes.includes("0");
}

/** NHTSA marks uncertain characters with !. Those suggestions are never shown. */
export function publicSuggestedVin(raw: string): string {
  const text = String(raw || "")
    .trim()
    .toUpperCase();
  if (!text || text.includes("!")) return "";
  const vin = text.replace(/[\s-]/g, "");
  return /^[A-HJ-NPR-Z0-9]{17}$/.test(vin) ? vin : "";
}

export type VinLookupCopy = {
  kind: "vehicle" | "unavailable" | "suggestion" | "unidentified" | "pending";
  text: string;
};

/** One customer-facing lookup message. Never includes a suggested VIN that contains !. */
export function vinLookupCopy(
  decode: { label?: string; unavailable?: boolean; suggestedVin?: string } | null,
  vin: string,
): VinLookupCopy {
  if (!decode) return { kind: "pending", text: "Checking whether this VIN matches a vehicle…" };
  const label = String(decode.label || "").trim();
  if (label) return { kind: "vehicle", text: `Is this your vehicle? ${label}` };
  if (decode.unavailable) {
    return {
      kind: "unavailable",
      text: "Vehicle lookup is unavailable. You can keep this VIN and continue.",
    };
  }
  const suggested = publicSuggestedVin(decode.suggestedVin || "");
  if (suggested && suggested !== vin) {
    return {
      kind: "suggestion",
      text: `The decoder suggested ${suggested}. Confirm before using a different VIN.`,
    };
  }
  return {
    kind: "unidentified",
    text: "Vehicle lookup could not identify this VIN. Check every character before continuing.",
  };
}

export async function decodeVinWithNhtsa(vin: string, fetchImpl: typeof fetch = fetch): Promise<VinDecodeResult> {
  const key = vin.toUpperCase();
  const cached = cache.get(key);
  if (cached && cached.expires > Date.now()) return cached.value;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const url = `https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/${encodeURIComponent(key)}?format=json`;
    const res = await fetchImpl(url, { signal: controller.signal, cache: "no-store" });
    const body = (await res.json()) as {
      Results?: Array<Record<string, string>>;
    };
    const row = body.Results?.[0] ?? {};
    const errorCode = String(row.ErrorCode ?? "");
    const year = String(row.ModelYear ?? "").trim();
    const make = String(row.Make ?? "").trim();
    const model = String(row.Model ?? "").trim();
    const trim = String(row.Trim ?? "").trim();
    const suggestedVin = String(row.SuggestedVIN ?? "").trim();
    const ok = nhtsaDecodeSucceeded(errorCode) && Boolean(make || model);
    const label = [year, make, model].filter(Boolean).join(" ");
    const value: VinDecodeResult = {
      ok,
      vin: key,
      year,
      make,
      model,
      trim,
      label,
      errorCode,
      suggestedVin,
      unavailable: false,
    };
    cache.set(key, { expires: Date.now() + TTL_MS, value });
    return value;
  } catch {
    return {
      ok: false,
      vin: key,
      year: "",
      make: "",
      model: "",
      trim: "",
      label: "",
      errorCode: "",
      suggestedVin: "",
      unavailable: true,
    };
  } finally {
    clearTimeout(timer);
  }
}

export function clearVinDecodeCache() {
  cache.clear();
}
