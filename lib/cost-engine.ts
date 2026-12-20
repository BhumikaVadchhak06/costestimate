
import { modelPricing } from "./pricing";
import {
  getRecommendedModel,
  type QualityLevel,
} from "./model-routing";
function findModelPricing(provider: string, model: string) {
  return modelPricing.find(
    (item) =>
      item.provider.trim().toLowerCase() === provider.trim().toLowerCase() &&
      item.model.trim().toLowerCase() === model.trim().toLowerCase()
  );
}
const COMMITTED_CAPACITY_DISCOUNT = 0.20;

export type WorkloadInput = {
  provider: string;
  model: string;
  monthlyRequests: number;
  inputTokens: number;
  outputTokens: number;
  taskType: string;
  quality: string;
  repeatedPrefix: number;
  batchEligible: number;

  // Percentage of normal, non-batch workload covered
  // by committed capacity. Defaults to 0%.
  committedCapacityPercent?: number;
};

export type WorkloadCost = {
  provider: string;
  model: string;
  monthlyInputCost: number;
  monthlyOutputCost: number;
  monthlyCachedInputCost: number;
  totalMonthlyCost: number;
};

export type WorkloadOptimization = {
  originalModel: string;
  recommendedModel: string;
  originalProvider: string;
  recommendedProvider: string;
  currentCost: number;
  optimizedCost: number;
  monthlySavings: number;
  annualSavings: number;
  isOptimized: boolean;
  capacitySavings: number;
  note: string;
};

export type OptimizationSummary = {
  currentMonthlySpend: number;
  optimizedMonthlySpend: number;
  monthlySavings: number;
  annualSavings: number;
  workloads: WorkloadOptimization[];
  unpricedWorkloads: number;
  savingsByLever: {
    modelRouting: number;
    committedCapacity: number;
  };
};

// Validate percentage inputs.
function normalizePercentage(value: number | undefined): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return 0;
  }

  return Math.min(100, Math.max(0, value));
}

// Calculate monthly cost using existing caching and batch rules.
export function calculateWorkloadCost(
  workload: WorkloadInput
): WorkloadCost | null {
  const pricing = findModelPricing(
  workload.provider,
  workload.model
);

  if (!pricing) {
    return null;
  }

  const requests = Math.max(0, workload.monthlyRequests);
  const inputTokensPerRequest = Math.max(0, workload.inputTokens);
  const outputTokensPerRequest = Math.max(0, workload.outputTokens);

  const batchPercent = normalizePercentage(workload.batchEligible);
  const cachePercent = normalizePercentage(workload.repeatedPrefix);

  const batchRequests = requests * (batchPercent / 100);
  const normalRequests = requests - batchRequests;

  const normalInputTokens =
    normalRequests * inputTokensPerRequest;

  const batchInputTokens =
    batchRequests * inputTokensPerRequest;

  const normalCachedTokens =
    normalInputTokens * (cachePercent / 100);

  const normalRegularTokens =
    normalInputTokens - normalCachedTokens;

  const batchCachedTokens =
    batchInputTokens * (cachePercent / 100);

  const batchRegularTokens =
    batchInputTokens - batchCachedTokens;

  const normalInputCost =
    (normalRegularTokens / 1_000_000) * pricing.inputPrice;

  const normalCachedCost =
    (normalCachedTokens / 1_000_000) *
    (pricing.cachedInputPrice ?? pricing.inputPrice);

  const batchRegularCost =
    (batchRegularTokens / 1_000_000) *
    (pricing.batchInputPrice ?? pricing.inputPrice);

  const canCombineBatchAndCaching =
    pricing.supportsBatchAndCaching === true;

  const batchCachedCost =
    (batchCachedTokens / 1_000_000) *
    (
      canCombineBatchAndCaching
        ? pricing.batchCachedInputPrice ??
          pricing.batchInputPrice ??
          pricing.inputPrice
        : pricing.batchInputPrice ?? pricing.inputPrice
    );

  const monthlyInputCost =
    normalInputCost +
    normalCachedCost +
    batchRegularCost +
    batchCachedCost;

  const cachedInputCost =
    normalCachedCost +
    (canCombineBatchAndCaching ? batchCachedCost : 0);

  const normalOutputTokens =
    normalRequests * outputTokensPerRequest;

  const batchOutputTokens =
    batchRequests * outputTokensPerRequest;

  const normalOutputCost =
    (normalOutputTokens / 1_000_000) * pricing.outputPrice;

  const batchOutputCost =
    (batchOutputTokens / 1_000_000) *
    (pricing.batchOutputPrice ?? pricing.outputPrice);

  const monthlyOutputCost =
    normalOutputCost + batchOutputCost;

  return {
    provider: workload.provider,
    model: workload.model,
    monthlyInputCost,
    monthlyOutputCost,
    monthlyCachedInputCost: cachedInputCost,
    totalMonthlyCost: monthlyInputCost + monthlyOutputCost,
  };
}

