/** Turns a product photo into a picture with a see-through background, entirely in the browser. Nothing is uploaded anywhere.
 *  The background is grown inward from the picture edge. It only spreads while colours change slowly and it stops at any sharp edge,
 *  so pale parts of the product itself (white labels, cream paint, highlights) are kept. */
const MAX_CHARS = 230_000;
const load = (src: string) => new Promise<HTMLImageElement>((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error("That picture could not be read.")); i.src = src; });

export async function removeBackground(src: string, tolerance = 38): Promise<string> {
  const img = await load(src); const k = Math.min(1, 900 / Math.max(img.width, img.height)); const w = Math.max(2, Math.round(img.width * k)), h = Math.max(2, Math.round(img.height * k));
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true })!; g.imageSmoothingQuality = "high"; g.drawImage(img, 0, 0, w, h);
  const im = g.getImageData(0, 0, w, h); const d = im.data; const N = w * h;
  // slightly blurred copy for judging colour (kills sensor noise and jpeg blocks without softening the saved picture)
  const bl = new Float32Array(N * 3); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let r = 0, gg = 0, b = 0, n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const o = (yy * w + xx) * 4; r += d[o]; gg += d[o + 1]; b += d[o + 2]; n++; } const p = (y * w + x) * 3; bl[p] = r / n; bl[p + 1] = gg / n; bl[p + 2] = b / n; }
  const alpha0 = (p: number) => d[p * 4 + 3] < 20;
  // background colours: the commonest colours around the edge
  const buckets = new Map<number, { n: number; r: number; g: number; b: number }>(); let samples = 0;
  const edge = (x: number, y: number) => { const p = y * w + x; if (alpha0(p)) return; samples++; const key = (bl[p * 3] >> 4) * 256 + (bl[p * 3 + 1] >> 4) * 16 + (bl[p * 3 + 2] >> 4); const v = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 }; v.n++; v.r += bl[p * 3]; v.g += bl[p * 3 + 1]; v.b += bl[p * 3 + 2]; buckets.set(key, v); };
  for (let t = 0; t < 3; t++) { for (let x = 0; x < w; x++) { edge(x, t); edge(x, h - 1 - t); } for (let y = 0; y < h; y++) { edge(t, y); edge(w - 1 - t, y); } }
  if (samples === 0) throw new Error("This picture already has a see-through background.");
  const clusters = [...buckets.values()].filter((v) => v.n >= samples * 0.06).sort((a, b) => b.n - a.n).slice(0, 5).map((v) => [v.r / v.n, v.g / v.n, v.b / v.n]);
  if (!clusters.length) { const top = [...buckets.values()].sort((a, b) => b.n - a.n)[0]; clusters.push([top.r / top.n, top.g / top.n, top.b / top.n]); }
  const t = Math.max(10, Math.min(90, tolerance));
  const global = 16 + t * 1.25;       // how far from an edge colour a background pixel may be
  const step = 3 + t * 0.05;          // how much the colour may change from one pixel to the next
  const edgeStop = 3 + t * 0.04;      // a colour change steeper than this per pixel is the product's outline, not background
  const lum = (r: number, gg: number, b: number) => 0.299 * r + 0.587 * gg + 0.114 * b;
  const dist = (p: number, q: number) => Math.hypot(bl[p * 3] - bl[q * 3], bl[p * 3 + 1] - bl[q * 3 + 1], bl[p * 3 + 2] - bl[q * 3 + 2]);
  const nearBg = (p: number) => { let best = 1e9; for (const cl of clusters) { const dd = Math.hypot(bl[p * 3] - cl[0], bl[p * 3 + 1] - cl[1], bl[p * 3 + 2] - cl[2]); if (dd < best) best = dd; }
    if (best <= global) return true;
    // a soft shadow on the background: same colour direction, darker, not too dark
    const l = lum(bl[p * 3], bl[p * 3 + 1], bl[p * 3 + 2]); for (const cl of clusters) { const L = lum(cl[0], cl[1], cl[2]); if (L < 40 || l > L || l < L * 0.5) continue; const f = l / L; if (Math.hypot(bl[p * 3] - cl[0] * f, bl[p * 3 + 1] - cl[1] * f, bl[p * 3 + 2] - cl[2] * f) <= global * 0.55) return true; } return false; };
  // how sharply the colour changes at each pixel (looks two pixels either side)
  const grad = new Float32Array(N); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const p = y * w + x; let m = 0; for (let ch = 0; ch < 3; ch++) { const gx = Math.abs(bl[(p + 1) * 3 + ch] - bl[(p - 1) * 3 + ch]) / 2, gy = Math.abs(bl[(p + w) * 3 + ch] - bl[(p - w) * 3 + ch]) / 2; m += Math.max(gx, gy); } grad[p] = m / 3; }
  const farFromBg = (p: number) => { let best = 1e9; for (const cl of clusters) { const dd = Math.hypot(bl[p * 3] - cl[0], bl[p * 3 + 1] - cl[1], bl[p * 3 + 2] - cl[2]); if (dd < best) best = dd; } return best > global * 0.25; };
  // a slowly-following reference colour travels with the fill, so a soft blurry edge cannot be crept across one small step at a time
  const ref = new Float32Array(N * 3); const lim = 6 + t * 0.1;
  const bg = new Uint8Array(N); const st: number[] = [];
  const grow = (from: number, to: number) => { if (bg[to]) return; const dr = Math.hypot(bl[to * 3] - ref[from * 3], bl[to * 3 + 1] - ref[from * 3 + 1], bl[to * 3 + 2] - ref[from * 3 + 2]);
    if (alpha0(to) || (dist(from, to) <= step && dr <= lim && nearBg(to) && (grad[to] <= edgeStop || !farFromBg(to)))) { bg[to] = 1; for (let k2 = 0; k2 < 3; k2++) ref[to * 3 + k2] = 0.85 * ref[from * 3 + k2] + 0.15 * bl[to * 3 + k2]; st.push(to); } };
  const seed = (x: number, y: number) => { const p = y * w + x; if (!bg[p] && (alpha0(p) || nearBg(p))) { bg[p] = 1; ref[p * 3] = bl[p * 3]; ref[p * 3 + 1] = bl[p * 3 + 1]; ref[p * 3 + 2] = bl[p * 3 + 2]; st.push(p); } };
  for (let x = 0; x < w; x++) { seed(x, 0); seed(x, h - 1); } for (let y = 0; y < h; y++) { seed(0, y); seed(w - 1, y); }
  while (st.length) { const p = st.pop()!; const x = p % w, y = (p / w) | 0; if (x > 0) grow(p, p - 1); if (x < w - 1) grow(p, p + 1); if (y > 0) grow(p, p - w); if (y < h - 1) grow(p, p + w); }
  // keep the main product (and any big separate part of it); drop dust and specks the fill missed
  const fg = new Uint8Array(N); for (let p = 0; p < N; p++) fg[p] = bg[p] ? 0 : 1;
  const comp = new Int32Array(N); const sizes: number[] = [0]; let nc = 0;
  for (let p0 = 0; p0 < N; p0++) if (fg[p0] && !comp[p0]) { nc++; let size = 0; const s2 = [p0]; comp[p0] = nc; while (s2.length) { const p = s2.pop()!; size++; const x = p % w, y = (p / w) | 0; for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1]) if (q >= 0 && fg[q] && !comp[q]) { comp[q] = nc; s2.push(q); } } sizes.push(size); }
  const biggest = Math.max(...sizes); const keepC = sizes.map((s) => s >= biggest * 0.08);
  for (let p = 0; p < N; p++) if (fg[p] && !keepC[comp[p]]) fg[p] = 0;
  let kept = 0; for (let p = 0; p < N; p++) kept += fg[p];
  const share = 1 - kept / N; if (share < 0.04) throw new Error("The background was not found. Use a photo on a plain, even background, or raise the strength.");
  if (share > 0.97) throw new Error("Almost everything was removed. Lower the strength and try again.");
  // soft edge and colour clean-up: edge pixels take their colour from the solid pixels beside them, so no halo of old background remains
  const isEdge = new Uint8Array(N); let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = y * w + x; if (!fg[p]) continue; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    if ((x > 0 && !fg[p - 1]) || (x < w - 1 && !fg[p + 1]) || (y > 0 && !fg[p - w]) || (y < h - 1 && !fg[p + w])) isEdge[p] = 1; }
  const out = new Uint8ClampedArray(d); 
  for (let p = 0; p < N; p++) { const o = p * 4; if (!fg[p]) { out[o + 3] = 0; continue; }
    if (isEdge[p]) { let r = 0, gg = 0, b = 0, n = 0; const x = p % w, y = (p / w) | 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const q = yy * w + xx; if (fg[q] && !isEdge[q]) { r += d[q * 4]; gg += d[q * 4 + 1]; b += d[q * 4 + 2]; n++; } }
      if (n) { out[o] = r / n; out[o + 1] = gg / n; out[o + 2] = b / n; } out[o + 3] = Math.min(d[o + 3], 200); } }
  const res = new ImageData(out, w, h); g.putImageData(res, 0, 0);
  const pad = 4; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1; let scale = 1;
  for (let n = 0; n < 9; n++) { const o = document.createElement("canvas"); o.width = Math.max(2, Math.round(cw * scale)); o.height = Math.max(2, Math.round(ch * scale)); const og = o.getContext("2d")!; og.imageSmoothingQuality = "high"; og.drawImage(c, x0, y0, cw, ch, 0, 0, o.width, o.height); const url = o.toDataURL("image/png"); if (url.length <= MAX_CHARS) return url; scale *= 0.84; }
  throw new Error("The result is still too large. Try a smaller photo.");
}

/** True when the picture already has see-through areas (so it does not need its background removed). */
export async function hasTransparency(src: string): Promise<boolean> {
  const img = await load(src); const k = Math.min(1, 96 / Math.max(img.width, img.height)); const w = Math.max(2, Math.round(img.width * k)), h = Math.max(2, Math.round(img.height * k));
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true })!; g.drawImage(img, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data;
  let clear = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 200) clear++; return clear / (w * h) >= 0.02;
}
