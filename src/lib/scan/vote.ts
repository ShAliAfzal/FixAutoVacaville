import { VIN_CHARS, isVerifiedVin } from "./rules";
import type { VinRead } from "./ocr";

export type ScanResult = { vin: string; method: "barcode" | "text"; verified: boolean };

/**
 * One blurry frame may misread a character, but rarely the same one twice.
 * Adding up the evidence of several frames gives a steady, reliable answer.
 */
export class VinVote {
  private score: Float32Array[] = [];
  private previous = "";
  private same = 0;
  frames = 0;

  add(read: VinRead) {
    const current = this.top();
    if (current && [...current].filter((c, i) => c !== read.vin[i]).length > 6) this.reset(); // a different car
    if (!this.score.length) this.score = read.probs.map(() => new Float32Array(VIN_CHARS.length));
    read.probs.forEach((p, i) => p.forEach((v, c) => { this.score[i][c] = this.score[i][c] * 0.92 + Math.log(v + 0.01); }));
    this.same = read.vin === this.previous ? this.same + 1 : 1;
    this.previous = read.vin;
    this.frames++;
  }

  reset() {
    this.score = [];
    this.frames = this.same = 0;
    this.previous = "";
  }

  private top() {
    return this.score.map((s) => VIN_CHARS[s.indexOf(Math.max(...s))]).join("");
  }

  /** The most likely VIN whose check digit is right, when it needs at most one doubtful character changed. */
  private repaired(vin: string) {
    let best = { vin: "", cost: Infinity };
    this.score.forEach((s, i) => {
      const lead = Math.max(...s);
      s.forEach((v, c) => {
        const next = vin.slice(0, i) + VIN_CHARS[c] + vin.slice(i + 1);
        if (lead - v < best.cost && next !== vin && isVerifiedVin(next)) best = { vin: next, cost: lead - v };
      });
    });
    return best;
  }

  /** Live video: null until it is sure. */
  live(): ScanResult | null {
    if (!this.frames) return null;
    const vin = this.top();
    if (isVerifiedVin(vin)) return this.frames >= 2 ? { vin, method: "text", verified: true } : null;
    if (this.frames >= 3) {
      const fix = this.repaired(vin);
      if (fix.cost < 1.2) return { vin: fix.vin, method: "text", verified: false };
    }
    // Cars built for other markets may not use a check digit. Accept a very steady read and ask.
    if (this.same >= 6) return { vin: this.previous, method: "text", verified: false };
    return null;
  }

  /** One photo: the best answer there is. */
  photo(): ScanResult | null {
    if (!this.frames) return null;
    const vin = this.top();
    if (isVerifiedVin(vin)) return { vin, method: "text", verified: true };
    const fix = this.repaired(vin);
    return { vin: fix.cost < 2.5 ? fix.vin : vin, method: "text", verified: false };
  }
}

/** Barcodes carry their own error checks, so a VIN with a right check digit is final at once. */
export function barcodeResult(hit: { vin: string } | null): ScanResult | null {
  if (!hit) return null;
  return { vin: hit.vin, method: "barcode", verified: isVerifiedVin(hit.vin) };
}
