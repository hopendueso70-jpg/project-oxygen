"use client";
import { useState } from "react";
import { cloud, friendlyAuthError, useAccount } from "@/lib/cloud";
import { Field } from "./ui";

/** Optional account. Everything that is free today stays free and needs no account. */
export function AccountPanel() {
  const acc = useAccount();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState(""); const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [note, setNote] = useState("");
  if (!acc.ready) return <p className="text-sm text-muted" role="status">Checking your account…</p>;

  if (acc.session) {
    const p = acc.plan;
    return (<div className="space-y-3 text-sm">
      <p>Signed in as <b>{acc.session.user.email}</b></p>
      <p className="rounded-xl border border-line p-3">{p.pro ? <>Plan: <b className="text-cyan">Pro</b>{p.periodEnd ? <span className="text-muted"> · active until {new Date(p.periodEnd).toLocaleDateString()}</span> : null}</> : <>Plan: <b>Free</b> <span className="text-muted">· Pro opens soon. Everything you use today stays free.</span></>}</p>
      <button className="btn-2" onClick={() => cloud().auth.signOut()}>Sign out</button>
    </div>);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setNote(""); setBusy(true);
    try {
      const a = cloud().auth;
      if (mode === "up") {
        const { data, error } = await a.signUp({ email: email.trim(), password: pw });
        if (error) throw error;
        if (!data.session) setNote("Account created. Open the confirmation email we sent, then come back and sign in.");
      } else {
        const { error } = await a.signInWithPassword({ email: email.trim(), password: pw });
        if (error) throw error;
      }
    } catch (x) { setErr(friendlyAuthError((x as Error).message)); }
    setBusy(false);
  }
  return (<form onSubmit={submit} className="space-y-3 text-sm">
    <p className="text-muted">An account is optional. You only need one for Pro features. Everything free works without it.</p>
    <Field label="Email"><input type="email" required autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
    <Field label="Password"><input type="password" required minLength={8} autoComplete={mode === "up" ? "new-password" : "current-password"} className="input" value={pw} onChange={(e) => setPw(e.target.value)} /></Field>
    {err && <p role="alert" className="text-red-400">{err}</p>}{note && <p role="status" className="text-cyan">{note}</p>}
    <div className="flex flex-wrap gap-2"><button className="btn" disabled={busy}>{busy ? "Please wait…" : mode === "up" ? "Create account" : "Sign in"}</button>
      <button type="button" className="btn-2" onClick={() => { setMode(mode === "up" ? "in" : "up"); setErr(""); setNote(""); }}>{mode === "up" ? "I already have an account" : "Create an account"}</button></div>
  </form>);
}
