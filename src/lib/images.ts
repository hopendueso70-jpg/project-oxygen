export type Aspect = "16:9" | "4:3" | "1:1" | "3:4";

async function downscale(file: File, max: number, quality: number): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const cv = document.createElement("canvas"); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
  cv.getContext("2d")!.drawImage(bmp, 0, 0, cv.width, cv.height);
  return await new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error("Could not read that image."))), "image/jpeg", quality));
}
const toDataUrl = (b: Blob) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = () => rej(new Error("Could not read that image.")); r.readAsDataURL(b); });

/** Keeps a downscaled copy of the photo inside the application. It is saved in this browser and packaged into the downloaded source code. */
export async function uploadImage(file: File): Promise<string> {
  if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) throw new Error("Use a PNG, JPEG or WebP picture.");
  if (file.size > 25_000_000) throw new Error("That picture is too large.");
  // Shrink until the picture fits the size each saved photo is allowed (see MAX_IMAGE_CHARS in engine/config.ts).
  if (file.type === "image/png") { // keep see-through pictures see-through when they fit
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    for (const max of [900, 720, 560, 420]) {
      const k = Math.min(1, max / Math.max(bmp.width, bmp.height)); const cv = document.createElement("canvas"); cv.width = Math.max(1, Math.round(bmp.width * k)); cv.height = Math.max(1, Math.round(bmp.height * k));
      cv.getContext("2d")!.drawImage(bmp, 0, 0, cv.width, cv.height); const blob: Blob | null = await new Promise((r) => cv.toBlob(r, "image/png")); if (!blob) break;
      const url = await toDataUrl(blob); if (url.length <= 230_000) return url;
    }
  }
  let last = "";
  for (const [max, q] of [[1400, 0.8], [1200, 0.72], [1000, 0.7], [860, 0.65], [720, 0.6], [560, 0.55], [420, 0.5]] as const) {
    last = await toDataUrl(await downscale(file, max, q));
    if (last.length <= 230_000) return last;
  }
  throw new Error("That picture is too detailed to keep. Try a smaller or simpler one.");
}

/** Logos and icons keep transparency, so they are saved as PNG and shrunk until they fit the size limit. */
export async function uploadIcon(file: File): Promise<string> {
  if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) throw new Error("Use a PNG, JPEG or WebP picture.");
  if (file.size > 25_000_000) throw new Error("That picture is too large.");
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  for (const max of [640, 480, 360, 256, 160]) {
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const cv = document.createElement("canvas"); cv.width = Math.max(1, Math.round(bmp.width * k)); cv.height = Math.max(1, Math.round(bmp.height * k));
    cv.getContext("2d")!.drawImage(bmp, 0, 0, cv.width, cv.height);
    const blob: Blob | null = await new Promise((r) => cv.toBlob(r, "image/png"));
    if (!blob) throw new Error("Could not read that image.");
    const url = await toDataUrl(blob); if (url.length < 170_000) return url;
  }
  throw new Error("That picture is too detailed for a logo. Try a simpler or smaller one.");
}
