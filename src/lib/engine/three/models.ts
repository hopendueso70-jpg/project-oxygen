/* Procedural 3D product models, built from code. No model files are downloaded. */
import * as THREE from "three";

export type ModelKind = "cutout" | "jar" | "bottle" | "box" | "shoe";
export type StageItem = { id: string; title: string; kind: ModelKind; color: string; accent: string; image: string; label: string };

const mat = (o: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(o);

/** Fine paper / leather grain used as a bump map so surfaces do not look like flat plastic. */
export function grainTexture(size = 256, strength = 26): THREE.CanvasTexture {
  const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d")!; const im = g.createImageData(size, size);
  for (let i = 0; i < size * size; i++) { const v = 128 + (Math.random() - 0.5) * strength * 2; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 6); return t;
}

/** A printed label: the owner's picture if given, else a designed label with the product name. */
export function labelTexture(it: StageItem, img: HTMLImageElement | null, tall = false): THREE.CanvasTexture {
  const W = tall ? 1344 : 2048, H = tall ? 1700 : 1024; const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!;
  if (img) { const r = Math.max(W / img.width, H / img.height); const w = img.width * r, h = img.height * r; g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); g.imageSmoothingQuality = "high"; g.drawImage(img, (W - w) / 2, (H - h) / 2, w, h); }
  else {
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#fffdf8"); bg.addColorStop(1, "#f1ebdf"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.fillStyle = it.color; g.fillRect(0, 0, W, 150); g.fillRect(0, H - 150, W, 150);
    g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(0, 150, W, 5); g.fillRect(0, H - 155, W, 5);
    g.strokeStyle = it.color; g.globalAlpha = 0.55; g.lineWidth = 5; const m = 230; g.strokeRect(W / 2 - Math.min(560, W / 2 - 80), 215, Math.min(1120, W - 160), H - 430); g.globalAlpha = 1;
    g.fillStyle = "#1b1b1f"; g.textAlign = "center"; g.textBaseline = "middle";
    const words = it.title.split(" "); const size = words.length > 2 ? 150 : 190; g.font = `700 ${size}px Georgia, 'Times New Roman', serif`;
    const lines: string[] = []; let cur = ""; for (const w of words) { const t = cur ? `${cur} ${w}` : w; if (g.measureText(t).width > 980 && cur) { lines.push(cur); cur = w; } else cur = t; } lines.push(cur);
    const top = lines.slice(0, 3); top.forEach((l, n, a) => g.fillText(l, W / 2, H / 2 - 20 + (n - (a.length - 1) / 2) * (size + 14)));
    g.fillStyle = it.color; g.font = "600 56px system-ui, sans-serif"; (g as unknown as { letterSpacing: string }).letterSpacing = "10px"; g.fillText(it.label.toUpperCase().slice(0, 26), W / 2, H - 275); void m;
    g.beginPath(); g.arc(W / 2, 268, 12, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function lathe(points: [number, number][], seg = 96) { return new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), seg); }
/** A cap with fine vertical ridges. */
function knurled(r: number, h: number, ridges = 72, depth = 0.018): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(r, r, h, ridges * 2, 1, false); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const rad = Math.hypot(x, z); if (rad < r * 0.9) continue; const a = Math.atan2(z, x); const k = (Math.round(((a + Math.PI) / (Math.PI * 2)) * ridges * 2) % 2 === 0) ? 1 : 1 - depth / r; p.setX(i, x * k); p.setZ(i, z * k); }
  geo.computeVertexNormals(); return geo;
}
const glassMat = (tint: THREE.ColorRepresentation, op: number) => mat({ color: tint, roughness: 0.02, metalness: 0, transparent: true, opacity: op, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.8, ior: 1.5, specularIntensity: 1, side: THREE.DoubleSide, depthWrite: false });

