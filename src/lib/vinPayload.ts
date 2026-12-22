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

  const haystacks = collectHaystacks(raw);
  const hits: VinPayloadHit[] = [];

  for (const hay of haystacks) {
    const compact = normalizeVin(hay).replace(/[^A-Z0-9]/g, "");
    if (!compact) continue;

    const stripped = stripLeadingImportMarker(compact);
    pushWindows(stripped, hits);
    if (stripped !== compact) pushWindows(compact, hits);
  }

  if (!hits.length) return null;

  const verified = hits.find((h) => h.checkDigitOk && h.yearCodeOk);
  if (verified) return verified;
  const formatted = hits.find((h) => h.yearCodeOk) ?? hits[0];
  return formatted ?? null;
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

function pushWindows(compact: string, hits: VinPayloadHit[]) {
  if (compact.length === 17 && isValidVinFormat(compact)) {
    hits.push(toHit(compact));
    return;
  }
  if (compact.length < 17) return;
  for (let i = 0; i <= compact.length - 17; i++) {
    const slice = compact.slice(i, i + 17);
    if (isValidVinFormat(slice)) hits.push(toHit(slice));
  }
}

function toHit(vin: string): VinPayloadHit {
  return {
    vin,
    checkDigitOk: isValidVinCheckDigit(vin),
    yearCodeOk: isValidYearCode(vin),
  };
}
