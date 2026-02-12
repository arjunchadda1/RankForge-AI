import type { PropsWithChildren } from "react";

interface PageShellProps extends PropsWithChildren {
  title: string;
  subtitle?: string;
}

export function PageShell({ title, subtitle, children }: PageShellProps) {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-slate-600">{subtitle}</p> : null}
      </header>
      {children}
    </section>
  );
}
