
import { modelPricing } from "./pricing";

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
};

export type WorkloadCost = {
  provider: string;
  model: string;
  monthlyInputCost: number;
  monthlyOutputCost: number;
  monthlyCachedInputCost: number;
  totalMonthlyCost: number;
};

export function calculateWorkloadCost(
  workload: WorkloadInput
): WorkloadCost | null {
  const pricing = modelPricing.find(
    (item) =>
      item.provider === workload.provider &&
      item.model === workload.model
  );

  if (!pricing) {
    return null;
  }

  // Step 1: Calculate batch and normal requests
const batchRequests =
  workload.monthlyRequests * (workload.batchEligible / 100);

const normalRequests =
  workload.monthlyRequests - batchRequests;

// Step 2: Calculate input tokens for both categories
const normalInputTokens =
  normalRequests * workload.inputTokens;

const batchInputTokens =
  batchRequests * workload.inputTokens;

// Step 3: Split normal input tokens into cached and regular
const normalCachedTokens =
  normalInputTokens * (workload.repeatedPrefix / 100);

const normalRegularTokens =
  normalInputTokens - normalCachedTokens;

// Step 4: Split batch input tokens into cached and regular
const batchCachedTokens =
  batchInputTokens * (workload.repeatedPrefix / 100);

const batchRegularTokens =
  batchInputTokens - batchCachedTokens;

// Step 5: Calculate normal input cost
const normalInputCost =
  (normalRegularTokens / 1_000_000) * pricing.inputPrice;

const normalCachedCost =
  (normalCachedTokens / 1_000_000) *
  (pricing.cachedInputPrice ?? pricing.inputPrice);

// Step 6: Calculate batch input cost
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

// Step 7: Calculate total input cost
const monthlyInputCost =
  normalInputCost +
  normalCachedCost +
  batchRegularCost +
  batchCachedCost;

const cachedInputCost =
  normalCachedCost +
  (canCombineBatchAndCaching ? batchCachedCost : 0);   

  // Calculate output tokens for normal and batch requests
const normalOutputTokens =
  normalRequests * workload.outputTokens;

const batchOutputTokens =
  batchRequests * workload.outputTokens;

// Calculate output costs separately
const normalOutputCost =
  (normalOutputTokens / 1_000_000) * pricing.outputPrice;

const batchOutputCost =
  (batchOutputTokens / 1_000_000) *
  (pricing.batchOutputPrice ?? pricing.outputPrice);

// Calculate total output cost
const monthlyOutputCost =
  normalOutputCost + batchOutputCost;

  const totalMonthlyCost =
    monthlyInputCost + monthlyOutputCost;

  return {
  provider: workload.provider,
  model: workload.model,
  monthlyInputCost,
  monthlyOutputCost,
  monthlyCachedInputCost: cachedInputCost,
  totalMonthlyCost,
};
}

export function calculateTotalCost(
  workloads: WorkloadInput[]
): number {
  return workloads.reduce((total, workload) => {
    const result = calculateWorkloadCost(workload);

    return total + (result?.totalMonthlyCost ?? 0);
  }, 0);
}
