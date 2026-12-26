/** Turns a product photo into a picture with a see-through background, entirely in the browser. Nothing is uploaded anywhere. */
const MAX_CHARS = 230_000;
const load = (src: string) => new Promise<HTMLImageElement>((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error("That picture could not be read.")); i.src = src; });

export async function removeBackground(src: string, tolerance = 38): Promise<string> {
  const img = await load(src); const k = Math.min(1, 720 / Math.max(img.width, img.height)); const w = Math.max(2, Math.round(img.width * k)), h = Math.max(2, Math.round(img.height * k));
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true })!; g.drawImage(img, 0, 0, w, h);
  const im = g.getImageData(0, 0, w, h); const d = im.data;
  // the background colour is the most common colour around the edge
  const buckets = new Map<number, { n: number; r: number; g: number; b: number }>(); const edge = (x: number, y: number) => { const o = (y * w + x) * 4; if (d[o + 3] < 200) return; const key = (d[o] >> 5) * 64 + (d[o + 1] >> 5) * 8 + (d[o + 2] >> 5); const v = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 }; v.n++; v.r += d[o]; v.g += d[o + 1]; v.b += d[o + 2]; buckets.set(key, v); };
  for (let x = 0; x < w; x++) { edge(x, 0); edge(x, h - 1); } for (let y = 0; y < h; y++) { edge(0, y); edge(w - 1, y); }
  let best = { n: 0, r: 255, g: 255, b: 255 }; buckets.forEach((v) => { if (v.n > best.n) best = v; });
  if (best.n === 0) throw new Error("This picture already has a see-through background.");
  const br = best.r / best.n, bg = best.g / best.n, bb = best.b / best.n; const tol = tolerance * 3.2;
  const near = (p: number) => { const o = p * 4; if (d[o + 3] < 20) return true; return Math.hypot(d[o] - br, d[o + 1] - bg, d[o + 2] - bb) <= tol; };
  const bgMask = new Uint8Array(w * h); const st: number[] = [];
  const seed = (x: number, y: number) => { const p = y * w + x; if (!bgMask[p] && near(p)) { bgMask[p] = 1; st.push(p); } };
  for (let x = 0; x < w; x++) { seed(x, 0); seed(x, h - 1); } for (let y = 0; y < h; y++) { seed(0, y); seed(w - 1, y); }
  while (st.length) { const p = st.pop()!; const x = p % w, y = (p / w) | 0; if (x > 0) seed(x - 1, y); if (x < w - 1) seed(x + 1, y); if (y > 0) seed(x, y - 1); if (y < h - 1) seed(x, y + 1); }
  let cut = 0; for (let p = 0; p < bgMask.length; p++) cut += bgMask[p];
  const share = cut / bgMask.length; if (share < 0.04) throw new Error("The background was not found. Use a photo taken on a plain, even background, or raise the strength.");
  if (share > 0.97) throw new Error("Almost everything was removed. Lower the strength and try again.");
  // soft edge: pixels touching the removed area get partial see-through
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = y * w + x; const o = p * 4;
    if (bgMask[p]) { d[o + 3] = 0; continue; }
    const touch = (x > 0 && bgMask[p - 1]) || (x < w - 1 && bgMask[p + 1]) || (y > 0 && bgMask[p - w]) || (y < h - 1 && bgMask[p + w]); if (touch) d[o + 3] = Math.min(d[o + 3], 150);
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  g.putImageData(im, 0, 0); const pad = 4; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
  let cw = x1 - x0 + 1, ch = y1 - y0 + 1; let scale = 1; let out = "";
  for (let n = 0; n < 8; n++) { const o = document.createElement("canvas"); o.width = Math.max(2, Math.round(cw * scale)); o.height = Math.max(2, Math.round(ch * scale)); o.getContext("2d")!.drawImage(c, x0, y0, cw, ch, 0, 0, o.width, o.height); out = o.toDataURL("image/png"); if (out.length <= MAX_CHARS) return out; scale *= 0.82; }
  throw new Error("The result is still too large. Try a smaller photo.");
}
