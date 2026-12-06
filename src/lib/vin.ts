/**
 * VIN helpers aligned with collision-estimating practice (CCC Quick Estimate, etc.).
 * A VIN is 17 characters; letters I, O, and Q are never used.
 * North American VINs also include a check digit in position 9 (ISO 3779).
 */

const VIN_FORBIDDEN = /[IOQ]/i;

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

export function normalizeVin(raw: string): string {
  return raw.replace(/[\s-]/g, "").toUpperCase();
}

export function isValidVinFormat(raw: string): boolean {
  const vin = normalizeVin(raw);
  if (vin.length !== 17) return false;
  if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)) return false;
  if (VIN_FORBIDDEN.test(vin)) return false;
  return true;
}

/** True when format is valid and North American check digit (pos 9) matches. */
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

export function vinHelpText(raw: string): string | null {
  const vin = normalizeVin(raw);
  if (!vin) return null;
  if (vin.length < 17) return `${vin.length}/17 characters. Usually on the dash near the windshield or driver door jamb.`;
  if (vin.length > 17) return "VINs are exactly 17 characters.";
  if (!isValidVinFormat(vin)) return "Check for typos. VINs never use the letters I, O, or Q.";
  return null;
}
