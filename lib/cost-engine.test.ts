import { calculateWorkloadCost } from "./cost-engine";

const workload = {
  provider: "OpenAI",
  model: "gpt-6.2-sol",
  monthlyRequests: 10000,
  inputTokens: 1000,
  outputTokens: 500,
  taskType: "Chatbot",
  quality: "Medium",
  repeatedPrefix: 40,
  batchEligible: 40,
};

const result = calculateWorkloadCost(workload);

console.log("Cost Engine Test Result:", result);

if (
  result &&
  Math.abs(result.totalMonthlyCost - 51.44) < 0.000001
) {
  console.log("PASS: Exact cost calculation verified.");
} else {
  console.error("FAIL: Expected $51.44, got:", result?.totalMonthlyCost);
  process.exit(1);
}
const invalidWorkload = {
  ...workload,
  model: "unknown-model",
};

const invalidResult = calculateWorkloadCost(invalidWorkload);

if (invalidResult === null) {
  console.log("PASS: Unknown model handled correctly.");
} else {
  console.error("FAIL: Unknown model should return null.");
  process.exit(1);
}
const noBatchWorkload = {
  ...workload,
  batchEligible: 0,
};

const noBatchResult = calculateWorkloadCost(noBatchWorkload);

if (
  noBatchResult &&
  Math.abs(noBatchResult.totalMonthlyCost - 62.4) < 0.000001
) {
  console.log("PASS: Normal pricing calculation verified.");
} else {
  console.error("FAIL: Normal pricing calculation incorrect.");
  process.exit(1);
}
const fullBatchWorkload = {
  ...workload,
  batchEligible: 100,
};

const fullBatchResult = calculateWorkloadCost(fullBatchWorkload);

if (
  fullBatchResult &&
  Math.abs(fullBatchResult.totalMonthlyCost - 35) < 0.000001
) {
  console.log("PASS: 100% batch pricing verified.");
} else {
  console.error("FAIL: 100% batch pricing incorrect.");
  process.exit(1);
}
const combinedWorkload = {
  ...workload,
  batchEligible: 40,
  repeatedPrefix: 40,
};

const combinedResult = calculateWorkloadCost(combinedWorkload);

if (
  combinedResult &&
  Math.abs(combinedResult.totalMonthlyCost - 51.44) < 0.000001 &&
  Math.abs(combinedResult.monthlyCachedInputCost - 0.24) < 0.000001
) {
  console.log("PASS: No unsupported double discount.");
} else {
  console.error("FAIL: Double discount check failed.");
  process.exit(1);
}