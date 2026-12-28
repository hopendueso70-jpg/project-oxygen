"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { categories } from "@/lib/engine/catalog";
import { categoryOfTheWeek } from "@/lib/fun";

/** Features one free category each week, and moves a soft glow behind the page title with the pointer. */
export function WeekPick() {
  const [k, setK] = useState("");
  useEffect(() => {
    setK(categoryOfTheWeek());
    const g = document.querySelector<HTMLElement>(".glow"); if (!g || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mv = (e: PointerEvent) => { g.style.transform = `translate(${(e.clientX / innerWidth - 0.5) * -40}px, ${(e.clientY / innerHeight - 0.5) * -40}px)`; };
    addEventListener("pointermove", mv); return () => removeEventListener("pointermove", mv);
  }, []);
  const c = k ? categories[k] : null; if (!c) return null;
  const prompt = `I run a ${c.name.toLowerCase()} business. I want customers to see what I offer, trust my work and contact me easily.`;
  return (
    <section className="mt-4"><Link href={`/app/create?category=${k}&prompt=${encodeURIComponent(prompt)}`} className="card lift flex items-center gap-4" style={{ borderColor: c.color }}>
      <span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-2xl text-2xl text-white" style={{ background: c.color }}>★</span>
      <span className="min-w-0 flex-1"><span className="block font-mono text-xs uppercase tracking-wider text-cyan">Template of the week</span><b className="block">{c.name}</b><span className="block text-sm text-muted">{c.tagline}</span></span>
      <span className="btn shrink-0">Try it</span></Link></section>
  );
}
