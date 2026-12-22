import { describe, expect, it } from "vitest";
import sharp from "sharp";
import { createWorker, PSM } from "tesseract.js";
import { exactOcrVinReads, isValidVinCheckDigit } from "@/lib/vin";

const VIN = "1M8GDM9AXKP042788";

async function printedVinPng(fontFamily: string): Promise<Buffer> {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="220">
    <rect width="100%" height="100%" fill="#ffffff"/>
    <text x="36" y="130" font-family="${fontFamily}" font-size="42" font-weight="700" fill="#000000">${VIN}</text>
  </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function readPrintedVin(image: Buffer): Promise<string[]> {
  const worker = await createWorker("eng", 1, { logger: () => undefined });
  try {
    await worker.setParameters({
      tessedit_char_whitelist: "ABCDEFGHJKLMNPRSTUVWXYZ0123456789",
      preserve_interword_spaces: "1",
      tessedit_pageseg_mode: PSM.SINGLE_LINE,
    });
    const prepared = await sharp(image).grayscale().png().toBuffer();
    const { data } = await worker.recognize(prepared);
    return exactOcrVinReads(data.text || "");
  } finally {
    await worker.terminate();
  }
}

describe("printed VIN OCR", () => {
  it("reads the same VIN in Arial and bold Courier New without changing length", async () => {
    expect(isValidVinCheckDigit(VIN)).toBe(true);
    const arial = await readPrintedVin(await printedVinPng("Arial"));
    const courier = await readPrintedVin(await printedVinPng("Courier New"));
    expect(arial).toEqual([VIN]);
    expect(courier).toEqual([VIN]);
    expect(courier[0]).toHaveLength(17);
  }, 60000);
});
