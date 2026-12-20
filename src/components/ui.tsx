"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
      <img src="/icons/icon-192.png" alt="" width={30} height={30} className="rounded-lg" />
      <span>Project <span className="text-accent">Oxygen</span></span>
    </Link>
  );
}
export function useLoad<T>(fn: () => Promise<T>) {
  const [data, setData] = useState<T>(); const [error, setError] = useState("");
  const reload = useCallback(() => { fn().then(setData).catch((e) => setError(e.message)); // eslint-disable-next-line
  }, []);
  useEffect(reload, [reload]);
  return { data, error, reload };
}
export const Head = ({ title, sub }: { title: string; sub?: string }) => (
  <header className="mb-6"><h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>{sub && <p className="mt-1.5 text-muted">{sub}</p>}</header>
);
export const Err = ({ msg }: { msg: string }) => (msg ? <p role="alert" className="card border-red-500/50 text-sm text-red-400">{msg}</p> : null);
export const Loading = () => <div className="card animate-pulse text-muted" role="status">Loading…</div>;
export const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="block"><span className="mb-1.5 block text-sm text-muted">{label}</span>{children}</label>
);
export function toggleTheme() {
  const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem("oxygen.theme", next); } catch {}
}