export function buildJar(it: StageItem, img: HTMLImageElement | null): THREE.Group {
  const g = new THREE.Group();
  // glass wall: outer and inner surface, so the edge has real thickness
  const outer = lathe([[0, -0.62], [0.5, -0.62], [0.58, -0.58], [0.62, -0.46], [0.63, -0.3], [0.63, 0.38], [0.6, 0.5], [0.52, 0.58], [0.47, 0.62], [0.47, 0.76], [0.5, 0.78], [0.5, 0.8]]);
  const inner = lathe([[0, -0.58], [0.48, -0.58], [0.56, -0.54], [0.59, -0.42], [0.6, -0.3], [0.6, 0.38], [0.57, 0.49], [0.49, 0.56], [0.44, 0.6], [0.44, 0.78]]);
  const glass = glassMat(0xeef6ff, 0.2); g.add(new THREE.Mesh(outer, glass)); g.add(new THREE.Mesh(inner, glassMat(0xffffff, 0.1)));
  // contents with a soft surface and a glossy meniscus
  const fill = lathe([[0, -0.57], [0.47, -0.57], [0.55, -0.53], [0.58, -0.4], [0.59, -0.3], [0.59, 0.3], [0.57, 0.4], [0.5, 0.45], [0, 0.45]]);
  g.add(new THREE.Mesh(fill, mat({ color: it.color, roughness: 0.22, clearcoat: 0.9, clearcoatRoughness: 0.1, sheen: 0.6, sheenColor: new THREE.Color(it.color).lerp(new THREE.Color("#fff"), 0.5) })));
  // paper label wrapped on the glass
  const grain = grainTexture(128, 10);
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.642, 0.642, 0.74, 128, 1, true, -Math.PI * 0.64, Math.PI * 1.28), mat({ map: labelTexture(it, img), bumpMap: grain, bumpScale: 0.6, roughness: 0.55, clearcoat: 0.12, side: THREE.DoubleSide })); lab.position.y = -0.08; g.add(lab);
  // lid: bevelled top, ridged side, seal ring and a thin neck band
  const metal = (c: THREE.ColorRepresentation) => mat({ color: c, metalness: 1, roughness: 0.22, clearcoat: 0.4, envMapIntensity: 1.5 });
  const lid = new THREE.Mesh(knurled(0.53, 0.2), metal(it.accent)); lid.position.y = 0.9; g.add(lid);
  const top = new THREE.Mesh(lathe([[0, 1.005], [0.46, 1.005], [0.5, 0.99], [0.535, 0.96], [0.535, 0.9]]), metal(it.accent)); g.add(top);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.022, 14, 96), metal(it.accent)); band.rotation.x = Math.PI / 2; band.position.y = 0.78; g.add(band);
  const threads = [0.64, 0.68, 0.72].map((y) => { const t = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.014, 8, 96), glassMat(0xffffff, 0.35)); t.rotation.x = Math.PI / 2; t.position.y = y; return t; }); threads.forEach((t) => g.add(t));
  return g;
}

export function buildBottle(it: StageItem, img: HTMLImageElement | null): THREE.Group {
  const g = new THREE.Group(); const tint = new THREE.Color(it.color);
  const outer = lathe([[0, -0.92], [0.38, -0.92], [0.45, -0.88], [0.48, -0.78], [0.48, 0.12], [0.45, 0.32], [0.36, 0.52], [0.22, 0.66], [0.17, 0.74], [0.165, 1.0], [0.19, 1.02], [0.19, 1.06]]);
  g.add(new THREE.Mesh(outer, glassMat(tint.clone().lerp(new THREE.Color("#ffffff"), 0.35), 0.5)));
  g.add(new THREE.Mesh(lathe([[0, -0.86], [0.36, -0.86], [0.43, -0.82], [0.455, -0.72], [0.455, 0.1], [0.43, 0.28], [0.34, 0.46], [0.2, 0.58], [0, 0.6]]), mat({ color: tint, roughness: 0.14, clearcoat: 1, transparent: true, opacity: 0.88, envMapIntensity: 1.6 })));
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.493, 0.493, 0.72, 128, 1, true, -Math.PI * 0.62, Math.PI * 1.24), mat({ map: labelTexture(it, img), bumpMap: grainTexture(128, 10), bumpScale: 0.5, roughness: 0.5, clearcoat: 0.12, side: THREE.DoubleSide })); lab.position.y = -0.32; g.add(lab);
  const metal = mat({ color: it.accent, metalness: 1, roughness: 0.24, clearcoat: 0.4, envMapIntensity: 1.5 });
  const cap = new THREE.Mesh(knurled(0.2, 0.26, 56, 0.014), metal); cap.position.y = 1.15; g.add(cap);
  const capTop = new THREE.Mesh(lathe([[0, 1.285], [0.15, 1.285], [0.2, 1.26], [0.2, 1.2]]), metal); g.add(capTop);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.02, 12, 64), metal); ring.rotation.x = Math.PI / 2; ring.position.y = 1.02; g.add(ring);
  return g;
}

