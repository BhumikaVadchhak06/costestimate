
import {
  calculateWorkloadCost,
  calculateCommittedCapacitySavings,
} from "./cost-engine";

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

let passed = 0;
let failed = 0;

function test(name: string, condition: boolean) {
  if (condition) {
    console.log(`PASS: ${name}`);
    passed++;
  } else {
    console.error(`FAIL: ${name}`);
    failed++;
  }
}

function closeTo(actual: number, expected: number) {
  return Math.abs(actual - expected) < 0.000001;
}

// 1. Combined caching and batch calculation
const result = calculateWorkloadCost(workload);

console.log("Cost Engine Test Result:", result);

test(
  "Combined cost calculation equals $51.44",
  result !== null && closeTo(result.totalMonthlyCost, 51.44)
);

// 2. Unknown model validation
const invalidResult = calculateWorkloadCost({
  ...workload,
  model: "unknown-model",
});

test("Unknown model returns null", invalidResult === null);

// 3. Normal pricing without batch
const noBatchResult = calculateWorkloadCost({
  ...workload,
  batchEligible: 0,
});

test(
  "Normal pricing equals $62.40",
  noBatchResult !== null &&
    closeTo(noBatchResult.totalMonthlyCost, 62.4)
);

// 4. Full batch pricing
const fullBatchResult = calculateWorkloadCost({
  ...workload,
  batchEligible: 100,
});

test(
  "100% batch pricing equals $35",
  fullBatchResult !== null &&
    closeTo(fullBatchResult.totalMonthlyCost, 35)
);

// 5. No unsupported double discount
const combinedResult = calculateWorkloadCost({
  ...workload,
  batchEligible: 40,
  repeatedPrefix: 40,
});

test(
  "Caching and batch do not receive unsupported stacked discounts",
  combinedResult !== null &&
    closeTo(combinedResult.totalMonthlyCost, 51.44) &&
    closeTo(combinedResult.monthlyCachedInputCost, 0.24)
);

// 6. Zero batch eligibility
const zeroBatchResult = calculateWorkloadCost({
  ...workload,
  batchEligible: 0,
});

test(
  "Zero batch eligibility is handled correctly",
  zeroBatchResult !== null &&
    closeTo(zeroBatchResult.totalMonthlyCost, 62.4)
);

// 7. Zero repeated prefix
const zeroCacheResult = calculateWorkloadCost({
  ...workload,
  repeatedPrefix: 0,
});

test(
  "Zero repeated prefix is handled correctly",
  zeroCacheResult !== null &&
    closeTo(zeroCacheResult.monthlyCachedInputCost, 0)
);

// 8. Zero committed capacity
const zeroCapacitySavings =
  calculateCommittedCapacitySavings({
    ...workload,
    committedCapacityPercent: 0,
  });

test(
  "Zero committed capacity gives zero savings",
  closeTo(zeroCapacitySavings, 0)
);

// 9. Full committed capacity
const fullCapacitySavings =
  calculateCommittedCapacitySavings({
    ...workload,
    committedCapacityPercent: 100,
  });

test(
  "100% committed capacity gives $7.44 estimated savings",
  closeTo(fullCapacitySavings, 7.44)
);

// Final test summary
console.log("\n------------------------------");
console.log(`Tests Passed: ${passed}`);
console.log(`Tests Failed: ${failed}`);
console.log("------------------------------");

if (failed > 0) {
  process.exit(1);
}

console.log("All cost engine tests passed!");
