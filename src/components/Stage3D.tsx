"use client";
import { useEffect, useRef, useState } from "react";
import type { StageItem } from "@/lib/engine/three/models";
import type { StageHandle } from "@/lib/engine/three/stage";

/** Real 3D products. Loads the 3D code only when this is shown. Turns with the pointer or a finger; never moves by itself. */
export function Stage3D({ items, onPick, onChange, onReady, fallback, label = "3D products" }: { items: StageItem[]; onPick?: (id: string) => void; onChange?: (i: number) => void; onReady?: (h: StageHandle | null) => void; fallback?: React.ReactNode; label?: string }) {
  const box = useRef<HTMLDivElement>(null); const [failed, setFailed] = useState(false);
  const cb = useRef({ onPick, onChange, onReady }); cb.current = { onPick, onChange, onReady };
  const sig = JSON.stringify(items.map((i) => [i.id, i.title, i.kind, i.color, i.accent, i.label, i.image.length, i.image.slice(-48)]));
  useEffect(() => {
    const el = box.current; if (!el) return; let dead = false; let h: StageHandle | null = null; setFailed(false);
    import("@/lib/engine/three/stage").then(async (m) => {
      const r = await m.createStage(el, items, { onPick: (id) => cb.current.onPick?.(id), onChange: (i) => cb.current.onChange?.(i) });
      if (dead) { r?.dispose(); return; } if (!r) { setFailed(true); cb.current.onReady?.(null); return; } h = r; cb.current.onReady?.(r);
    }).catch(() => { if (!dead) { setFailed(true); cb.current.onReady?.(null); } });
    return () => { dead = true; h?.dispose(); cb.current.onReady?.(null); };
  }, [sig]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={box} className="s3d" role="group" aria-roledescription="3D viewer" aria-label={`${label}. Move the pointer over it to turn the products. Use the left and right arrow keys to change product.`} tabIndex={0}>{failed && fallback}</div>;
}
