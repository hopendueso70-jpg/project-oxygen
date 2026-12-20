"use client";
import { useEffect, useState } from "react";
import { Head } from "@/components/ui";

const items = [
  { id: "g1", type: "Gaming", name: "Night Circuit Racing", about: "Weekly time-trial challenges for racing game fans.", tag: "racing" },
  { id: "g2", type: "Gaming", name: "Strategy Guild", about: "Turn-based tactics, match reviews and friendly ladders.", tag: "strategy" },
  { id: "g3", type: "Gaming", name: "Mobile Squad Lounge", about: "Find teammates for phone-based multiplayer games.", tag: "mobile" },
  { id: "t1", type: "Talent", name: "Sample: Illustrator", about: "Portfolio profile showing character art and book covers.", tag: "art design" },
  { id: "t2", type: "Talent", name: "Sample: Music producer", about: "Beats, mixing and collaboration requests.", tag: "music audio" },
  { id: "t3", type: "Talent", name: "Sample: App designer", about: "Interface case studies for small businesses.", tag: "design product" },
];
export default function Network() {
  const [tab, setTab] = useState("All"); const [q, setQ] = useState(""); const [open, setOpen] = useState(""); const [mine, setMine] = useState<string[]>([]);
  useEffect(() => { try { setMine(JSON.parse(localStorage.getItem("oxygen.network") ?? "[]")); } catch {} }, []);
  function toggle(id: string) { const n = mine.includes(id) ? mine.filter((x) => x !== id) : [...mine, id]; setMine(n); try { localStorage.setItem("oxygen.network", JSON.stringify(n)); } catch {} }
  const list = items.filter((i) => (tab === "All" || i.type === tab) && `${i.name} ${i.about} ${i.tag}`.toLowerCase().includes(q.toLowerCase()));
  return (<>
    <Head title="Oxygen Network" sub="Discover communities and creative talent." />
    <p className="card mb-4 border-cyan/40 text-sm"><b>Sample content.</b> These communities and profiles are illustrations. Joining and following are saved only on this device.</p>
    <input className="input mb-3" type="search" aria-label="Search the network" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
    <div className="mb-4 flex gap-2">{["All", "Gaming", "Talent"].map((t) => <button key={t} className={`chip ${tab === t ? "chip-on" : ""}`} onClick={() => setTab(t)}>{t}</button>)}</div>
    {!list.length && <p className="card text-muted">No matches.</p>}
    <ul className="grid gap-3 sm:grid-cols-2">{list.map((i) => { const on = mine.includes(i.id); return (
      <li key={i.id} className="card"><span className="font-mono text-xs uppercase text-cyan">{i.type} · sample</span><h2 className="mt-1 font-semibold">{i.name}</h2>
        {open === i.id && <p className="mt-2 text-sm text-muted">{i.about}</p>}
        <div className="mt-3 flex gap-2"><button className={`${on ? "btn-2" : "btn"} flex-1`} aria-pressed={on} onClick={() => toggle(i.id)}>{i.type === "Gaming" ? (on ? "Joined ✓" : "Join") : (on ? "Following ✓" : "Follow")}</button><button className="btn-2 flex-1" aria-expanded={open === i.id} onClick={() => setOpen(open === i.id ? "" : i.id)}>{open === i.id ? "Hide" : "Details"}</button></div></li>); })}</ul>
  </>);
}
