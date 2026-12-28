"use client";
/** A short burst of confetti. It does nothing for people who asked their device for less motion. */
export function confetti(colors: string[] = ["#1d5fe0", "#0a7fa8", "#f59e0b", "#e11d48", "#16a34a", "#a855f7"]) {
  if (typeof document === "undefined" || (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
  const cv = document.createElement("canvas"); cv.setAttribute("aria-hidden", "true");
  Object.assign(cv.style, { position: "fixed", inset: "0", width: "100%", height: "100%", pointerEvents: "none", zIndex: "9999" });
  const dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; document.body.appendChild(cv);
  const g = cv.getContext("2d"); if (!g) { cv.remove(); return; } g.scale(dpr, dpr);
  const ps = Array.from({ length: 110 }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 120, y: innerHeight * 0.62, vx: (Math.random() - .5) * 15, vy: -8 - Math.random() * 11, w: 6 + Math.random() * 6, h: 4 + Math.random() * 5, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: colors[Math.floor(Math.random() * colors.length)] }));
  let t0 = performance.now(), last = t0;
  const tick = (t: number) => {
    const dt = Math.min(2, (t - last) / 16.7); last = t; g.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of ps) { p.vy += 0.38 * dt; p.vx *= 0.995; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.globalAlpha = Math.max(0, 1 - (t - t0) / 2600); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore(); }
    if (t - t0 < 2600) requestAnimationFrame(tick); else cv.remove();
  };
  requestAnimationFrame(tick);
}
