/**
 * Shared VIN validation for forms, scanning, and OCR correction.
 * Letters I, O, and Q are never valid in a standard 17-character VIN.
 */

const VIN_CHARSET = /^[A-HJ-NPR-Z0-9]{17}$/;
const YEAR_FORBIDDEN = /[IOQUZ0]/;

const VIN_TRANSLITERATION: Record<string, number> = {
  A: 1,
  B: 2,
  C: 3,
  D: 4,
  E: 5,
  F: 6,
  G: 7,
  H: 8,
  J: 1,
  K: 2,
  L: 3,
  M: 4,
  N: 5,
  P: 7,
  R: 9,
  S: 2,
  T: 3,
  U: 4,
  V: 5,
  W: 6,
  X: 7,
  Y: 8,
  Z: 9,
  "0": 0,
  "1": 1,
  "2": 2,
  "3": 3,
  "4": 4,
  "5": 5,
  "6": 6,
  "7": 7,
  "8": 8,
  "9": 9,
};

const VIN_WEIGHTS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];

/** Year codes repeat every 30 years. Position 10 never uses I, O, Q, U, Z, or 0. */
const YEAR_CODES: Record<string, [number, number]> = {
  A: [1980, 2010],
  B: [1981, 2011],
  C: [1982, 2012],
  D: [1983, 2013],
  E: [1984, 2014],
  F: [1985, 2015],
  G: [1986, 2016],
  H: [1987, 2017],
  J: [1988, 2018],
  K: [1989, 2019],
  L: [1990, 2020],
  M: [1991, 2021],
  N: [1992, 2022],
  P: [1993, 2023],
  R: [1994, 2024],
  S: [1995, 2025],
  T: [1996, 2026],
  V: [1997, 2027],
  W: [1998, 2028],
  X: [1999, 2029],
  Y: [2000, 2030],
  "1": [2001, 2031],
  "2": [2002, 2032],
  "3": [2003, 2033],
  "4": [2004, 2034],
  "5": [2005, 2035],
  "6": [2006, 2036],
  "7": [2007, 2037],
  "8": [2008, 2038],
  "9": [2009, 2039],
};

const LOOKALIKES: Record<string, string[]> = {
  B: ["8"],
  "8": ["B"],
  S: ["5"],
  "5": ["S"],
  Z: ["2"],
  "2": ["Z"],
  G: ["6"],
  "6": ["G"],
};

export function normalizeVin(raw: string): string {
  return raw.toUpperCase().replace(/[\s\-_*·.•]/g, "");
}

export function isValidVinFormat(raw: string): boolean {
  const vin = normalizeVin(raw);
  return VIN_CHARSET.test(vin);
}

export function isValidYearCode(vin: string): boolean {
  const code = normalizeVin(vin)[9];
  if (!code) return false;
  if (YEAR_FORBIDDEN.test(code)) return false;
  return code in YEAR_CODES;
}

/** True when format is valid and the check digit (position 9) matches. Applied to every VIN. */
export function isValidVinCheckDigit(raw: string): boolean {
  const vin = normalizeVin(raw);
  if (!isValidVinFormat(vin)) return false;
  let sum = 0;
  for (let i = 0; i < 17; i++) {
    const val = VIN_TRANSLITERATION[vin[i]];
    if (val === undefined) return false;
    sum += val * VIN_WEIGHTS[i];
  }
  const remainder = sum % 11;
  const expected = remainder === 10 ? "X" : String(remainder);
  return vin[8] === expected;
}

export function expectedCheckDigit(raw: string): string | null {
  const vin = normalizeVin(raw);
  if (!isValidVinFormat(vin)) return null;
  let sum = 0;
  for (let i = 0; i < 17; i++) {
    const val = VIN_TRANSLITERATION[vin[i]];
    if (val === undefined) return null;
    sum += val * VIN_WEIGHTS[i];
  }
  const remainder = sum % 11;
  return remainder === 10 ? "X" : String(remainder);
}

/**
 * Model year from position 10.
 * For passenger cars, MPVs, and trucks of 10,000 lb GVWR or less, a digit in
 * position 7 means 1980–2009 and a letter means 2010–2039.
 */
export function decodeModelYear(
  raw: string,
  opts: { lightVehicle?: boolean } = {},
): number | null {
  const vin = normalizeVin(raw);
  if (vin.length !== 17 || !isValidYearCode(vin)) return null;
  const pair = YEAR_CODES[vin[9]];
  if (!pair) return null;
  const light = opts.lightVehicle !== false;
  if (!light) return pair[1] >= 2010 ? pair[1] : pair[0];
  const position7 = vin[6];
  const digit = position7 >= "0" && position7 <= "9";
  return digit ? pair[0] : pair[1];
}

