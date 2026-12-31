/* The 3D stage: real WebGL models in one row that slides from left to right. Drag it, use the arrows, or let it drift. */
import * as THREE from "three";
import { buildBottle, buildBox, buildCutout, buildJar, buildShoe, type StageItem } from "./models";

export type StageHandle = { set: (i: number) => void; get: () => number; dispose: () => void };
/** A photo-studio environment: dark surround with soft boxes, so glass, metal and gloss pick up believable reflections. */
function studioEnv(): THREE.Scene {
  const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.MeshBasicMaterial({ color: 0x20252f, side: THREE.BackSide })));
  const box = (w: number, h: number, x: number, y: number, z: number, i: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  box(16, 11, -12, 9, 15, 7); box(7, 18, 18, 4, 3, 3.5); box(24, 7, 0, 20, -3, 4.5); box(34, 5, 0, -12, 10, 1.4); box(10, 10, 6, 6, -18, 2.2);
  return s;
}
function load(src: string): Promise<HTMLImageElement | null> {
  return new Promise((ok) => { if (!src) return ok(null); const i = new Image(); i.decoding = "async"; if (/^https?:/i.test(src)) i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
}
function shadowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!; const r = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  r.addColorStop(0, "rgba(0,0,0,.55)"); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}

export async function createStage(el: HTMLElement, items: StageItem[], opts: { start?: number; onPick?: (id: string) => void; onChange?: (i: number) => void }): Promise<StageHandle | null> {
  const probe = document.createElement("canvas"); if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) return null;
  let renderer: THREE.WebGLRenderer; try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" }); } catch { return null; }
  const imgs0 = await Promise.all(items.map((i) => load(i.image)));
  // a short list is repeated so the row always fills the width and keeps sliding round without gaps
  const reps = Math.max(1, Math.ceil(10 / items.length)); const list: StageItem[] = []; const imgs: (HTMLImageElement | null)[] = []; for (let r = 0; r < reps; r++) items.forEach((it, k) => { list.push(it); imgs.push(imgs0[k]); });
  renderer.setPixelRatio(Math.min(Math.max((window.devicePixelRatio || 1) * 1.25, 1.5), 2.5)); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12; renderer.setClearColor(0x000000, 0);
  const cv = renderer.domElement; cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;outline:none"; el.appendChild(cv);
  const scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(renderer); const envTex = pm.fromScene(studioEnv(), 0.025).texture; scene.environment = envTex;
  const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(3.5, 7, 6); scene.add(key); const rim = new THREE.DirectionalLight(0xffffff, 0.8); rim.position.set(-5, 2, -4); scene.add(rim);
  const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 100); cam.position.set(0, 0.4, 13); cam.lookAt(0, 0, 0);
  const shadowTex = shadowTexture();

  type Obj = { root: THREE.Group; model: THREE.Object3D; shadow: THREE.Mesh; cur: { yaw: number; pitch: number } };
  const objs: Obj[] = list.map((it, i) => {
    const build = it.kind === "jar" ? buildJar : it.kind === "bottle" ? buildBottle : it.kind === "box" ? buildBox : it.kind === "shoe" ? (x: StageItem) => buildShoe(x) : buildCutout;
    const model = build(it, imgs[i]); const box = new THREE.Box3().setFromObject(model); const size = box.getSize(new THREE.Vector3()); const ctr = box.getCenter(new THREE.Vector3());
    const k = 2.4 / Math.max(size.y, size.x * 0.62, 0.001); model.scale.setScalar(k); model.position.sub(ctr.multiplyScalar(k));
    const pivot = new THREE.Group(); pivot.add(model); const root = new THREE.Group(); root.add(pivot);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.4), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.75; root.add(shadow);
    model.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { const mm = m.material as THREE.Material; const t = (mm as THREE.MeshPhysicalMaterial).map; if (t) t.anisotropy = renderer.capabilities.getMaxAnisotropy(); } });
    scene.add(root); return { root, model: pivot, shadow, cur: { yaw: 0, pitch: 0 } };
  });

  let active = Math.min(Math.max(opts.start ?? 0, 0), items.length - 1); let W = 1, H = 1; let pos = active; let target: number | null = null; let vel = 0;
  let tx = 0, ty = 0, dragging = false, lastX = 0, lastT = 0, moved = 0, raf = 0, down = false, hover = false, quiet = 0, seen = true, worldW = 16; let alive = true;
  const calm = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wake = () => { if (!raf && alive && seen) raf = requestAnimationFrame(frame); };
  const size = () => { W = Math.max(el.clientWidth, 1); H = Math.max(el.clientHeight, 1); renderer.setSize(W, H, false); cam.aspect = W / H; cam.position.z = Math.max(13, 3.1 / (0.2493 * cam.aspect)); cam.updateProjectionMatrix(); worldW = 2 * Math.tan((28 / 2) * Math.PI / 180) * cam.position.z * cam.aspect; SP = Math.max(2.1, Math.min(3.2, worldW / 5.5)); wake(); };
  let last = 0; const n0 = items.length; const M = list.length; let SP = 3;
  const wrap = (v: number) => ((v % M) + M + M / 2) % M - M / 2;
  const nearest = () => ((Math.round(pos) % n0) + n0) % n0;
  function frame() {
    raf = 0; if (!alive || !seen) return; const now = performance.now(); const dt = Math.min(0.1, last ? (now - last) / 1000 : 0.016); last = now; const e2 = 1 - Math.exp(-dt * 10); let busy = false;
    const half = (M * SP) / 2;
    if (dragging) { vel = 0; }
    else if (target !== null) { const d = target - pos; pos += d * (1 - Math.exp(-dt * 7)); if (Math.abs(d) < 0.002) { pos = target; target = null; quiet = now + 2500; } else busy = true; }
    else if (Math.abs(vel) > 0.01) { pos += vel * dt; vel *= Math.exp(-dt * 3); busy = true; quiet = now + 2500; }
    else if (!calm && !hover && now > quiet) { pos -= dt * 0.16; busy = true; } // the row drifts gently from left to right while nobody is touching it
    else if (hover || now <= quiet) busy = now <= quiet && !hover;
    const act = nearest(); if (act !== active) { active = act; opts.onChange?.(active); }
    objs.forEach((o, i) => {
      const r = wrap(i - pos); const x = r * SP; const ax = Math.abs(x); const edge = Math.max(0, Math.min(1, (half - ax) / SP)); const near = Math.max(0, 1 - ax / SP);
      const sc = (0.95 + 0.1 * near) * edge * Math.min(1, SP / 3.1); const c = o.cur;
      const yawT = tx * 0.35 + Math.max(-0.5, Math.min(0.5, -x * 0.045)); const pitT = ty * 0.25; c.yaw += (yawT - c.yaw) * e2; c.pitch += (pitT - c.pitch) * e2;
      if (Math.abs(yawT - c.yaw) + Math.abs(pitT - c.pitch) > 0.002) busy = true;
      o.root.position.set(x, 0.04 + near * 0.02, -ax * 0.12 - (1 - near) * 0.35); o.root.scale.setScalar(Math.max(sc, 0.0001)); o.root.visible = sc > 0.002; o.model.rotation.set(c.pitch, c.yaw, 0);
      (o.shadow.material as THREE.MeshBasicMaterial).opacity = (0.5 + 0.2 * near) * edge;
    });
    renderer.render(scene, cam); if (busy || !calm) raf = requestAnimationFrame(frame); else last = 0;
  }
  const rect = () => cv.getBoundingClientRect();
  const onMove = (e: PointerEvent) => { const r = rect(); if (dragging) { const dx = e.clientX - lastX; const t = performance.now(); const dtp = Math.max(1, t - lastT); lastX = e.clientX; lastT = t; moved += Math.abs(dx); const u = (worldW / W / SP) * dx; pos -= u; target = null; vel = Math.max(-6, Math.min(6, -(u / dtp) * 1000)); } else if (e.pointerType === "mouse") { tx = ((e.clientX - r.left) / r.width - 0.5) * 2; ty = ((e.clientY - r.top) / r.height - 0.5) * 2; hover = true; } wake(); };
  const onLeave = (e: PointerEvent) => { if (e.pointerType === "mouse") { tx = 0; ty = 0; hover = false; quiet = performance.now() + 1200; wake(); } };
  const onDown = (e: PointerEvent) => { down = true; dragging = true; moved = 0; lastX = e.clientX; lastT = performance.now(); target = null; vel = 0; try { cv.setPointerCapture(e.pointerId); } catch {} cv.style.cursor = "grabbing"; };
  const pick = (e: PointerEvent) => {
    if (!down) return; down = false; dragging = false; cv.style.cursor = "grab"; if (moved > 6) { wake(); return; } vel = 0; const r = rect(); const m = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    const ray = new THREE.Raycaster(); ray.setFromCamera(m, cam); let best = -1, bd = Infinity;
    objs.forEach((o, i) => { if (!o.root.visible) return; const h = ray.intersectObject(o.root, true).filter((x) => x.object !== o.shadow)[0]; if (h && h.distance < bd) { bd = h.distance; best = i; } });
    if (best < 0) return; if (Math.abs(wrap(best - pos)) < 0.45) opts.onPick?.(items[best % n0].id); else target = pos + wrap(best - pos);
  };
  function set(i: number) { const n = n0; const want = ((i % n) + n) % n; const base = Math.round(pos); let d = want - (((base % n) + n) % n); if (d > n / 2) d -= n; if (d < -n / 2) d += n; target = base + d; vel = 0; wake(); }
  const onKey = (e: KeyboardEvent) => { if (e.key === "ArrowRight") { set(nearest() + 1); e.preventDefault(); } else if (e.key === "ArrowLeft") { set(nearest() - 1); e.preventDefault(); } else if (e.key === "Enter") opts.onPick?.(items[nearest()].id); };
  cv.style.cursor = "grab"; const io = typeof IntersectionObserver === "function" ? new IntersectionObserver((es) => { seen = !!es[es.length - 1]?.isIntersecting; if (seen) { last = 0; wake(); } }) : null; io?.observe(el);
  cv.addEventListener("pointermove", onMove); cv.addEventListener("pointerleave", onLeave); cv.addEventListener("pointerdown", onDown); cv.addEventListener("pointerup", pick); cv.addEventListener("pointercancel", () => { down = false; dragging = false; });
  el.addEventListener("keydown", onKey);
  const ro = new ResizeObserver(size); ro.observe(el); size(); opts.onChange?.(active);
  return {
    set, get: () => active,
    dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); io?.disconnect(); el.removeEventListener("keydown", onKey); scene.traverse((o) => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); const mm = m.material as THREE.Material | THREE.Material[] | undefined; (Array.isArray(mm) ? mm : mm ? [mm] : []).forEach((x) => { (x as THREE.MeshStandardMaterial).map?.dispose(); x.dispose(); }); }); envTex.dispose(); pm.dispose(); shadowTex.dispose(); renderer.dispose(); cv.remove(); },
  };
}
