
import Link from "next/link";

const features = [
  {
    number: "01",
    title: "Smart Cost Analysis",
    description:
      "Understand your current AI spending with a detailed breakdown of every workload.",
    icon: "◈",
  },
  {
    number: "02",
    title: "Intelligent Model Routing",
    description:
      "Discover lower-cost model alternatives based on your task and quality requirements.",
    icon: "⌘",
  },
  {
    number: "03",
    title: "Savings Optimization",
    description:
      "Explore caching, batch processing and committed capacity to reduce API costs.",
    icon: "↗",
  },
];

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#080b16] text-white">
      {/* Background effects */}
      <div className="ambient-glow pointer-events-none absolute inset-0 opacity-70" />
      <div className="hero-orb -left-40 top-40 h-96 w-96 bg-blue-600/20" />
<div className="hero-orb -right-40 top-20 h-96 w-96 bg-purple-600/20" />

      {/* Navigation */}
      <nav className="relative z-10 mx-auto flex max-w-7xl items-center justify-between border-b border-white/10 px-6 py-6 lg:px-10">
        <Link href="/" className="text-2xl font-bold tracking-tight">
          Cost<span className="text-blue-400">Estimate</span>
        </Link>

        <div className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
          <a href="#features" className="transition hover:text-white">
            Features
          </a>
          <a href="#how-it-works" className="transition hover:text-white">
            How it works
          </a>
          <Link href="/results" className="transition hover:text-white">
            Dashboard
          </Link>
        </div>

        <Link
          href="/workload"
          className="btn-primary rounded-xl px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5"
        >
          Get Started <span className="ml-1">→</span>
        </Link>
      </nav>

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-24 pt-24 lg:px-10 lg:pb-32 lg:pt-32">
        <div className="mx-auto max-w-4xl text-center">
          <div className="animate-fade-up mb-8 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/[0.08] px-4 py-2 text-xs font-medium tracking-wide text-blue-300">
            <span className="h-2 w-2 animate-pulse rounded-full bg-blue-400" />
            INTELLIGENT LLM COST OPTIMIZATION
          </div>

          <h1 className="animate-fade-up text-5xl font-bold leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">
            Your AI Should Be
            <span className="gradient-text block pb-2">
              Powerful. Not Expensive.
            </span>
          </h1>

          <p className="animate-fade-up stagger-1 mx-auto mt-8 max-w-2xl text-base leading-8 text-slate-400 sm:text-lg">
            Analyze your LLM workloads, compare model costs, and uncover
            smarter ways to optimize your AI spending — all in one place.
          </p>

          <div className="animate-fade-up mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/workload"
              className="btn-primary group flex items-center gap-3 rounded-xl px-8 py-4 font-semibold text-white shadow-lg shadow-blue-950/40 transition duration-300 hover:-translate-y-1"
            >
              Start Optimizing
              <span className="transition-transform group-hover:translate-x-1">
                →
              </span>
            </Link>

            <a
              href="#features"
              className="rounded-xl border border-white/10 bg-white/[0.04] px-8 py-4 font-medium text-slate-300 backdrop-blur-xl transition hover:border-white/20 hover:bg-white/[0.08]"
            >
              Explore Features
            </a>
          </div>

          <p className="mt-6 text-xs text-slate-500">
            No complicated setup. Start with your AI workload.
          </p>
        </div>

        {/* Dashboard preview */}
        <div className="animate-fade-up stagger-2 dashboard-float mx-auto mt-20 max-w-5xl">
          <div className="glass-card relative overflow-hidden rounded-2xl p-3 shadow-2xl shadow-blue-950/30 sm:p-5">
            <div className="absolute right-0 top-0 h-48 w-48 rounded-full bg-blue-500/10 blur-[80px]" />

            <div className="relative rounded-xl border border-white/10 bg-[#0b1020]/90 p-5 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <p className="text-sm font-semibold text-white">
                    Optimization Overview
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Your AI spending at a glance
                  </p>
                </div>
                <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs text-emerald-300">
                  ● Cost insights
                </span>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <div className="metric-card rounded-xl border border-white/[0.07] bg-white/[0.03] p-5">
                  <p className="text-xs text-slate-400">Current Spend</p>
                  <p className="mt-3 text-2xl font-bold text-white sm:text-3xl">
                    $6,447
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    Estimated monthly cost
                  </p>
                </div>

                <div className="metric-cardrounded-xl border border-blue-400/20 bg-blue-400/[0.06] p-5">
                  <p className="text-xs text-blue-300">Optimized Spend</p>
                  <p className="mt-3 text-2xl font-bold text-blue-300 sm:text-3xl">
                    $444
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    After optimization
                  </p>
                </div>

                <div className="metric-card rounded-xl border border-emerald-400/20 bg-emerald-400/[0.05] p-5">
                  <p className="text-xs text-emerald-300">Potential Savings</p>
                  <p className="mt-3 text-2xl font-bold text-emerald-300 sm:text-3xl">
                    93%
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    Illustrative preview
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-white">
                    Smarter AI. Smarter spending.
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Compare models and explore optimization opportunities.
                  </p>
                </div>
                <Link
                  href="/results"
                  className="text-sm font-semibold text-blue-400 transition hover:text-blue-300"
                >
                  View Dashboard →
                </Link>
              </div>
            </div>
          </div>
          <p className="mt-3 text-center text-[11px] text-slate-600">
            Illustrative dashboard preview — not live customer data.
          </p>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="glass-card animated-border group animate-fade-up rounded-2xl p-7 transition duration-300 hover:-translate-y-2">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-blue-400">
            Built for smarter decisions
          </p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Everything you need to
            <span className="gradient-text"> optimize AI costs.</span>
          </h2>
          <p className="mt-5 leading-7 text-slate-400">
            From workload analysis to model recommendations, get a clearer
            picture of where your AI budget goes.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {features.map((feature, index) => (
            <div
              key={feature.number}
              className="glass-card group rounded-2xl p-7 transition duration-300 hover:-translate-y-2"
              style={{ animationDelay: `${index * 120}ms` }}
            >
              <div className="flex items-center justify-between">
                <span className="text-3xl text-blue-400">{feature.icon}</span>
                <span className="text-xs tracking-widest text-slate-600">
                  {feature.number}
                </span>
              </div>
              <h3 className="mt-8 text-xl font-semibold text-white">
                {feature.title}
              </h3>
              <p className="mt-4 text-sm leading-7 text-slate-400">
                {feature.description}
              </p>
              <div className="mt-7 h-px w-full bg-gradient-to-r from-blue-400/40 to-transparent" />
              <span className="mt-5 inline-block text-sm font-medium text-blue-400">
                Explore capability <span aria-hidden="true">→</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="relative z-10 mx-auto max-w-7xl px-6 py-24 lg:px-10"
      >
        <div className="glass-card rounded-3xl p-8 sm:p-12">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-blue-400">
                Simple workflow
              </p>
              <h2 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">
                Three steps to
                <span className="gradient-text"> better AI economics.</span>
              </h2>
              <p className="mt-5 leading-7 text-slate-400">
                Understand your workloads, evaluate optimization strategies,
                and make informed decisions about your model costs.
              </p>
              <Link
                href="/workload"
                className="btn-primary mt-8 inline-flex rounded-xl px-6 py-3 font-semibold text-white transition hover:-translate-y-1"
              >
                Analyze Your Workload →
              </Link>
            </div>

            <div className="space-y-7">
              {[
                ["01", "Add your workloads", "Enter workload details manually or use AI-assisted intake."],
                ["02", "Analyze your costs", "Review estimated spending and optimization opportunities."],
                ["03", "Compare alternatives", "Explore model options and potential monthly savings."],
              ].map(([number, title, description]) => (
                <div key={number} className="flex gap-5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-400/20 bg-blue-400/10 text-sm font-bold text-blue-300">
                    {number}
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-400">
                      {description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative z-10 px-6 py-24 text-center">
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-blue-400">
            Take control of your AI budget
          </p>
          <h2 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">
            Make every AI token
            <span className="gradient-text block">count.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl leading-7 text-slate-400">
            Start analyzing your workloads and discover where smarter
            optimization can make a difference.
          </p>
          <Link
            href="/workload"
            className="btn-primary mt-9 inline-flex rounded-xl px-9 py-4 font-semibold text-white transition duration-300 hover:-translate-y-1"
          >
            Get Started for Free →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-xs text-slate-500 sm:flex-row">
          <p>
© 2026 CostEstimate. Built for smarter AI economics.          </p>
          <div className="flex gap-6">
            <Link href="/workload" className="transition hover:text-white">
              Workloads
            </Link>
            <Link href="/results" className="transition hover:text-white">
              Dashboard
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
