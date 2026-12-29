/** Copies the VIN scanner's WebAssembly files next to its models, so nothing loads from another site. */
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public", "scan");
mkdirSync(out, { recursive: true });
for (const [from, to] of [
  ["onnxruntime-web/dist/ort-wasm-simd-threaded.wasm", "ort.wasm"],
  ["zxing-wasm/dist/reader/zxing_reader.wasm", "zxing.wasm"],
]) {
  const src = join(root, "node_modules", from);
  if (existsSync(src)) copyFileSync(src, join(out, to));
  else console.warn(`[scan] missing ${from}`);
}
