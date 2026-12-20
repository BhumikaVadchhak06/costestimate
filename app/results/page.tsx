
"use client";

import { useEffect, useMemo, useState } from "react";

import {
  calculateOptimizationSummary,
  calculateWorkloadCost,
  optimizeWorkload,
  type WorkloadInput,
} from "@/lib/cost-engine";
import {
  getRoutingRecommendation,
} from "@/lib/model-routing";

type SavingsBreakdown = {
  caching: number;
  batch: number;
  modelRouting: number;
  committedCapacity: number;
};

const money = (value: number) => `$${value.toFixed(2)}`;

export default function ResultsPage() {
  const [workloads, setWorkloads] = useState<WorkloadInput[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
  const loadWorkloads = () => {
    try {
      const savedWorkloads = localStorage.getItem("workloads");

      if (savedWorkloads) {
        const parsed = JSON.parse(savedWorkloads);

        if (Array.isArray(parsed)) {
          setWorkloads(parsed);
        }
      }
    } catch {
      console.error("Unable to load saved workloads.");
    } finally {
      setIsLoaded(true);
    }
  };

  const timeoutId = window.setTimeout(loadWorkloads, 0);

  return () => window.clearTimeout(timeoutId);
}, []);
  const summary = useMemo(
    () => calculateOptimizationSummary(workloads),
    [workloads]
  );
