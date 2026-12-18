import {
  testRoutingRules,
  getModelsByProvider,
  hasRoutingRule,
} from "./model-routing";
const result = testRoutingRules();

if (result) {
  console.log("PASS: All 18 routing rules are present.");
} else {
  console.error("FAIL: Some routing rules are missing.");
  process.exit(1);
}
const openAIModels = getModelsByProvider("OpenAI");

if (openAIModels.length > 0) {
  console.log("PASS: Provider models retrieved.");
} else {
  console.error("FAIL: Provider models not found.");
  process.exit(1);
}
if (hasRoutingRule("Chatbot", "High")) {
  console.log("PASS: Quality-based routing rule verified.");
} else {
  console.error("FAIL: Quality-based routing rule missing.");
  process.exit(1);
}