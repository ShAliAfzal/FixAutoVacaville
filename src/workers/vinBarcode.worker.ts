/// <reference lib="webworker" />

import { prepareZXingModule, readBarcodes } from "zxing-wasm/reader";

type ScanRequest = {
  id: number;
  width: number;
  height: number;
  buffer: ArrayBuffer;
};

const FORMATS = ["Code39", "Code128", "QRCode", "DataMatrix", "PDF417"] as const;

let ready: Promise<unknown> | null = null;

function ensureModule() {
  if (!ready) {
    ready = Promise.resolve(
      prepareZXingModule({
        overrides: {
          locateFile: (path: string, prefix: string) => {
            if (path.endsWith(".wasm")) return "/wasm/zxing_reader.wasm";
            return prefix + path;
          },
        },
      }),
    );
  }
  return ready;
}

self.onmessage = async (event: MessageEvent<ScanRequest>) => {
  const { id, width, height, buffer } = event.data;
  try {
    await ensureModule();
    const imageData = new ImageData(new Uint8ClampedArray(buffer), width, height);
    const results = await readBarcodes(imageData, {
      tryHarder: true,
      formats: [...FORMATS],
      maxNumberOfSymbols: 4,
    });
    self.postMessage({
      id,
      texts: results.map((r) => r.text).filter(Boolean),
    });
  } catch (err) {
    self.postMessage({
      id,
      texts: [],
      error: err instanceof Error ? err.message : "scan_failed",
    });
  }
};
