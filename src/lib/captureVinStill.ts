/** Capture a camera still and return it as a photo file, the same kind of input an upload uses. */

const TAKE_PHOTO_TIMEOUT_MS = 2500;

type PhotoCapture = {
  takePhoto: () => Promise<Blob>;
};

function imageCaptureFor(track: MediaStreamTrack): PhotoCapture | null {
  const Ctor = (globalThis as { ImageCapture?: new (track: MediaStreamTrack) => PhotoCapture }).ImageCapture;
  if (!Ctor) return null;
  try {
    return new Ctor(track);
  } catch {
    return null;
  }
}

async function canvasJpeg(video: HTMLVideoElement): Promise<Blob> {
  if (!video.videoWidth || !video.videoHeight) throw new Error("camera_not_ready");
  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas_unavailable");
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.95));
  if (!blob) throw new Error("capture_failed");
  return blob;
}

function fileFromBlob(blob: Blob, filename: string) {
  const type = blob.type || "image/jpeg";
  const ext = type.includes("png") ? "png" : type.includes("webp") ? "webp" : "jpg";
  const name = filename.replace(/\.\w+$/, "") + `.${ext}`;
  return new File([blob], name, { type });
}

/**
 * Prefer a real camera still when the browser can take one.
 * Fall back to a full-resolution frame from the preview.
 */
export async function captureStillAsFile(
  stream: MediaStream,
  video: HTMLVideoElement,
  filename = "vin-plate.jpg",
): Promise<File> {
  const track = stream.getVideoTracks()[0];
  const capture = track ? imageCaptureFor(track) : null;
  if (capture) {
    try {
      // Some phones take several seconds or never resolve; do not leave the user waiting.
      const photo = await Promise.race([
        capture.takePhoto(),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), TAKE_PHOTO_TIMEOUT_MS)),
      ]);
      if (photo && photo.size > 800) return fileFromBlob(photo, filename);
    } catch {
      // Some phones expose ImageCapture but cannot take a still from this track.
    }
  }
  return fileFromBlob(await canvasJpeg(video), filename);
}
