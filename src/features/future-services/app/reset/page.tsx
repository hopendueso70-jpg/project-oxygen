"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PasswordInput } from "@/components/AuthForm";
import { Err, Logo } from "@/components/ui";
import { authMessage, passwordProblem } from "@/lib/authErrors";
import { isLive, supabase } from "@/lib/supabase";

export default function Reset() {
  const router = useRouter();
  const [state, setState] = useState<"checking" | "ready" | "invalid" | "done">("checking");
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!isLive) { setState("invalid"); return; }
    const c = supabase(); let alive = true;
    const { data } = c.auth.onAuthStateChange((e, s) => { if (alive && (e === "PASSWORD_RECOVERY" || (e === "SIGNED_IN" && s))) setState("ready"); });
    // A recovery link signs the visitor in; if nothing arrives the link is invalid or expired.
    const t = setTimeout(async () => { const { data: d } = await c.auth.getSession(); if (alive) setState((cur) => (cur === "checking" ? (d.session ? "ready" : "invalid") : cur)); }, 1500);
    return () => { alive = false; clearTimeout(t); data.subscription.unsubscribe(); };
  }, []);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); const f = new FormData(e.currentTarget); const p = String(f.get("password") ?? "");
    const problem = passwordProblem(p); if (problem) return setError(problem);
    if (p !== String(f.get("confirm") ?? "")) return setError("The two passwords do not match.");
    setBusy(true); const { error } = await supabase().auth.updateUser({ password: p });
    if (error) { setError(authMessage(error)); setBusy(false); return; }
    setState("done"); setTimeout(() => router.replace("/app"), 1500);
  }
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-5 px-4 py-10">
      <Logo /><h1 className="text-2xl font-semibold tracking-tight">Choose a new password</h1>
      {state === "checking" && <p className="card text-muted" role="status">Checking your reset link…</p>}
      {state === "invalid" && <><p className="card text-sm">This reset link is invalid or has expired. Request a new one.</p><Link href="/forgot" className="btn">Request a new link</Link></>}
      {state === "done" && <p className="card text-sm" role="status">Your password has been updated. Taking you to your dashboard…</p>}
      {state === "ready" && <form className="space-y-4" onSubmit={submit} noValidate>
        <PasswordInput name="password" label="New password" autoComplete="new-password" /><p className="-mt-2 text-xs text-muted">At least 8 characters, with a letter and a number.</p>
        <PasswordInput name="confirm" label="Confirm new password" autoComplete="new-password" />
        <Err msg={error} /><button className="btn w-full" disabled={busy}>{busy ? "Please wait…" : "Update password"}</button></form>}
    </main>
  );
}
