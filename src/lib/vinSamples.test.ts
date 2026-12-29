import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { prepareZXingModule, readBarcodes } from "zxing-wasm/reader";
import sharp from "sharp";
import { extractVinFromPayload } from "@/lib/vinPayload";

// Use the installed copy, so the test does not need the internet.
const wasm = readFileSync(path.resolve(__dirname, "../../node_modules/zxing-wasm/dist/reader/zxing_reader.wasm"));
prepareZXingModule({ overrides: { wasmBinary: wasm.buffer as ArrayBuffer } });

const dir = path.resolve(__dirname, "../../tests/fixtures/vin");

async function decodeVin(file: string): Promise<string | null> {
  const src = path.join(dir, file);
  const attempts: Buffer[] = [readFileSync(src)];
  for (const width of [1400, 1600, 1800]) {
    attempts.push(await sharp(src).resize({ width, withoutEnlargement: false }).png().toBuffer());
    for (const rot of [90, 270]) {
      attempts.push(
        await sharp(src).rotate(rot).resize({ width, withoutEnlargement: false }).png().toBuffer(),
      );
    }
  }
  for (const buf of attempts) {
    const results = await readBarcodes(buf, {
      tryHarder: true,
      formats: ["Code39", "Code128", "QRCode", "DataMatrix", "PDF417"],
      maxNumberOfSymbols: 4,
    });
    for (const result of results) {
      const hit = extractVinFromPayload(result.text);
      if (hit?.vin) return hit.vin;
    }
  }
  return null;
}

const samples = [
  ["registration.jpg", "1FTWW33P96EB84742"],
  ["windshield-glare.jpg", "1GT49WEY3PF154007"],
  ["windshield-dirty.jpg", "1GT49WEY3PF154007"],
  ["trailering.png", "1GT49WEY3PF154007"],
  ["door-label-sideways.png", "7FARW1H88KE032399"],
  ["qr.png", "1HGCM82633A004352"],
] as const;

describe("sample VIN images", () => {
  it("reads barcodes from the attached photos", async () => {
    if (!existsSync(dir)) return;
    const rows: string[] = [];
    for (const [file, expected] of samples) {
      const actual = await decodeVin(file);
      rows.push(`${file}: expected ${expected} actual ${actual ?? "NONE"}`);
      expect(actual, rows.join("\n")).toBe(expected);
    }
  }, 60000);

  it("does not invent a VIN for the stamped door-jamb photo when OCR is not run", async () => {
    if (!existsSync(path.join(dir, "door-jamb.jpg"))) return;
    const actual = await decodeVin("door-jamb.jpg");
    expect(actual).toBeNull();
  }, 30000);
});
