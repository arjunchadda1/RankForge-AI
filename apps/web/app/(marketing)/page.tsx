import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-slate-100">
      <section className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-24 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">RankForge AI</p>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Build SEO-winning content workflows with AI and automation
        </h1>
        <p className="mx-auto max-w-3xl text-base text-slate-600 sm:text-lg">
          Multi-tenant SaaS for keyword research, SERP analysis, AI briefs, article generation, and content scoring with usage
          enforcement.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/register" className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
            Start free trial
          </Link>
          <Link href="/login" className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white">
            Sign in
          </Link>
        </div>
      </section>
    </div>
  );
}
