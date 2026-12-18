import { modelPricing } from "./pricing";
export type QualityLevel = "High" | "Medium" | "Low";

export type RoutingRule = {
  taskType: string;
  quality: QualityLevel;
  allowedModels: string[];
};

export const routingRules: RoutingRule[] = [
  {
    taskType: "Classification",
    quality: "Low",
    allowedModels: [],
  },
  {
    taskType: "Classification",
    quality: "Medium",
    allowedModels: [],
  },
  {
    taskType: "Classification",
    quality: "High",
    allowedModels: [],
  },
  {
    taskType: "Summarization",
    quality: "Low",
    allowedModels: [],
  },
  {
    taskType: "Summarization",
    quality: "Medium",
    allowedModels: [],
  },
  {
    taskType: "Summarization",
    quality: "High",
    allowedModels: [],
  },
    {
    taskType: "Chatbot",
    quality: "Low",
    allowedModels: [],
  },
  {
    taskType: "Chatbot",
    quality: "Medium",
    allowedModels: [],
  },
  {
    taskType: "Chatbot",
    quality: "High",
    allowedModels: [],
  },
  {
    taskType: "Code Generation",
    quality: "Low",
    allowedModels: [],
  },
  {
    taskType: "Code Generation",
    quality: "Medium",
    allowedModels: [],
  },
  {
    taskType: "Code Generation",
    quality: "High",
    allowedModels: [],
  },
  {
    taskType: "Content Writing",
    quality: "Low",
    allowedModels: [],
  },
  {
    taskType: "Content Writing",
    quality: "Medium",
    allowedModels: [],
  },
  {
    taskType: "Content Writing",
    quality: "High",
    allowedModels: [],
  },
  {
    taskType: "Data Extraction",
    quality: "Low",
    allowedModels: [],
  },
  {
    taskType: "Data Extraction",
    quality: "Medium",
    allowedModels: [],
  },
  {
    taskType: "Data Extraction",
    quality: "High",
    allowedModels: [],
  },
];
export function getAllowedModels(
  taskType: string,
  quality: QualityLevel
): string[] {
  const rule = routingRules.find(
    (item) =>
      item.taskType === taskType &&
      item.quality === quality
  );

  return (rule?.allowedModels ?? []).filter((model) =>
    modelPricing.some((pricing) => pricing.model === model)
  );
}

export function getModelsByProvider(
  provider: string
): string[] {
  return modelPricing
    .filter((item) => item.provider === provider)
    .map((item) => item.model);
}

export function testRoutingRules(): boolean {
  const taskTypes = [
    "Chatbot",
    "Code Generation",
    "Content Writing",
    "Summarization",
    "Data Extraction",
    "Classification",
  ];

  const qualities: QualityLevel[] = [
    "Low",
    "Medium",
    "High",
  ];

  return taskTypes.every((taskType) =>
    qualities.every((quality) =>
      routingRules.some(
        (rule) =>
          rule.taskType === taskType &&
          rule.quality === quality
      )
    )
  );
}
export function hasRoutingRule(
  taskType: string,
  quality: QualityLevel
): boolean {
  return routingRules.some(
    (rule) =>
      rule.taskType === taskType &&
      rule.quality === quality
  );
}