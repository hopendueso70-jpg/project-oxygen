"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Editor } from "@/components/Editor";
import { InlinePreview } from "@/components/InlinePreview";
import { useAccount } from "@/lib/cloud";
import { Err, Head, Loading, useLoad } from "@/components/ui";
import { whyInvalid, type AppConfig } from "@/lib/engine/config";
import { store, type App } from "@/lib/store";

function Form({ app }: { app: App }) {
  const router = useRouter(); const q = useSearchParams();
  const [c, setC] = useState<AppConfig>(app.config);
  const [tab, setTab] = useState(q.get("view") === "preview" ? "preview" : "edit");
  const [msg, setMsg] = useState(""); const [error, setError] = useState(""); const [busy, setBusy] = useState(false); const [confirming, setConfirming] = useState(false);
  const [auto, setAuto] = useState(""); const isPro = useAccount().plan.pro;
  const dirty = useRef(false); const latest = useRef(c); latest.current = c;
  // Autosave: every change is stored in this browser a moment after you stop typing.
  useEffect(() => {
    if (!dirty.current) return;
    const t = setTimeout(async () => {
      const why = whyInvalid(latest.current);
      if (why) { setAuto(`Not saved yet: ${why}`); return; }
      try { await store.saveApp(app.id, latest.current); dirty.current = false; setAuto("All changes saved in this browser"); } catch (e) { setAuto(`Not saved: ${(e as Error).message}`); }
    }, 700);
    return () => clearTimeout(t);
  }, [c, app.id]);
  // Leaving the page right after an edit still keeps the edit.
  useEffect(() => () => { if (dirty.current && !whyInvalid(latest.current)) store.saveApp(app.id, latest.current).catch(() => {}); }, [app.id]);
  async function run(fn: () => Promise<void>) { setBusy(true); setError(""); setMsg(""); try { await fn(); } catch (e) { setError((e as Error).message); } setBusy(false); }
  return (<>
    <Head title={c.businessName || "Untitled"} sub={app.liveUrl ? "Live website address saved" : "In progress"} />
    <div className="mb-4 flex gap-2">{["edit", "preview"].map((t) => <button key={t} className={`chip capitalize ${tab === t ? "chip-on" : ""}`} onClick={() => setTab(t)}>{t}</button>)}</div>
    <div hidden={tab !== "edit"}><Editor value={c} onChange={(v) => { dirty.current = true; setAuto("Saving…"); setC(v); setMsg(""); }} /></div>{tab === "preview" && <InlinePreview config={c} isPro={isPro} onChange={(v) => { dirty.current = true; setAuto("Saving…"); setC(v); setMsg(""); }} />}
    <div className="card mt-4"><b>Finished editing?</b><p className="mt-1 text-sm text-muted">Download your complete source code and follow the steps to put your website online with GitHub and Netlify.</p>
      <button className="btn mt-3 w-full sm:w-auto" disabled={busy} onClick={() => run(async () => { { const why = whyInvalid(c); if (why) throw new Error(why); } await store.saveApp(app.id, c); dirty.current = false; router.push(`/app/finish?id=${app.id}`); })}>Save and finish →</button></div>
    <div className="mt-4 space-y-3">
      {auto && <p role="status" className={`text-sm ${auto.startsWith("Not") ? "text-red-400" : "text-muted"}`}>{auto}</p>}<Err msg={error} />{msg && <p role="status" className="text-sm text-cyan">{msg}</p>}
      <button className="btn w-full" disabled={busy} onClick={() => run(async () => { { const why = whyInvalid(c); if (why) throw new Error(why); } await store.saveApp(app.id, c); dirty.current = false; setAuto("All changes saved in this browser"); setMsg("Saved."); })}>Save changes</button>
      <button className="btn-2 w-full !text-red-400" disabled={busy} onClick={() => confirming ? run(async () => { await store.deleteApp(app.id); router.push("/app/applications"); }) : setConfirming(true)}>{confirming ? "Tap again to delete permanently" : "Delete application"}</button>
    </div>
  </>);
}
function Load() {
  const id = useSearchParams().get("id"); const { data, error } = useLoad(() => store.apps());
  if (error) return <Err msg={error} />; if (!data) return <Loading />;
  const app = data.find((a) => a.id === id);
  return app ? <Form key={app.id} app={app} /> : <div className="card">Application not found. <Link className="text-accent underline" href="/app/applications">Back to my applications</Link></div>;
}
export default function Edit() { return <Suspense fallback={<Loading />}><Load /></Suspense>; }
