/* The 3D stage: real WebGL models that turn with the pointer. Nothing moves on its own. */
import * as THREE from "three";
import { buildBottle, buildBox, buildCutout, buildJar, buildShoe, type StageItem } from "./models";

export type StageHandle = { set: (i: number) => void; get: () => number; dispose: () => void };
type Slot = { x: number; z: number; s: number; y: number };
const slotsFor = (n: number, wide: boolean): Slot[] => {
  const sp = wide ? 3.3 : 2.2; const out: Slot[] = [{ x: 0, z: 0, s: 1.12, y: 0 }];
  const order = [1, -1, 2, -2]; for (let k = 1; k < n; k++) { const side = order[k - 1]; const m = Math.abs(side); out.push({ x: Math.sign(side) * sp * (m === 1 ? 1 : 1.5), z: -1.8 - m * 0.9, s: m === 1 ? 0.92 : 0.74, y: m === 1 ? 0.05 : 0.18 }); }
  return out;
};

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
  const imgs = await Promise.all(items.map((i) => load(i.image)));
  renderer.setPixelRatio(Math.min(Math.max((window.devicePixelRatio || 1) * 1.25, 1.5), 2.5)); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12; renderer.setClearColor(0x000000, 0);
  const cv = renderer.domElement; cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;outline:none"; el.appendChild(cv);
  const scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(renderer); const envTex = pm.fromScene(studioEnv(), 0.025).texture; scene.environment = envTex;
  const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(3.5, 7, 6); scene.add(key); const rim = new THREE.DirectionalLight(0xffffff, 0.8); rim.position.set(-5, 2, -4); scene.add(rim);
  const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 100); cam.position.set(0, 0.4, 13); cam.lookAt(0, 0, 0);
  const shadowTex = shadowTexture();

  type Obj = { root: THREE.Group; model: THREE.Object3D; shadow: THREE.Mesh; cur: Slot & { yaw: number; pitch: number } };
  const objs: Obj[] = items.map((it, i) => {
    const build = it.kind === "jar" ? buildJar : it.kind === "bottle" ? buildBottle : it.kind === "box" ? buildBox : it.kind === "shoe" ? (x: StageItem) => buildShoe(x) : buildCutout;
    const model = build(it, imgs[i]); const box = new THREE.Box3().setFromObject(model); const size = box.getSize(new THREE.Vector3()); const ctr = box.getCenter(new THREE.Vector3());
    const k = 2.4 / Math.max(size.y, size.x * 0.62, 0.001); model.scale.setScalar(k); model.position.sub(ctr.multiplyScalar(k));
    const pivot = new THREE.Group(); pivot.add(model); const root = new THREE.Group(); root.add(pivot);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.4), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.75; root.add(shadow);
    model.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { const mm = m.material as THREE.Material; const t = (mm as THREE.MeshPhysicalMaterial).map; if (t) t.anisotropy = renderer.capabilities.getMaxAnisotropy(); } });
    scene.add(root); return { root, model: pivot, shadow, cur: { x: 0, z: -4, s: 0.2, y: 0, yaw: 0, pitch: 0 } };
  });

  let active = Math.min(Math.max(opts.start ?? 0, 0), items.length - 1); let wide = true; let W = 1, H = 1;
  let tx = 0, ty = 0, dragYaw = 0, dragging = false, lastX = 0, moved = 0, raf = 0, down = false; let alive = true;
  const wake = () => { if (!raf && alive) raf = requestAnimationFrame(frame); };
  const size = () => { W = Math.max(el.clientWidth, 1); H = Math.max(el.clientHeight, 1); renderer.setSize(W, H, false); cam.aspect = W / H; wide = W / H > 1.15; cam.position.z = Math.max(13, 3.1 / (0.2493 * cam.aspect)); cam.updateProjectionMatrix(); wake(); };
  let last = 0;
  function frame() {
    raf = 0; if (!alive) return; const now = performance.now(); const dt = Math.min(0.1, last ? (now - last) / 1000 : 0.016); last = now; const e = 1 - Math.exp(-dt * 8), e2 = 1 - Math.exp(-dt * 10); let busy = false; const sl = slotsFor(items.length, wide);
    objs.forEach((o, i) => {
      const n = items.length; const k = (i - active + n) % n; const rank = k <= n / 2 ? k : k - n; const s = sl[rank === 0 ? 0 : rank > 0 ? rank * 2 - 1 : -rank * 2] ?? sl[0];
      const c = o.cur; c.x += (s.x - c.x) * e; c.z += (s.z - c.z) * e; c.s += (s.s - c.s) * e; c.y += (s.y - c.y) * e;
      const yawT = (rank === 0 ? tx * 0.9 + dragYaw : tx * 0.35 + dragYaw * 0.4) + (rank === 0 ? 0 : -Math.sign(rank) * 0.5); const pitT = ty * 0.35; c.yaw += (yawT - c.yaw) * e2; c.pitch += (pitT - c.pitch) * e2;
      if (Math.abs(s.x - c.x) + Math.abs(s.s - c.s) + Math.abs(yawT - c.yaw) + Math.abs(pitT - c.pitch) > 0.002) busy = true;
      o.root.position.set(c.x, c.y, c.z); o.root.scale.setScalar(c.s); o.model.rotation.set(c.pitch, c.yaw, 0);
      (o.shadow.material as THREE.MeshBasicMaterial).opacity = rank === 0 ? 0.8 : 0.55;
    });
    renderer.render(scene, cam); if (busy) raf = requestAnimationFrame(frame); else last = 0;
  }
  const rect = () => cv.getBoundingClientRect();
  const onMove = (e: PointerEvent) => { const r = rect(); if (dragging) { const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx); dragYaw += dx * 0.012; } else if (e.pointerType === "mouse") { tx = ((e.clientX - r.left) / r.width - 0.5) * 2; ty = ((e.clientY - r.top) / r.height - 0.5) * 2; } wake(); };
  const onLeave = (e: PointerEvent) => { if (e.pointerType === "mouse") { tx = 0; ty = 0; wake(); } };
  const onDown = (e: PointerEvent) => { down = true; moved = 0; lastX = e.clientX; if (e.pointerType !== "mouse") { dragging = true; try { cv.setPointerCapture(e.pointerId); } catch {} } };
  const pick = (e: PointerEvent) => {
    if (!down) return; down = false; dragging = false; if (moved > 6) return; const r = rect(); const m = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    const ray = new THREE.Raycaster(); ray.setFromCamera(m, cam); let best = -1, bd = Infinity;
    objs.forEach((o, i) => { const h = ray.intersectObject(o.root, true).filter((x) => x.object !== o.shadow)[0]; if (h && h.distance < bd) { bd = h.distance; best = i; } });
    if (best < 0) return; if (best === active) opts.onPick?.(items[best].id); else set(best);
  };
  function set(i: number) { const n = items.length; active = ((i % n) + n) % n; dragYaw = 0; opts.onChange?.(active); wake(); }
  const onKey = (e: KeyboardEvent) => { if (e.key === "ArrowRight") { set(active + 1); e.preventDefault(); } else if (e.key === "ArrowLeft") { set(active - 1); e.preventDefault(); } else if (e.key === "Enter") opts.onPick?.(items[active].id); };
  cv.addEventListener("pointermove", onMove); cv.addEventListener("pointerleave", onLeave); cv.addEventListener("pointerdown", onDown); cv.addEventListener("pointerup", pick); cv.addEventListener("pointercancel", () => { down = false; dragging = false; });
  el.addEventListener("keydown", onKey);
  const ro = new ResizeObserver(size); ro.observe(el); size(); opts.onChange?.(active);
  return {
    set, get: () => active,
    dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); el.removeEventListener("keydown", onKey); scene.traverse((o) => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); const mm = m.material as THREE.Material | THREE.Material[] | undefined; (Array.isArray(mm) ? mm : mm ? [mm] : []).forEach((x) => { (x as THREE.MeshStandardMaterial).map?.dispose(); x.dispose(); }); }); envTex.dispose(); pm.dispose(); shadowTex.dispose(); renderer.dispose(); cv.remove(); },
  };
}