const topRecommendations = useMemo(() => {
  return workloads.map((workload, index) => {
    const recommendation = getRoutingRecommendation(
      workload.taskType,
      workload.quality as "High" | "Medium" | "Low",
      workload.inputTokens,
      workload.outputTokens
    );

    if (!recommendation) {
      return {
        key: index,
        workload,
        models: [],
        note: "No recommendations available.",
      };
    }

    const models = [
      recommendation.recommendedModel,
      ...recommendation.alternatives,
    ]
      .map((model) => {
  const cost = calculateWorkloadCost({
    ...workload,
    provider: model.provider,
    model: model.model,
  });

  return {
    ...model,
    monthlyCost: cost?.totalMonthlyCost ?? 0,
  };
})
      .sort((a, b) => a.monthlyCost - b.monthlyCost)
      .slice(0, 3);

    return {
      key: index,
      workload,
      models,
      note: recommendation.note,
    };
  });
}, [workloads]);
  const breakdown = useMemo<SavingsBreakdown>(() => {
    return workloads.reduce(
      (total, workload) => {
        const noOptimizationCost = calculateWorkloadCost({
          ...workload,
          repeatedPrefix: 0,
          batchEligible: 0,
        });

        const cacheOnlyCost = calculateWorkloadCost({
          ...workload,
          batchEligible: 0,
        });

        const actualCost = calculateWorkloadCost(workload);
        const optimization = optimizeWorkload(workload);

        if (
          !noOptimizationCost ||
          !cacheOnlyCost ||
          !actualCost ||
          !optimization
        ) {
          return total;
        }

        // Existing savings already reflected in current cost.
        const cachingSavings = Math.max(
          0,
          noOptimizationCost.totalMonthlyCost -
            cacheOnlyCost.totalMonthlyCost
        );

        const batchSavings = Math.max(
          0,
          cacheOnlyCost.totalMonthlyCost -
            actualCost.totalMonthlyCost
        );

        // Additional savings from changing the model.
        const routingSavings = Math.max(
          0,
          optimization.currentCost -
            optimization.optimizedCost -
            optimization.capacitySavings
        );

        return {
          caching: total.caching + cachingSavings,
          batch: total.batch + batchSavings,
          modelRouting: total.modelRouting + routingSavings,
          committedCapacity:
            total.committedCapacity +
            optimization.capacitySavings,
        };
      },
      {
        caching: 0,
        batch: 0,
        modelRouting: 0,
        committedCapacity: 0,
      }
    );
  }, [workloads]);

  if (!isLoaded) {
    return (
      <main className="relative min-h-screen bg-transparent p-8 text-white">
        Loading results...
      </main>
    );
  }

  const savingsItems = [
    {
      label: "Prompt Caching",
      value: breakdown.caching,
      description: "Savings already reflected in current cost",
    },
    {
      label: "Batch Processing",
      value: breakdown.batch,
      description: "Savings already reflected in current cost",
    },
    {
      label: "Model Routing",
      value: breakdown.modelRouting,
      description: "Additional estimated savings",
    },
    {
      label: "Committed Capacity",
      value: breakdown.committedCapacity,
      description: "Additional estimated savings",
    },
  ];

  const chartMaximum = Math.max(
    ...savingsItems.map((item) => item.value),
    1
  );

  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <h1 className="text-3xl font-bold">
          Cost Optimization Results
        </h1>

        <p className="mt-2 text-slate-400">
          Analyze your current AI spending and potential savings.
        </p>

        {/* Summary Cards */}
        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <div className="motion-card rounded-xl border border-white/10 bg-slate-900/70 p-6 backdrop-blur-xl">
            <p className="text-sm text-slate-400">
              Current Monthly Spend
            </p>
            <h2 className="mt-3 text-3xl font-bold">
              {money(summary.currentMonthlySpend)}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">
              Optimized Monthly Spend
            </p>
            <h2 className="mt-3 text-3xl font-bold text-blue-400">
              {money(summary.optimizedMonthlySpend)}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">
              Additional Monthly Savings
            </p>
            <h2 className="mt-3 text-3xl font-bold text-green-400">
              {money(summary.monthlySavings)}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">
              Potential Annual Savings
            </p>
            <h2 className="mt-3 text-3xl font-bold text-green-400">
              {money(summary.annualSavings)}
            </h2>
            <p className="mt-2 text-xs text-slate-500">
              Additional estimated savings over 12 months.
            </p>
          </div>
        </div>

        {/* Optimization Overview */}
        <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold">
            Optimization Overview
          </h2>

          {summary.monthlySavings > 0 ? (
            <p className="mt-3 text-green-400">
              Additional potential savings:{" "}
              {money(summary.monthlySavings)} per month.
            </p>
          ) : (
            <p className="mt-3 text-slate-400">
              No additional model-routing or capacity savings found.
            </p>
          )}

          <p className="mt-2 text-sm text-slate-500">
            Caching and batch savings are already reflected in current
            workload costs. They are not subtracted again from the
            optimized spend.
          </p>

          <p className="mt-2 text-sm text-slate-500">
            Model recommendations are based on estimated pricing.
            Validate model quality, task suitability, and provider
            capacity terms before switching.
          </p>

          {summary.unpricedWorkloads > 0 && (
            <p className="mt-3 text-amber-400">
              Warning: {summary.unpricedWorkloads} workload(s) have
              unavailable pricing and are excluded from totals.
            </p>
          )}
        </div>

        {/* Savings Contribution Chart */}
        <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold">
            Savings Contribution Breakdown
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Estimated monthly contribution from each optimization lever.
          </p>

          <div className="mt-6 space-y-6">
            {savingsItems.map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium">{item.label}</span>
                  <span className="font-semibold text-green-400">
                    {money(item.value)}
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-blue-500 transition-all"
                    style={{
                      width: `${(item.value / chartMaximum) * 100}%`,
                    }}
                  />
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Workload Breakdown */}
        <div className="mt-8">
          <h2 className="text-xl font-semibold">
            Workload Cost Breakdown
          </h2>

          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900 text-slate-400">
                <tr>
                  <th className="p-4">Task Type</th>
                  <th className="p-4">Quality</th>
                  <th className="p-4">Current Model</th>
                  <th className="p-4">Recommended Model</th>
                  <th className="p-4">Current Cost</th>
                  <th className="p-4">Optimized Cost</th>
                  <th className="p-4">Savings</th>
                </tr>
              </thead>

              <tbody>
                {workloads.map((workload, index) => {
                  const result = optimizeWorkload(workload);
                  const cost = calculateWorkloadCost(workload);

                  return (
                    <tr
                      key={`${workload.provider}-${workload.model}-${index}`}
                      className="border-t border-slate-800"
                    >
                      <td className="p-4">{workload.taskType}</td>
                      <td className="p-4">{workload.quality}</td>
                      <td className="p-4">{workload.model}</td>
                      <td className="p-4">
                        {result?.recommendedModel ?? "Not available"}
                      </td>
                      <td className="p-4">
                        {cost ? money(cost.totalMonthlyCost) : "N/A"}
                      </td>
                      <td className="p-4">
                        {result ? money(result.optimizedCost) : "N/A"}
                      </td>
                      <td className="p-4 text-green-400">
                        {result ? money(result.monthlySavings) : "N/A"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
{/* Top 3 Model Recommendations */}
<section className="mt-10">
  <h2 className="text-2xl font-bold text-white">
    Top 3 Model Options
  </h2>

  <p className="mt-2 text-sm text-gray-400">
    Compare estimated monthly costs for alternative models.
  </p>

  <div className="mt-6 space-y-6">
    {topRecommendations.map((item) => (
      <div
        key={item.key}
        className="motion-card rounded-xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl"
      >
        <h3 className="text-lg font-semibold text-white">
          {item.workload.taskType} · {item.workload.quality} Quality
        </h3>

        <p className="mt-1 text-sm text-gray-400">
          Current model: {item.workload.provider} — {item.workload.model}
        </p>

        {item.models.length > 0 ? (
          <div className="mt-4 space-y-3">
            {item.models.map((model, index) => (
              <div
                key={`${model.provider}-${model.model}`}
                className="flex flex-col justify-between gap-2 rounded-lg border border-white/10 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-medium text-white">
                    {index + 1}. {model.provider} — {model.model}
                  </p>
                  <p className="text-xs text-gray-400">
                    Estimated monthly cost
                  </p>
                </div>

                <p className="text-lg font-bold text-green-400">
                  ${model.monthlyCost.toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-yellow-400">
            No recommendations available for this workload.
          </p>
        )}

        <p className="mt-4 text-xs text-yellow-300">
          Note: Recommendations are ranked by estimated cost. Model quality
          and task suitability have not yet been benchmark-validated.
        </p>
      </div>
    ))}
  </div>
</section>
        {/* Recommendations */}
        <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold">
            Model Recommendations
          </h2>

          <div className="mt-4 space-y-4">
            {workloads.map((workload, index) => {
              const result = optimizeWorkload(workload);

              if (!result) return null;

              return (
                <div
                  key={`${workload.model}-${index}`}
                  className="rounded-lg border border-slate-800 p-4"
                >
                  <p className="font-medium">
                    {result.originalModel} → {result.recommendedModel}
                  </p>

                  <p className="mt-2 text-sm text-slate-400">
                    {result.note}
                  </p>

                  <p className="mt-2 text-sm text-green-400">
                    Additional estimated monthly savings:{" "}
                    {money(result.monthlySavings)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Empty State */}
        {workloads.length === 0 && (
          <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-8 text-center">
            <h2 className="text-xl font-semibold">
              No Workloads Found
            </h2>

            <p className="mt-2 text-slate-400">
              Add a workload to view your cost optimization results.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
