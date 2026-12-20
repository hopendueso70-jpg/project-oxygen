import { useId } from "react";

function rng(seed: string) { let h = 1779033703 ^ seed.length; for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } let a = h >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hsl(hex: string) { const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  let h = 0; if (d) { h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; } return [h, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l] as const; }

/** Designed placeholder artwork. Generated from a seed, so each slot looks different and stays stable. */
export function Art({ seed, color, motif, dark }: { seed: string; color: string; motif: string; dark?: boolean }) {
  const uid = useId().replace(/:/g, ""); const R = rng(seed + motif); const [h, s] = hsl(color);
  const c1 = `hsl(${h} ${Math.min(90, s * 100 + 10)}% ${dark ? 22 : 38}%)`, c2 = `hsl(${(h + 28 + R() * 30) % 360} ${Math.min(85, s * 100)}% ${dark ? 12 : 62}%)`, c3 = `hsl(${(h + 330) % 360} 80% ${dark ? 40 : 78}%)`;
  const ink = (o: number) => `rgba(255,255,255,${o})`; const shapes: React.ReactNode[] = [];
  if (motif === "skyline") { let x = -10; while (x < 410) { const w = 24 + R() * 40, hh = 70 + R() * 150; shapes.push(<g key={x}><rect x={x} y={300 - hh} width={w} height={hh} fill={ink(0.12 + R() * 0.16)} />{Array.from({ length: Math.floor(hh / 22) }, (_, i) => <rect key={i} x={x + 5 + (i % 2) * (w / 2 - 3)} y={300 - hh + 10 + i * 20} width={w / 4} height={5} fill={ink(0.35)} />)}</g>); x += w + 4 + R() * 6; } }
  else if (motif === "shapes") { for (let i = 0; i < 9; i++) shapes.push(R() > 0.5 ? <circle key={i} cx={R() * 400} cy={R() * 300} r={20 + R() * 70} fill={ink(0.08 + R() * 0.14)} /> : <rect key={i} x={R() * 360} y={R() * 260} width={50 + R() * 100} height={50 + R() * 100} rx={18} fill={ink(0.08 + R() * 0.14)} transform={`rotate(${R() * 40 - 20} 200 150)`} />); }
  else if (motif === "arches") { for (let i = 0; i < 5; i++) { const x = 20 + i * 78, w = 60, y = 90 + R() * 60; shapes.push(<path key={i} d={`M${x} 300 V${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} V300Z`} fill={ink(0.1 + R() * 0.16)} />); } shapes.push(<circle key="s" cx={300 + R() * 60} cy={70} r={30} fill={ink(0.4)} />); }
  else if (motif === "arcs") { for (let i = 0; i < 7; i++) shapes.push(<circle key={i} cx={R() > 0.5 ? 0 : 400} cy={300} r={60 + i * 38} fill="none" stroke={ink(0.12 + R() * 0.1)} strokeWidth={14 + R() * 10} />); }
  else if (motif === "crosses") { for (let i = 0; i < 8; i++) { const x = R() * 380, y = R() * 280, z = 10 + R() * 26; shapes.push(<path key={i} d={`M${x - z / 3} ${y - z}h${z / 1.5}v${z - z / 3}h${z - z / 3}v${z / 1.5}h-${z - z / 3}v${z - z / 3}h-${z / 1.5}v-${z - z / 3}h-${z - z / 3}v-${z / 1.5}h${z - z / 3}z`} fill={ink(0.1 + R() * 0.2)} />); } }
  else if (motif === "bars") { for (let i = 0; i < 10; i++) shapes.push(<rect key={i} x={i * 42 - 10} y={40 + R() * 100} width={26} height={300} rx={13} fill={ink(0.06 + R() * 0.16)} transform={`skewX(-14)`} />); }
  else if (motif === "rays") { for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 0.9 + Math.PI * 0.05, d = 520; shapes.push(<polygon key={i} points={`200,-20 ${200 + Math.cos(a) * d - 18},${Math.sin(a) * d} ${200 + Math.cos(a) * d + 18},${Math.sin(a) * d}`} fill={ink(0.05 + R() * 0.12)} />); } }
  else { const pts = Array.from({ length: 5 }, (_, i) => [20 + i * 90 + R() * 30, 60 + R() * 180] as const); shapes.push(<polyline key="p" points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={ink(0.5)} strokeWidth={3} strokeDasharray="8 8" />, ...pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={9} fill={ink(0.8)} />)); }
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustrative artwork" style={{ width: "100%", height: "100%", display: "block" }}>
      <defs>
        <linearGradient id={`g${uid}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient>
        <radialGradient id={`r${uid}`} cx={0.2 + R() * 0.6} cy={0.2 + R() * 0.3} r="0.7"><stop offset="0" stopColor={c3} stopOpacity="0.55" /><stop offset="1" stopColor={c3} stopOpacity="0" /></radialGradient>
        <filter id={`n${uid}`}><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch" /><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .07 0" /></filter>
      </defs>
      <rect width="400" height="300" fill={`url(#g${uid})`} /><rect width="400" height="300" fill={`url(#r${uid})`} />{shapes}
      <rect width="400" height="300" filter={`url(#n${uid})`} />
    </svg>
  );
}
