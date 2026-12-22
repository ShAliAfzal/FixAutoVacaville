import {
  isValidVinCheckDigit,
  isValidVinFormat,
  isValidYearCode,
  normalizeVin,
} from "@/lib/vin";

export type VinPayloadHit = {
  vin: string;
  checkDigitOk: boolean;
  yearCodeOk: boolean;
};

/**
 * Pull a VIN out of a barcode, QR, or OCR payload.
 * Payloads may contain a URL, extra fields, spaces, * delimiters, or a leading I.
 * Scanned URLs are never opened.
 */
export function extractVinFromPayload(text: string): VinPayloadHit | null {
  const raw = (text || "").trim();
  if (!raw) return null;

  const hits: VinPayloadHit[] = [];
  for (const hay of collectHaystacks(raw)) {
    const compact = normalizeVin(hay).replace(/[^A-Z0-9]/g, "");
    if (!compact) continue;

    const stripped = stripLeadingImportMarker(compact);
    const hit = pickHaystackHit(stripped);
    if (hit) hits.push(hit);
    if (stripped !== compact) {
      const original = pickHaystackHit(compact);
      if (original) hits.push(original);
    }
  }

  return bestHit(hits);
}

/** Prefer a check-digit VIN when one photo yields more than one barcode payload. */
export function bestVinFromPayloads(payloads: string[]): VinPayloadHit | null {
  const hits: VinPayloadHit[] = [];
  for (const payload of payloads) {
    const hit = extractVinFromPayload(payload);
    if (hit) hits.push(hit);
  }
  return bestHit(hits);
}

function bestHit(hits: VinPayloadHit[]): VinPayloadHit | null {
  if (!hits.length) return null;
  return (
    hits.find((hit) => hit.checkDigitOk && hit.yearCodeOk) ??
    hits.find((hit) => hit.yearCodeOk) ??
    hits[0]
  );
}

/**
 * A long barcode can contain a later 17-character slice that passes the check digit
 * by chance. Keep a check-digit match only when it starts near the first VIN-shaped window.
 */
function pickHaystackHit(compact: string): VinPayloadHit | null {
  const hits = windowsFrom(compact);
  if (!hits.length) return null;
  const firstYear = hits.find((hit) => hit.yearCodeOk);
  const verified = hits.find(
    (hit) =>
      hit.checkDigitOk &&
      hit.yearCodeOk &&
      (!firstYear || hit.index <= firstYear.index + 2),
  );
  if (verified) return toHit(verified.vin);
  const fallback = firstYear ?? hits[0];
  return fallback ? toHit(fallback.vin) : null;
}

function collectHaystacks(raw: string): string[] {
  const out = [raw];
  const urlMatch = raw.match(/https?:\/\/[^\s]+/i);
  if (urlMatch) {
    try {
      const url = new URL(urlMatch[0]);
      out.push(decodeURIComponent(url.pathname));
      out.push(decodeURIComponent(url.search));
      out.push(decodeURIComponent(url.hash));
    } catch {
      out.push(urlMatch[0]);
    }
  }
  return out;
}

function stripLeadingImportMarker(compact: string): string {
  if (compact.length === 18 && compact.startsWith("I") && isValidVinFormat(compact.slice(1))) {
    return compact.slice(1);
  }
  return compact;
}

function windowsFrom(compact: string): Array<VinPayloadHit & { index: number }> {
  if (compact.length === 17 && isValidVinFormat(compact)) {
    return [{ ...toHit(compact), index: 0 }];
  }
  if (compact.length < 17) return [];
  const hits: Array<VinPayloadHit & { index: number }> = [];
  for (let i = 0; i <= compact.length - 17; i++) {
    const slice = compact.slice(i, i + 17);
    if (isValidVinFormat(slice)) hits.push({ ...toHit(slice), index: i });
  }
  return hits;
}

function toHit(vin: string): VinPayloadHit {
  return {
    vin,
    checkDigitOk: isValidVinCheckDigit(vin),
    yearCodeOk: isValidYearCode(vin),
  };
}
