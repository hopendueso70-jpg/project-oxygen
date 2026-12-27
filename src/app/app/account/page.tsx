"use client";
import { useRef, useState } from "react";
import { Head, toggleTheme } from "@/components/ui";
import { AccountPanel } from "@/components/AccountPanel";
import { AiConnect } from "@/components/AiPanel";
import { downloadBackup, restoreBackup } from "@/lib/backup";
import { store } from "@/lib/store";

export default function Settings() {
  const file = useRef<HTMLInputElement>(null); const [err, setErr] = useState("");
  const [confirm, setConfirm] = useState(false); const [msg, setMsg] = useState("");
  async function wipe() {
    if (!confirm) return setConfirm(true);
    for (const a of await store.apps()) await store.deleteApp(a.id, { keepCloud: true });
    setConfirm(false); setMsg("All applications were removed from this browser.");
  }
  return (<>
    <Head title="Settings" />
    <div className="card mb-3 text-sm"><b>Oxygen Pro</b><p className="mt-1 text-muted">See what Pro adds and your current plan. <a href="/app/pro/" className="underline">Open the Pro page</a></p></div>
    <div className="card mb-3"><b>Account</b><div className="mt-3"><AccountPanel /></div></div>
    <div className="card text-sm"><b>Your data</b><p className="mt-1 text-muted">Oxygen is free to use without an account. Your applications are saved only in this browser on this device. Download the source code of each application to keep it safe, and to move it to another device.</p></div>
    <div className="card mt-3"><b>AI assistant (your own key)</b><div className="mt-3"><AiConnect /></div></div>
    <div className="card mt-3 text-sm"><b>Backup and restore</b><p className="mt-1 text-muted">Save all your applications, pictures included, to one file. Use it to move to another phone or computer, or to recover if your browser data is cleared. Restoring adds the applications from the file and never overwrites existing ones.</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2"><button className="btn-2" onClick={async () => { setErr(""); setMsg(""); try { const n = await downloadBackup(); setMsg(`Backup saved with ${n} application${n === 1 ? "" : "s"}.`); } catch (e) { setErr((e as Error).message); } }}>Download backup</button>
        <button className="btn-2" onClick={() => file.current?.click()}>Restore from backup</button>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; setErr(""); setMsg(""); try { const r = await restoreBackup(f); setMsg(`Restored ${r.added} application${r.added === 1 ? "" : "s"}${r.skipped ? `, ${r.skipped} could not be read` : ""}.`); } catch (x) { setErr((x as Error).message); } }} /></div>
      {err && <p role="alert" className="mt-2 text-red-400">{err}</p>}</div>
    <div className="card mt-3 text-sm"><b>Install on iPhone</b><p className="text-muted">Open this site in Safari, tap Share, then Add to Home Screen.</p></div>
    <div className="mt-4 grid gap-3">
      <button className="btn-2" onClick={toggleTheme}>Switch light / dark</button>
      <button className="btn-2 !text-red-400" onClick={wipe}>{confirm ? "Tap again to remove every saved application" : "Remove all saved applications"}</button>
      {msg && <p role="status" className="text-sm text-cyan">{msg}</p>}
    </div>
  </>);
}
