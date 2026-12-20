# TESTS.md

## 1. Testing Overview

CostEstimate uses automated tests to verify cost calculations, pricing behavior, and model-routing rules.

The current automated test suite uses Node.js test runner through `tsx`.

## 2. How to Run Tests

Run all automated tests:

```bash
npm test
```

Run the production build:

```bash
npm run build
```

Run lint checks:

```bash
npm run lint
```

## 3. Automated Test Results

**Latest test run: December 20, 2026**

| Test area | Result |
|---|---:|
| Cost engine | 9 passed, 0 failed |
| Model routing | 18 routing rules verified |
| Overall test command | Passed |

### Cost Engine Tests

The following cases are covered by `lib/cost-engine.test.ts`:

1. Combined input, output, and cached token cost calculation.
2. Unknown model returns `null`.
3. Normal pricing calculation.
4. 100% batch pricing calculation.
5. Unsupported stacking of caching and batch discounts is prevented.
6. Zero batch eligibility is handled correctly.
7. Zero repeated-prefix percentage is handled correctly.
8. Zero committed capacity produces zero savings.
9. 100% committed capacity produces the expected estimated savings.

### Model Routing Tests

The `lib/model-routing.test.ts` suite verifies:

1. All 18 task and quality routing rules are present.
2. Provider models can be retrieved.
3. Quality-based routing behavior is correct.

## 4. Important Cost Calculation Test Cases

| Scenario | Expected result | Status |
|---|---:|---|
| Normal pricing example | $62.40 | Passed |
| 100% batch pricing example | $35.00 | Passed |
| Combined cost example | $51.44 | Passed |
| Unknown model | `null` | Passed |
| Unsupported stacked discounts | No double discount | Passed |
| Zero committed capacity | $0 savings | Passed |
| Full committed capacity | $7.44 estimated savings | Passed |

## 5. AI Intake Validation

The AI intake API (`app/api/intake/route.ts`) includes server-side validation for:

- Empty or invalid descriptions.
- Input descriptions exceeding 2,000 characters.
- Empty workload arrays and more than 10 workloads.
- Non-numeric or negative request and token values.
- Percentages outside the 0–100 range.
- Missing or invalid inferred-fields arrays.

**Testing limitation:** These are implemented validation checks, but two separate automated LLM validation tests have not yet been added or verified. Gemini API testing encountered a 503 service-unavailable response during testing.

## 6. API and Integration Testing

The following integration checks have been performed:

- Lead submission API successfully accepted a test submission.
- Lead information was successfully persisted in Supabase.
- Resend email notification was successfully received.
- AI intake API build and TypeScript compilation passed.

The AI intake API's successful live Gemini response has not yet been verified.

## 7. Build and Code Quality

| Check | Result |
|---|---|
| ESLint | Passed |
| TypeScript compilation | Passed |
| Next.js production build | Passed |
| Automated cost and routing tests | Passed |

## 8. Known Limitations

- AI intake depends on Gemini API availability and quota.
- AI intake validation needs dedicated automated tests.
- The per-IP request limiter currently uses in-memory storage and is not suitable for distributed production deployments.
- The daily LLM budget uses estimated per-request reservations rather than actual provider billing data.

## 9. Conclusion

The automated cost-engine and model-routing tests pass successfully. Production build, lint, and TypeScript checks also pass. Further testing is required for AI intake validation, live Gemini API availability, and production-scale abuse protection.