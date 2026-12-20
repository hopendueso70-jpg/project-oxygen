"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { authMessage, passwordProblem } from "@/lib/authErrors";
import { store } from "@/lib/store";
import { isLive, isLocalPreview, needsSetup, supabase } from "@/lib/supabase";
import { Err, Field, Logo } from "./ui";

export function PasswordInput({ name, label, autoComplete, value, onChange }: { name: string; label: string; autoComplete: string; value?: string; onChange?: (v: string) => void }) {
  const [show, setShow] = useState(false); const id = useId();
  return <div><label htmlFor={id} className="mb-1.5 block text-sm text-muted">{label}</label><div className="relative">
    <input id={id} name={name} type={show ? "text" : "password"} required autoComplete={autoComplete} className="input pr-20" value={value} onChange={onChange ? (e) => onChange(e.target.value) : undefined} />
    <button type="button" className="absolute inset-y-0 right-1 min-w-16 px-3 text-sm text-accent" aria-pressed={show} aria-label={show ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`} onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>
  </div></div>;
}

export function AuthForm({ mode }: { mode: "login" | "signup" | "forgot" }) {
  const router = useRouter(); const signup = mode === "signup", forgot = mode === "forgot";
  const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [note, setNote] = useState("");
  const [pw, setPw] = useState("");
  useEffect(() => { store.user().then((u) => u && router.replace("/app")).catch(() => {}); }, [router]);

  if (needsSetup) return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-5 px-4 py-10"><Logo />
      <h1 className="text-2xl font-semibold tracking-tight">Sign-in is not available yet</h1>
      <p className="card text-sm text-muted">This installation is not connected to its account service, so nobody can register or sign in. The site owner needs to add the Supabase connection settings (see the README) and redeploy.</p>
      <Link href="/" className="text-accent underline">Back to home</Link></main>);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); setNote("");
    const f = new FormData(e.currentTarget); const v = (k: string) => String(f.get(k) ?? "").trim(); const password = String(f.get("password") ?? "");
    if (forgot) {
      if (!v("email")) return setError("Enter your email address.");
      setBusy(true);
      if (isLive) { const { error } = await supabase().auth.resetPasswordForEmail(v("email"), { redirectTo: `${location.origin}/reset` }); if (error) { setError(authMessage(error)); setBusy(false); return; } }
      setNote("If an account exists for that email, a reset link is on its way. Check your inbox and spam folder."); setBusy(false); return;
    }
    if (signup) {
      if (v("name").length < 2) return setError("Enter your name.");
      const problem = passwordProblem(password); if (problem) return setError(problem);
      if (password !== String(f.get("confirm") ?? "")) return setError("The two passwords do not match.");
    } else if (!password) return setError("Enter your password.");
    setBusy(true);
    try {
      if (signup) { if ((await store.signUp(v("name"), v("email"), password)) === "confirm") { setNote("Almost there. We sent a confirmation link to your email. Open it, then sign in."); setBusy(false); return; } }
      else await store.signIn(v("email"), password);
      router.replace("/app");
    } catch (err) { setError((err as Error).message); setBusy(false); }
  }
  const title = forgot ? "Reset your password" : signup ? "Create your account" : "Welcome back";
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-4 py-10">
      <Logo />
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      {forgot && <p className="text-muted">Enter your email and we will send you a link to choose a new password.</p>}
      {isLocalPreview && <p className="card border-cyan/40 text-sm"><b>Review copy.</b> Accounts created here exist only in this browser.</p>}
      <form onSubmit={submit} className="space-y-4" noValidate>
        {signup && <Field label="Full name"><input name="name" required maxLength={120} autoComplete="name" className="input" /></Field>}
        <Field label="Email"><input name="email" type="email" required autoComplete="email" inputMode="email" className="input" /></Field>
        {!forgot && <PasswordInput name="password" label="Password" autoComplete={signup ? "new-password" : "current-password"} value={signup ? pw : undefined} onChange={signup ? setPw : undefined} />}
        {signup && <><p className="-mt-2 text-xs text-muted">At least 8 characters, with a letter and a number.</p><PasswordInput name="confirm" label="Confirm password" autoComplete="new-password" /></>}
        <Err msg={error} />{note && <p role="status" className="card text-sm">{note}</p>}
        <button disabled={busy} className="btn w-full">{busy ? "Please wait…" : forgot ? "Send reset link" : signup ? "Create account" : "Sign in"}</button>
        {!signup && !forgot && <Link href="/forgot" className="flex min-h-11 items-center text-sm text-accent">Forgot password?</Link>}
      </form>
      <p className="text-sm text-muted">{signup ? "Already registered? " : forgot ? "Remembered it? " : "New here? "}<Link className="text-accent underline" href={signup || forgot ? "/login" : "/signup"}>{signup || forgot ? "Sign in" : "Create an account"}</Link></p>
    </main>
  );
}