/** Rounded slab textured with the whole picture (boxes, books, bags laid flat). */
export function buildBox(it: StageItem, img: HTMLImageElement | null): THREE.Group {
  const g = new THREE.Group(); const w = 1.5, h = 1.9, r = 0.12; const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 4, curveSegments: 10 }); geo.translate(0, 0, -0.25); uvFromBounds(geo);
  const front = mat({ map: labelTexture({ ...it, title: it.title }, img, true), bumpMap: grainTexture(128, 8), bumpScale: 0.4, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.15 }); const side = mat({ color: it.color, roughness: 0.42, clearcoat: 0.4, sheen: 0.4 });
  g.add(new THREE.Mesh(geo, [front, side])); return g;
}

function uvFromBounds(geo: THREE.BufferGeometry) {
  geo.computeBoundingBox(); const b = geo.boundingBox!; const p = geo.attributes.position; const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) - b.min.x) / (b.max.x - b.min.x || 1); uv[i * 2 + 1] = (p.getY(i) - b.min.y) / (b.max.y - b.min.y || 1); }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

/** Product picture with a transparent background, traced into an outline and pushed out into a thick, bevelled 3D object. */
export function buildCutout(it: StageItem, img: HTMLImageElement | null): THREE.Group {
  const g = new THREE.Group(); if (!img) return buildBox(it, null);
  const N = 180; const k = N / Math.max(img.width, img.height); const w = Math.max(8, Math.round(img.width * k)), h = Math.max(8, Math.round(img.height * k));
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d", { willReadFrequently: true })!; x.drawImage(img, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data; const solid = (i: number, j: number) => i >= 0 && j >= 0 && i < w && j < h && d[(j * w + i) * 4 + 3] > 40;
  // pick the largest connected blob, then trace its outer edge (Moore neighbour tracing)
  const seen = new Uint8Array(w * h); let best: number[] = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (solid(i, j) && !seen[j * w + i]) { const st = [j * w + i]; const comp: number[] = []; seen[j * w + i] = 1; while (st.length) { const p = st.pop()!; comp.push(p); const pi = p % w, pj = (p / w) | 0; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = pi + di, nj = pj + dj; if (solid(ni, nj) && !seen[nj * w + ni]) { seen[nj * w + ni] = 1; st.push(nj * w + ni); } } } if (comp.length > best.length) best = comp; }
  if (best.length < 20) return buildBox(it, img);
  const inBlob = new Uint8Array(w * h); best.forEach((p) => (inBlob[p] = 1)); const sol = (i: number, j: number) => i >= 0 && j >= 0 && i < w && j < h && inBlob[j * w + i] === 1;
  let start = best.reduce((a, p) => (p < a ? p : a), best[0]); let sx = start % w, sy = (start / w) | 0;
  const dirs = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]]; const pts: [number, number][] = []; let cx = sx, cy = sy, back = 4; let guard = 0;
  do { pts.push([cx, cy]); let found = false; for (let n = 1; n <= 8; n++) { const dd = (back + n) % 8; const nx = cx + dirs[dd][0], ny = cy + dirs[dd][1]; if (sol(nx, ny)) { back = (dd + 4) % 8; cx = nx; cy = ny; found = true; break; } } if (!found) break; } while ((cx !== sx || cy !== sy) && ++guard < w * h * 2);
  const simp = dp(pts, 1.1); const sh = new THREE.Shape(); const sc = 2.4 / h; simp.forEach(([px, py], n) => { const X = (px - w / 2) * sc, Y = (h / 2 - py) * sc; n ? sh.lineTo(X, Y) : sh.moveTo(X, Y); });
  const depth = Math.min(0.34, 0.14 + (w / h) * 0.08);
  const geo = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 6, curveSegments: 8 }); geo.translate(0, 0, -depth / 2);
  geo.computeBoundingBox(); const b = geo.boundingBox!; const p = geo.attributes.position; const uv = new Float32Array(p.count * 2);
  const fw = w * sc, fh = h * sc; for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + fw / 2) / fw; uv[i * 2 + 1] = (p.getY(i) + fh / 2) / fh; } geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); void b;
  const tex = new THREE.Texture(img); tex.colorSpace = THREE.SRGBColorSpace; tex.needsUpdate = true; tex.anisotropy = 4;
  g.add(new THREE.Mesh(geo, [mat({ map: tex, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.12 }), mat({ color: new THREE.Color(it.color).lerp(new THREE.Color("#ffffff"), 0.25), roughness: 0.35, metalness: 0.15 })]));
  return g;
}
function dp(pts: [number, number][], eps: number): [number, number][] {
  if (pts.length < 4) return pts; const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const st: [number, number][] = [[0, pts.length - 1]];
  while (st.length) { const [a, b] = st.pop()!; let md = 0, mi = -1; const [x1, y1] = pts[a], [x2, y2] = pts[b]; const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
    for (let i = a + 1; i < b; i++) { const dd = Math.abs(dy * pts[i][0] - dx * pts[i][1] + x2 * y1 - y2 * x1) / L; if (dd > md) { md = dd; mi = i; } } if (md > eps && mi > 0) { keep[mi] = 1; st.push([a, mi], [mi, b]); } }
  return pts.filter((_, i) => keep[i]);
}

