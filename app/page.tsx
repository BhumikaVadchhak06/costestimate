
export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <nav className="flex items-center justify-between border-b border-slate-800 px-8 py-5">
        <h1 className="text-2xl font-bold">
          Cost<span className="text-blue-400">Estimate</span>
        </h1>

        <button className="rounded-lg bg-blue-600 px-5 py-2 hover:bg-blue-700">
          Get Started
        </button>
      </nav>

      <section className="mx-auto max-w-5xl px-6 py-28 text-center">
        <p className="mb-5 text-sm font-semibold uppercase tracking-widest text-blue-400">
          LLM Cost Optimizer
        </p>

        <h2 className="text-5xl font-bold leading-tight">
          Optimize Your AI Costs.
          <span className="block text-blue-400">
            Maximize Your Savings.
          </span>
        </h2>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
          Analyze your LLM workloads, discover cost-saving opportunities,
          and reduce your AI API expenses without compromising quality.
        </p>

        <button className="mt-9 rounded-xl bg-blue-600 px-8 py-4 font-semibold hover:bg-blue-700">
          Start Optimizing →
        </button>
      </section>
    </main>
  );
}