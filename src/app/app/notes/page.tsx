"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Head } from "@/components/ui";
import { useAccount } from "@/lib/cloud";
import { addNote, deleteNote, listNotes, saveNote, type Note } from "@/lib/notes";

export default function Notes() {
  const acc = useAccount(); const [notes, setNotes] = useState<Note[]>([]); const [msg, setMsg] = useState(""); const [title, setTitle] = useState(""); const [body, setBody] = useState("");
  const load = useCallback(async () => { try { setNotes(await listNotes()); setMsg(""); } catch (e) { setMsg((e as Error).message); } }, []);
  useEffect(() => { if (acc.plan.pro) load(); }, [acc.plan.pro, load]);
  if (!acc.ready) return <Head title="Notepad" sub="Loading…" />;
  if (!acc.plan.pro) return (<><Head title="Notepad" sub="Keep your ideas and favourite looks." /><div className="card text-sm"><b>The notepad is part of Pro.</b><p className="mt-1 text-muted">Sign in to a Pro account in <Link className="text-accent underline" href="/app/account">Settings</Link> to save ideas and favourite looks. They stay in your account and follow you to any device.</p></div></>);
  const ideas = notes.filter((n) => n.kind === "idea"); const presets = notes.filter((n) => n.kind === "preset");
  return (<>
    <Head title="Notepad" sub="Ideas and favourite looks, saved in your account." />
    {msg && <p role="alert" className="card mb-3 text-sm text-red-400">{msg}</p>}
    <form className="card space-y-3" onSubmit={async (e) => { e.preventDefault(); if (!title.trim()) return; try { await addNote({ kind: "idea", title, body }); setTitle(""); setBody(""); await load(); } catch (x) { setMsg((x as Error).message); } }}>
      <b>New idea</b>
      <input className="input" aria-label="Title" placeholder="Title" maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} />
      <textarea className="input min-h-24" aria-label="Note" placeholder="Write anything: a business idea, wording, a colour you liked…" maxLength={4000} value={body} onChange={(e) => setBody(e.target.value)} />
      <button className="btn w-full" disabled={!title.trim()}>Save idea</button>
    </form>
    <h3 className="mb-2 mt-6 font-semibold">Favourite looks ({presets.length})</h3>
    {presets.length === 0 ? <p className="text-sm text-muted">None yet. Open an app, go to Look and press “Save this look to my notepad”.</p> :
      <div className="grid gap-3 sm:grid-cols-2">{presets.map((n) => <div key={n.id} className="card text-sm"><b>{n.title}</b><p className="mt-1 text-muted">Apply it from any app’s Look panel.</p><button className="btn-2 mt-2" onClick={async () => { await deleteNote(n.id); load(); }}>Delete</button></div>)}</div>}
    <h3 className="mb-2 mt-6 font-semibold">Ideas ({ideas.length})</h3>
    <div className="space-y-3">{ideas.map((n) => <Idea key={n.id} n={n} reload={load} />)}{ideas.length === 0 && <p className="text-sm text-muted">No ideas saved yet.</p>}</div>
  </>);
}

function Idea({ n, reload }: { n: Note; reload: () => void }) {
  const [t, setT] = useState(n.title); const [b, setB] = useState(n.body); const [s, setS] = useState("");
  return (<div className="card space-y-2 text-sm">
    <input className="input font-semibold" aria-label="Title" maxLength={120} value={t} onChange={(e) => setT(e.target.value)} />
    <textarea className="input min-h-20" aria-label="Note" maxLength={4000} value={b} onChange={(e) => setB(e.target.value)} />
    <div className="flex gap-2"><button className="btn-2" onClick={async () => { try { await saveNote(n.id, { title: t, body: b }); setS("Saved"); } catch (x) { setS((x as Error).message); } }}>Save</button>
      <button className="btn-2" onClick={async () => { await deleteNote(n.id); reload(); }}>Delete</button><span className="self-center text-muted">{s}</span></div></div>);
}
