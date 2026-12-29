/// <reference lib="webworker" />
import * as ort from "onnxruntime-web/wasm";
import { prepareZXingModule, readBarcodes } from "zxing-wasm/reader";
import { bestVinFromPayloads } from "@/lib/vinPayload";
import { readVins, type Models, type RunModel } from "@/lib/scan/ocr";
import { barcodeResult, VinVote, type ScanResult } from "@/lib/scan/vote";

/** One worker runs with role "code" and one with role "text", so slow reading never holds up barcodes. */
export type ScanRequest =
  | { type: "init"; role: "code" | "text"; base: string }
  | { type: "live" | "photo"; id: number; image: ImageData }
  | { type: "reset" };
export type ScanReply = { id: number; result: ScanResult | null; seen: string } | { ready: boolean };

let base = "/scan/";
let models: Promise<Models> | null = null;
const vote = new VinVote();
let lastCode = "";

async function bytes(name: string) {
  const res = await fetch(base + name);
  if (!res.ok) throw new Error(`${name}: ${res.status}`);
  return res.arrayBuffer();
}

function loadModels() {
  models ??= (async () => {
    const [wasm, det, rec] = await Promise.all([bytes("ort.wasm"), bytes("vin-det.onnx"), bytes("vin-rec.onnx")]);
    ort.env.wasm.wasmBinary = wasm;
    ort.env.wasm.numThreads = 1;
    const open = async (model: ArrayBuffer): Promise<RunModel> => {
      const session = await ort.InferenceSession.create(new Uint8Array(model), { executionProviders: ["wasm"] });
      return async (input, dims) => {
        const out = await session.run({ [session.inputNames[0]]: new ort.Tensor("float32", input, dims) });
        const tensor = out[session.outputNames[0]];
        return { data: tensor.data as Float32Array, dims: tensor.dims };
      };
    };
    return { detect: await open(det), read: await open(rec) };
  })();
  models.catch(() => { models = null; });
  return models;
}

async function codes(image: ImageData, photo: boolean): Promise<ScanResult | null> {
  const found = await readBarcodes(image, {
    formats: ["Code39", "Code128", "QRCode", "DataMatrix", "PDF417", "Aztec"],
    tryHarder: true,
    tryRotate: true,
    tryInvert: true,
    tryDownscale: true,
    maxNumberOfSymbols: photo ? 8 : 4,
  });
  return barcodeResult(bestVinFromPayloads(found.map((f) => f.text)));
}

self.onmessage = async ({ data }: MessageEvent<ScanRequest>) => {
  const reply = (r: ScanReply) => self.postMessage(r);
  if (data.type === "init") {
    base = data.base;
    try {
      if (data.role === "code") await prepareZXingModule({ overrides: { locateFile: () => `${base}zxing.wasm` }, fireImmediately: true });
      else await loadModels();
      reply({ ready: true });
    } catch (err) {
      console.error("[vin scan]", err);
      reply({ ready: false });
    }
    return;
  }
  if (data.type === "reset") {
    vote.reset();
    lastCode = "";
    return;
  }
  let result: ScanResult | null = null;
  let seen = "";
  try {
    if (models) {
      const live = data.type === "live";
      if (!live) vote.reset();
      const m = await models;
      let reads = await readVins(data.image, m, live ? 640 : 960);
      if (!reads.length && !live) reads = await readVins(data.image, m, 1600);
      if (reads[0]) { vote.add(reads[0]); seen = reads[0].vin; }
      result = live ? vote.live() : vote.photo();
    } else {
      result = await codes(data.image, data.type === "photo");
      // Without a valid check digit, wait for the same answer twice.
      if (result && !result.verified && data.type === "live") {
        const again = lastCode === result.vin;
        lastCode = result.vin;
        if (!again) result = null;
      }
    }
  } catch (err) {
    console.error("[vin scan]", err);
  }
  reply({ id: data.id, result, seen });
};