/* ---------------- Sneaker ---------------- */
const L = 2.8;
const lerpKeys = (keys: [number, number][], t: number) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [a, b] = [keys[i - 1], keys[i]]; const k = (t - a[0]) / (b[0] - a[0]); const e = k * k * (3 - 2 * k); return a[1] + (b[1] - a[1]) * e; } return keys[keys.length - 1][1]; };
/** top height of the upper along the shoe (0 = heel, 1 = toe) */
const hAt = (t: number) => lerpKeys([[0, 0.98], [0.08, 1.04], [0.22, 0.96], [0.36, 0.78], [0.5, 0.64], [0.66, 0.54], [0.84, 0.42], [1, 0.3]], t);
/** half width of the foot in plan view: rounded heel and toe, narrow waist */
const wAt = (t: number) => { const base = 0.5 * (1 - 0.13 * Math.exp(-Math.pow((t - 0.4) / 0.13, 2))); const a = 0.16, b = 0.26; const e = t < a ? Math.sqrt(Math.max(0, 1 - Math.pow(1 - t / a, 2))) : t > 1 - b ? Math.sqrt(Math.max(0, 1 - Math.pow((t - (1 - b)) / b, 2))) : 1; return base * (0.18 + 0.82 * e) * (t > 0.995 || t < 0.005 ? 0.3 : 1); };
const pAt = (t: number) => lerpKeys([[0, 0.7], [0.14, 0.4], [0.3, 0.32], [0.42, 0.7], [1, 0.78]], t);
/** cross-section: round on top, flat on the bottom. Returns [z, y] for angle th. */
const section = (t: number, th: number, grow: number): [number, number] => {
  const w = wAt(t) + grow, h = hAt(t) + grow * 0.6, c = Math.cos(th), sn = Math.sin(th);
  const z = w * Math.sign(c) * Math.pow(Math.abs(c), 0.72); const y = sn > 0 ? h * Math.pow(sn, pAt(t)) : 0; return [z, y - (sn <= 0 ? grow : 0)];
};
function loft(t0: number, t1: number, grow: number, steps = 60, ring = 36): THREE.BufferGeometry {
  const pos: number[] = [], idx: number[] = [];
  for (let s = 0; s <= steps; s++) { const t = t0 + (t1 - t0) * (s / steps); for (let r = 0; r < ring; r++) { const [z, y] = section(t, (r / ring) * Math.PI * 2, grow); pos.push(t * L, y, t <= 0.001 || t >= 0.999 ? 0 : z); } }
  for (let s = 0; s < steps; s++) for (let r = 0; r < ring; r++) { const a = s * ring + r, b = s * ring + ((r + 1) % ring), c = (s + 1) * ring + r, d = (s + 1) * ring + ((r + 1) % ring); idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function footprint(grow: number): THREE.Shape {
  const s = new THREE.Shape(); const n = 60; const top: [number, number][] = [], bot: [number, number][] = [];
  for (let i = 0; i <= n; i++) { const t = i / n; const w = wAt(t) + grow * (i === 0 || i === n ? 0.4 : 1); top.push([t * L, w]); bot.push([t * L, -w]); }
  s.moveTo(top[0][0] - grow, 0); top.forEach(([x, z]) => s.lineTo(x, z)); s.lineTo(L + grow, 0); bot.reverse().forEach(([x, z]) => s.lineTo(x, z)); s.closePath(); return s;
}

export function buildShoe(it: StageItem): THREE.Group {
  const g = new THREE.Group(); const main = new THREE.Color(it.color), acc = new THREE.Color(it.accent);
  const grain = grainTexture(256, 22); grain.repeat.set(10, 5);
  const leather = (c: THREE.Color) => mat({ color: c, roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.28, bumpMap: grain, bumpScale: 0.8, sheen: 0.5, sheenColor: c.clone().lerp(new THREE.Color('#fff'), 0.4) });
  g.add(new THREE.Mesh(loft(0, 1, 0), leather(main)));
  g.add(new THREE.Mesh(loft(0.84, 1, 0.014, 20), leather(acc))); g.add(new THREE.Mesh(loft(0, 0.2, 0.014, 20), leather(acc)));
  // padded collar and dark inside
  const ct = 0.215, cx = ct * L, cy = hAt(ct); const rx = 0.2 * L * 0.5 * 1.1, rz = wAt(ct) * 0.74;
  const hole = new THREE.Mesh(new THREE.CircleGeometry(1, 48), mat({ color: 0x121216, roughness: 1 })); hole.scale.set(rx, rz, 1); hole.rotation.x = -Math.PI / 2; hole.position.set(cx, cy * 0.99, 0); g.add(hole);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(1, 0.085, 16, 64), mat({ color: acc.clone().lerp(new THREE.Color("#ffffff"), 0.1), roughness: 0.7 })); collar.scale.set(rx, rz, 1); collar.rotation.x = Math.PI / 2; collar.position.set(cx, cy * 0.985, 0); g.add(collar);
  // tongue and laces
  const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.4), leather(main.clone().lerp(new THREE.Color("#fff"), 0.2))); tongue.position.set(0.4 * L, hAt(0.4) + 0.1, 0); tongue.rotation.z = 0.5; g.add(tongue);
  const lace = mat({ color: 0xf6f6f6, roughness: 0.8 });
  for (let n = 0; n < 6; n++) { const t = 0.47 + n * 0.062; const w = wAt(t) * 0.62; const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, w * 2, 4, 10), lace); b.rotation.x = Math.PI / 2; b.position.set(t * L, hAt(t) + 0.025, 0); g.add(b); }
  // side stripe, following the surface
  for (const side of [1, -1]) {
    const pts = [0.3, 0.38, 0.46, 0.54, 0.62, 0.7].map((t, i) => { const s = 0.62 - i * 0.05; const sn = Math.pow(s, 1 / pAt(t)); const cs = Math.sqrt(Math.max(0, 1 - sn * sn)); return new THREE.Vector3(t * L, hAt(t) * s, side * (wAt(t) * Math.pow(cs, 0.72) + 0.012)); });
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.035, 8), mat({ color: acc, roughness: 0.5 })));
  }

  // dotted stitching along the toe-cap and heel seams
  const stitch = (t0: number, from: number, to: number, count: number) => { const geo = new THREE.SphereGeometry(0.014, 6, 5); const m = new THREE.InstancedMesh(geo, mat({ color: 0xf2efe6, roughness: 0.8 }), count); const d = new THREE.Object3D();
    for (let i = 0; i < count; i++) { const th = from + (to - from) * (i / (count - 1)); const [z, y] = section(t0, th, 0.02); d.position.set(t0 * L, y, z); d.updateMatrix(); m.setMatrixAt(i, d.matrix); } g.add(m); };
  stitch(0.842, 0.12, Math.PI - 0.12, 26); stitch(0.198, 0.12, Math.PI - 0.12, 30);
  // metal eyelets on both sides of the lacing
  const eye = mat({ color: 0xcfcfd4, metalness: 1, roughness: 0.25 });
  for (let n = 0; n < 6; n++) for (const side of [1, -1]) { const t = 0.47 + n * 0.062; const w = wAt(t); const cs = Math.pow(0.34, 1 / 0.72); const sn = Math.sqrt(1 - cs * cs); const y = hAt(t) * Math.pow(sn, pAt(t)); const e = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.011, 8, 20), eye); e.rotation.x = Math.PI / 2; e.position.set(t * L, y + 0.006, side * w * 0.34); g.add(e); }
  // pull tab at the heel and a small label on the tongue
  const tab = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.26, 0.13), leather(acc)); tab.position.set(-0.01, hAt(0.02) * 0.9, 0); g.add(tab);
  const tag = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.012, 0.1), leather(acc)); tag.position.set(0.4 * L + 0.1, hAt(0.4) + 0.2, 0); tag.rotation.z = 0.5; g.add(tag);
  // tread lines on the outsole edge
  for (let n = 0; n < 16; n++) { const t = 0.06 + n * 0.055; const b = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.045, (wAt(t) + 0.045) * 2), mat({ color: 0x2a2a30, roughness: 0.95 })); b.position.set(t * L, -0.255, 0); g.add(b); }
  // soles: white midsole, dark outsole
  const slab = (grow: number, depth: number, y: number, color: THREE.ColorRepresentation, rough: number) => {
    const geo = new THREE.ExtrudeGeometry(footprint(grow), { depth, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 4, curveSegments: 6 }); const m = new THREE.Mesh(geo, mat({ color, roughness: rough })); m.rotation.x = -Math.PI / 2; m.position.y = y; return m;
  };
  g.add(slab(0.055, 0.2, -0.2, 0xf6f3ee, 0.5)); g.add(slab(0.04, 0.07, -0.29, 0x1d1d21, 0.9));
  const band = new THREE.Mesh(new THREE.BoxGeometry(L * 0.5, 0.03, 0.01), mat({ color: acc, roughness: 0.5 })); for (const side of [1, -1]) { const m = band.clone(); m.position.set(L * 0.47, -0.1, side * (wAt(0.47) + 0.092)); g.add(m); }
  g.position.set(-L / 2, 0.15, 0); const wrap = new THREE.Group(); wrap.add(g); wrap.rotation.y = -0.5; const outer = new THREE.Group(); outer.add(wrap); return outer;
}
