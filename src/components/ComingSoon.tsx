import Link from "next/link";

export function ComingSoon({ inApp }: { inApp: boolean }) {
  return (
    <section className="card mx-auto max-w-2xl py-12 text-center sm:py-16">
      <p className="font-mono text-xs uppercase tracking-[.2em] text-cyan">Community</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Coming soon</h1>
      <p className="mx-auto mt-4 max-w-md text-muted">We are building a place for communities and creators to meet, share and collaborate. It will arrive in a future update of Oxygen.</p>
      <ul className="mx-auto mt-6 max-w-sm space-y-2 text-left text-sm text-muted">
        <li>• Create and join communities</li><li>• Discussions and messaging</li><li>• Creative profiles and portfolios</li>
      </ul>
      <p className="mt-6 text-sm text-muted">Nothing in this section is active yet, so there is nothing to register for.</p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link className="btn" href="/app/create">{inApp ? "Create an application" : "Start building"}</Link>
        <Link className="btn-2" href={inApp ? "/app" : "/"}>{inApp ? "Back to dashboard" : "Back to home"}</Link>
      </div>
    </section>
  );
}