export type VinStructure = {
  wmi: string;
  attributes: string;
  checkDigit: string;
  yearCode: string;
  plant: string;
  serial: string;
};

export function parseVinStructure(raw: string): VinStructure | null {
  const vin = normalizeVin(raw);
  if (!isValidVinFormat(vin)) return null;
  return {
    wmi: vin.slice(0, 3),
    attributes: vin.slice(3, 8),
    checkDigit: vin[8],
    yearCode: vin[9],
    plant: vin[10],
    serial: vin.slice(11, 17),
  };
}

/** Pre-1981 VINs may be shorter. Manual entry only. */
export function isPre1981ManualVin(raw: string): boolean {
  const vin = normalizeVin(raw);
  if (vin.length < 5 || vin.length > 16) return false;
  return /^[A-HJ-NPR-Z0-9]+$/.test(vin);
}

export function isAcceptableManualVin(raw: string): boolean {
  return isValidVinFormat(raw) || isPre1981ManualVin(raw);
}

export function vinHelpText(raw: string): string | null {
  const vin = normalizeVin(raw);
  if (!vin) return null;
  if (vin.length < 17) {
    return `${vin.length}/17 characters. Usually on the dash near the windshield or driver door jamb. Pre-1981 vehicles may have a shorter VIN.`;
  }
  if (vin.length > 17) return "VINs are exactly 17 characters.";
  if (!isValidVinFormat(vin)) return "Check for typos. VINs never use the letters I, O, or Q.";
  if (!isValidYearCode(vin)) return "Position 10 is not a valid model-year code.";
  if (!isValidVinCheckDigit(vin)) {
    return "The check digit does not match. Confirm the VIN before continuing.";
  }
  return null;
}

function applyMandatoryOcrFixes(raw: string): string {
  return raw.replace(/I/g, "1").replace(/[OQ]/g, "0");
}

/**
 * Read OCR text without inserting, deleting, or sliding characters.
 * A VIN is accepted only when a token, or the whole compacted string, is exactly 17 characters.
 */
export function exactOcrVinReads(text: string): string[] {
  const upper = (text || "").toUpperCase();
  const tokens = upper.split(/[^A-Z0-9]+/).filter(Boolean);
  const compact = upper.replace(/[^A-Z0-9]/g, "");
  const found = new Set<string>();

  const consider = (token: string) => {
    const cleaned = applyMandatoryOcrFixes(token);
    if (cleaned.length === 17 && isValidVinFormat(cleaned)) found.add(cleaned);
  };

  for (const token of tokens) consider(token);
  if (compact.length === 17) consider(compact);
  // Spaced printed characters are still one 17-character read when nothing was added or dropped.
  if (tokens.length > 1) consider(tokens.join(""));
  return [...found];
}

/**
 * Same-position lookalike swaps only. Never insert, delete, or shift characters.
 * If the 17-character read already passes, return that VIN alone.
 * A corrected VIN always needs user confirmation.
 */
export function ocrVinCandidates(raw: string): string[] {
  const cleaned = applyMandatoryOcrFixes(normalizeVin(raw).replace(/[^A-Z0-9]/g, ""));
  if (cleaned.length !== 17) return [];

  if (isValidVinFormat(cleaned) && isValidVinCheckDigit(cleaned) && isValidYearCode(cleaned)) {
    return [cleaned];
  }

  const indexes: number[] = [];
  for (let i = 0; i < 17; i++) {
    if (LOOKALIKES[cleaned[i]]) indexes.push(i);
  }

  const found = new Set<string>();
  const consider = (candidate: string) => {
    if (isValidVinFormat(candidate) && isValidVinCheckDigit(candidate) && isValidYearCode(candidate)) {
      found.add(candidate);
    }
  };

  const limit = Math.min(indexes.length, 8);
  const usable = indexes.slice(0, limit);
  const total = 1 << usable.length;
  for (let mask = 1; mask < total; mask++) {
    const chars = cleaned.split("");
    for (let b = 0; b < usable.length; b++) {
      if (mask & (1 << b)) {
        const idx = usable[b];
        const alt = LOOKALIKES[cleaned[idx]]?.[0];
        if (alt) chars[idx] = alt;
      }
    }
    consider(chars.join(""));
  }

  return [...found];
}

export function doubtfulIndexes(original: string, candidate: string): number[] {
  const a = normalizeVin(original);
  const b = normalizeVin(candidate);
  const out: number[] = [];
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    if (a[i] !== b[i]) out.push(i);
  }
  return out;
}
