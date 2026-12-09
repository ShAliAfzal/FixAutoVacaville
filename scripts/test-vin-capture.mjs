/**
 * Smoke-test VIN format/check-digit, OCR candidate extraction, barcode text parsing,
 * and Tesseract OCR against a generated plate image with a real check-digit VIN.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createWorker } from "tesseract.js";
import {
  isValidVinCheckDigit,
  isValidVinFormat,
  normalizeVin,
} from "../src/lib/vin.ts";
import { extractVinCandidates } from "../src/lib/vinOcr.ts";
import { extractVinFromBarcodeText } from "../src/lib/vinBarcode.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const outDir = path.join(root, ".tmp-tools");
const platePath = path.join(outDir, "vin-plate-valid.png");

const VALID_VIN = "1HGBH41JXMN109186"; // known-good check digit
const DEMO_BAD = "7J3ZZ56T7834500003"; // current demo art (18 chars)

let failed = 0;
function assert( Cond, msg) {
  if (!Cond) {
    failed += 1;
    console.error("FAIL:", msg);
  } else {
    console.log("OK  :", msg);
  }
}

assert(isValidVinFormat(VALID_VIN), `format ok for ${VALID_VIN}`);
assert(isValidVinCheckDigit(VALID_VIN), `check digit ok for ${VALID_VIN}`);
assert(!isValidVinFormat(DEMO_BAD), `demo plate string rejected (len ${DEMO_BAD.length})`);
assert(!isValidVinCheckDigit(DEMO_BAD), "demo plate fails check digit");

const ocrNoise = `VEHICLE ID\nVIN ${VALID_VIN}\nMFD 08/21\nUSA`;
const fromText = extractVinCandidates(ocrNoise);
assert(fromText[0] === VALID_VIN, `OCR text extract → ${fromText[0] || "(none)"}`);

const fromBarcode = extractVinFromBarcodeText(`*${VALID_VIN}*`);
assert(fromBarcode === VALID_VIN, `barcode text extract → ${fromBarcode || "(none)"}`);

const padded = extractVinFromBarcodeText(`PREFIX${VALID_VIN}SUFFIX`);
assert(padded === VALID_VIN, `barcode payload embed → ${padded || "(none)"}`);

fs.mkdirSync(outDir, { recursive: true });

// Generate a simple high-contrast PNG via PowerShell System.Drawing (Windows).
const ps = `
Add-Type -AssemblyName System.Drawing
\$bmp = New-Object System.Drawing.Bitmap 1000, 320
\$g = [System.Drawing.Graphics]::FromImage(\$bmp)
\$g.Clear([System.Drawing.Color]::White)
\$g.SmoothingMode = 'None'
\$g.TextRenderingHint = 'SingleBitPerPixelGridFit'
\$black = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::Black)
\$font = New-Object System.Drawing.Font 'Arial', 48, ([System.Drawing.FontStyle]::Bold), ([System.Drawing.GraphicsUnit]::Pixel)
\$g.DrawString('${VALID_VIN}', \$font, \$black, 40, 120)
\$pen = New-Object System.Drawing.Pen ([System.Drawing.Color]::Black), 3
\$g.DrawRectangle(\$pen, 20, 20, 960, 280)
\$bmp.Save('${platePath.replace(/\\/g, "\\\\")}', [System.Drawing.Imaging.ImageFormat]::Png)
\$g.Dispose(); \$bmp.Dispose(); \$font.Dispose(); \$black.Dispose(); \$pen.Dispose()
`;
const psFile = path.join(outDir, "make-vin-plate.ps1");
fs.writeFileSync(psFile, ps, "utf8");

const { execFileSync } = await import("node:child_process");
try {
  execFileSync(
    "powershell.exe",
    ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", psFile],
    { stdio: "pipe" },
  );
  assert(fs.existsSync(platePath), "generated plate PNG exists");
} catch (err) {
  assert(false, `PNG generate failed: ${err instanceof Error ? err.message : err}`);
}

if (fs.existsSync(platePath)) {
  console.log("Running Tesseract OCR on generated plate…");
  const worker = await createWorker("eng", 1, { logger: () => undefined });
  try {
    await worker.setParameters({
      tessedit_char_whitelist: "ABCDEFGHJKLMNPRSTUVWXYZ0123456789",
      preserve_interword_spaces: "1",
    });
    const {
      data: { text, confidence },
    } = await worker.recognize(platePath);
    console.log("OCR confidence:", Math.round(confidence));
    console.log("OCR raw:", JSON.stringify(text.replace(/\s+/g, " ").trim()));
    const hits = extractVinCandidates(text);
    assert(
      hits[0] === VALID_VIN,
      `Tesseract extract → ${hits[0] || "(none)"} (want ${VALID_VIN})`,
    );
  } finally {
    await worker.terminate();
  }
}

console.log("");
if (failed) {
  console.error(`VIN capture tests: ${failed} failed`);
  process.exit(1);
}
console.log("VIN capture tests: all passed");
