# Pricing Sources

## Purpose

This document records the official sources used to maintain model pricing in CostEstimate. Pricing is used by the cost engine to estimate monthly input-token, output-token, cached-token, and batch-processing costs.

All prices in the application are represented in USD per one million tokens unless the provider specifies another billing unit.

## Official provider sources

| Provider | Official pricing source | Pricing information |
|---|---|---|
| OpenAI | https://developers.openai.com/api/docs/pricing | Input, output, cached input, and Batch API pricing |
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing | Input, output, prompt caching, and batch pricing |
| Google Gemini | https://ai.google.dev/gemini-api/docs/pricing | Input, output, cached content, and model-specific pricing |
| Mistral | https://docs.mistral.ai/inference/pricing | Input, cached input, and output pricing |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing | Input, cache-hit, cache-miss, and output pricing |

## Pricing verification

- Documentation review date: 20 December 2026.
- The official provider pages above are the primary references.
- The application pricing data is maintained in `lib/pricing.ts`.
- Prices should be checked against the provider's current rate card before updating the application.
- Model identifiers and pricing units should be checked together to avoid applying a price to the wrong model.

## Cost calculation assumptions

CostEstimate estimates token costs using:

`Token cost = (Token count / 1,000,000) × Price per million tokens`

Input and output costs are calculated separately and then combined.

Where supported by the model and provider, the application can account for:
- Cached input tokens.
- Batch processing discounts.
- Committed-capacity discounts.

The cost engine must not apply discounts to usage that is not eligible for those discounts. Caching, batch processing, and committed capacity must not be stacked in ways that the provider does not support.

## Important limitations

- Provider prices can change without notice.
- Pricing may vary by model version, region, context length, service tier, and usage type.
- Some providers use different rates for cached input and batch processing.
- Hosted open-weight models may have infrastructure or hosting costs that differ from direct API token pricing.
- The estimates are not guaranteed invoices or billing statements.

Before production use, the pricing values in `lib/pricing.ts` should be reviewed against the official provider pages and the date of verification should be updated.