// Calculate committed-capacity savings.
// This applies only to normal, non-batch, non-cached usage.
// It does not stack with batch or cached-input discounts.
export function calculateCommittedCapacitySavings(
  workload: WorkloadInput
): number {
  const pricing = findModelPricing(
  workload.provider,
  workload.model
);

  if (!pricing) {
    return 0;
  }

  const capacityPercent = normalizePercentage(
    workload.committedCapacityPercent
  );

  if (capacityPercent === 0) {
    return 0;
  }

  const requests = Math.max(0, workload.monthlyRequests);

  const batchPercent = normalizePercentage(workload.batchEligible);
  const cachePercent = normalizePercentage(workload.repeatedPrefix);

  const normalRequests =
    requests * (1 - batchPercent / 100);

  const eligibleCapacityRequests =
    normalRequests * (capacityPercent / 100);

  // Only regular, non-cached input tokens qualify.
  const regularInputTokens =
    eligibleCapacityRequests *
    Math.max(0, workload.inputTokens) *
    (1 - cachePercent / 100);

  // Normal output tokens qualify because output is not cached.
  const outputTokens =
    eligibleCapacityRequests *
    Math.max(0, workload.outputTokens);

  const eligibleInputCost =
    (regularInputTokens / 1_000_000) * pricing.inputPrice;

  const eligibleOutputCost =
    (outputTokens / 1_000_000) * pricing.outputPrice;

  const eligibleCost =
    eligibleInputCost + eligibleOutputCost;

  return eligibleCost * COMMITTED_CAPACITY_DISCOUNT;
}

// Calculate total current monthly spending.
export function calculateTotalCost(
  workloads: WorkloadInput[]
): number {
  return workloads.reduce((total, workload) => {
    const result = calculateWorkloadCost(workload);

    return total + (result?.totalMonthlyCost ?? 0);
  }, 0);
}

// Optimize one workload using the cost-based routing recommendation.
export function optimizeWorkload(
  workload: WorkloadInput
): WorkloadOptimization | null {
  const currentResult = calculateWorkloadCost(workload);

  if (!currentResult) {
    return null;
  }

  const quality = workload.quality as QualityLevel;

  const recommended = getRecommendedModel(
    workload.taskType,
    quality,
    workload.inputTokens,
    workload.outputTokens
  );

  // If no routing recommendation exists, keep the current model.
  const alternativeWorkload: WorkloadInput = recommended
    ? {
        ...workload,
        provider: recommended.provider,
        model: recommended.model,
      }
    : workload;

  const alternativeResult =
    calculateWorkloadCost(alternativeWorkload);

  if (!alternativeResult) {
    return null;
  }

  const useAlternative =
    alternativeResult.totalMonthlyCost <
    currentResult.totalMonthlyCost;

  const finalWorkload = useAlternative
    ? alternativeWorkload
    : workload;

  const finalResult = useAlternative
    ? alternativeResult
    : currentResult;

  const capacitySavings =
    calculateCommittedCapacitySavings(finalWorkload);

  const optimizedCost = Math.max(
    0,
    finalResult.totalMonthlyCost - capacitySavings
  );

  const monthlySavings = Math.max(
    0,
    currentResult.totalMonthlyCost - optimizedCost
  );

  const routingSavings = useAlternative
    ? currentResult.totalMonthlyCost -
      alternativeResult.totalMonthlyCost
    : 0;

  const isOptimized =
    useAlternative || capacitySavings > 0;

  return {
    originalModel: workload.model,
    recommendedModel: finalWorkload.model,
    originalProvider: workload.provider,
    recommendedProvider: finalWorkload.provider,
    currentCost: currentResult.totalMonthlyCost,
    optimizedCost,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    isOptimized,
    capacitySavings,
    note: isOptimized
      ? `Estimated savings include $${routingSavings.toFixed(2)} from model routing and $${capacitySavings.toFixed(2)} from committed capacity. Validate model quality and capacity eligibility before switching.`
      : "No additional savings found with the current settings.",
  };
}

// Optimize all workloads and calculate dashboard totals.
export function calculateOptimizationSummary(
  workloads: WorkloadInput[]
): OptimizationSummary {
  const results = workloads.map((workload) => ({
    workload,
    currentCost: calculateWorkloadCost(workload),
    optimization: optimizeWorkload(workload),
  }));

  const pricedResults = results.filter(
    (item) => item.currentCost !== null
  );

  const currentMonthlySpend = pricedResults.reduce(
    (total, item) =>
      total + (item.currentCost?.totalMonthlyCost ?? 0),
    0
  );

  const optimizedMonthlySpend = pricedResults.reduce(
    (total, item) =>
      total +
      (item.optimization?.optimizedCost ??
        item.currentCost?.totalMonthlyCost ??
        0),
    0
  );

  const modelRoutingSavings = pricedResults.reduce(
  (total, item) => {
    if (!item.optimization) return total;

    return total + Math.max(
      0,
      item.optimization.currentCost -
        item.optimization.optimizedCost -
        item.optimization.capacitySavings
    );
  },
  0
);

  const committedCapacitySavings = pricedResults.reduce(
    (total, item) =>
      total + (item.optimization?.capacitySavings ?? 0),
    0
  );

  const monthlySavings = Math.max(
    0,
    currentMonthlySpend - optimizedMonthlySpend
  );

  return {
    currentMonthlySpend,
    optimizedMonthlySpend,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    workloads: pricedResults
      .map((item) => item.optimization)
      .filter(
        (item): item is WorkloadOptimization => item !== null
      ),
    unpricedWorkloads: workloads.length - pricedResults.length,
    savingsByLever: {
      modelRouting: modelRoutingSavings,
      committedCapacity: committedCapacitySavings,
    },
  };
}

// Return workloads whose model pricing is unavailable.
export function getUnpricedWorkloads(
  workloads: WorkloadInput[]
): WorkloadInput[] {
  return workloads.filter(
    (workload) => calculateWorkloadCost(workload) === null
  );
}
