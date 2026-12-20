
import { modelPricing, type ModelPricing } from "./pricing";

export type QualityLevel = "High" | "Medium" | "Low";

export type RoutingRule = {
  taskType: string;
  quality: QualityLevel;
  allowedModels: string[];
};

export type RoutingRecommendation = {
  taskType: string;
  quality: QualityLevel;
  recommendedModel: ModelPricing;
  estimatedCostPerRequest: number;
  alternatives: ModelPricing[];
  note: string;
};

export const taskTypes = [
  "Chatbot",
  "Code Generation",
  "Content Writing",
  "Summarization",
  "Data Extraction",
  "Classification",
];

export const qualityLevels: QualityLevel[] = [
  "Low",
  "Medium",
  "High",
];

// Generate all 18 task-quality combinations.
export const routingRules: RoutingRule[] = taskTypes.flatMap(
  (taskType) =>
    qualityLevels.map((quality) => ({
      taskType,
      quality,
      // All catalog models are candidates.
      // Actual quality suitability needs benchmark validation.
      allowedModels: modelPricing.map((item) => item.model),
    }))
);

// Calculate estimated cost for one request.
// Prices are per million tokens.
export function calculateRequestCost(
  model: ModelPricing,
  inputTokens: number,
  outputTokens: number
): number {
  return (
    (inputTokens / 1_000_000) * model.inputPrice +
    (outputTokens / 1_000_000) * model.outputPrice
  );
}

// Get models ranked from cheapest to most expensive.
export function getAllowedModels(
  taskType: string,
  quality: QualityLevel,
  inputTokens = 1000,
  outputTokens = 500
): string[] {
  const rule = routingRules.find(
    (item) =>
      item.taskType === taskType &&
      item.quality === quality
  );

  if (!rule) {
    return [];
  }

  return modelPricing
    .filter((model) =>
      rule.allowedModels.includes(model.model)
    )
    .sort(
      (a, b) =>
        calculateRequestCost(a, inputTokens, outputTokens) -
        calculateRequestCost(b, inputTokens, outputTokens)
    )
    .map((model) => model.model);
}

// Recommend the cheapest model from the pricing catalog.
// This is a cost-based recommendation, not a verified quality ranking.
export function getRecommendedModel(
  taskType: string,
  quality: QualityLevel,
  inputTokens = 1000,
  outputTokens = 500
): ModelPricing | null {
  const allowedModels = getAllowedModels(
    taskType,
    quality,
    inputTokens,
    outputTokens
  );

  if (allowedModels.length === 0) {
    return null;
  }

  return (
    modelPricing.find(
      (item) => item.model === allowedModels[0]
    ) ?? null
  );
}

// Return a complete recommendation with alternatives.
export function getRoutingRecommendation(
  taskType: string,
  quality: QualityLevel,
  inputTokens = 1000,
  outputTokens = 500
): RoutingRecommendation | null {
  const recommendedModel = getRecommendedModel(
    taskType,
    quality,
    inputTokens,
    outputTokens
  );

  if (!recommendedModel) {
    return null;
  }

  const alternatives = getAllowedModels(
    taskType,
    quality,
    inputTokens,
    outputTokens
  )
    .filter((model) => model !== recommendedModel.model)
    .map(
      (model) =>
        modelPricing.find((item) => item.model === model)!
    );

  return {
    taskType,
    quality,
    recommendedModel,
    estimatedCostPerRequest: calculateRequestCost(
      recommendedModel,
      inputTokens,
      outputTokens
    ),
    alternatives,
    note:
      "Recommendation is based on estimated cost only. " +
      "Model quality and task suitability have not yet been benchmark-validated.",
  };
}

export function getModelsByProvider(
  provider: string
): string[] {
  return modelPricing
    .filter((item) => item.provider === provider)
    .map((item) => item.model);
}

export function hasRoutingRule(
  taskType: string,
  quality: QualityLevel
): boolean {
  return routingRules.some(
    (item) =>
      item.taskType === taskType &&
      item.quality === quality
  );
}

export function testRoutingRules(): boolean {
  return (
    routingRules.length === 18 &&
    taskTypes.every((taskType) =>
      qualityLevels.every((quality) =>
        hasRoutingRule(taskType, quality)
      )
    )
  );
}
