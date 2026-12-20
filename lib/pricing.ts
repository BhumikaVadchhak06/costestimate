
export type ModelPricing = {
  provider: string;
  model: string;
  inputPrice: number;
  outputPrice: number;
  cachedInputPrice?: number;
  batchInputPrice?: number;
  batchOutputPrice?: number;
  batchCachedInputPrice?: number;
  supportsBatchAndCaching?: boolean;
  pricingUrl: string;
  verifiedAt: string;
  pricingBasis: string;
};

export const modelPricing: ModelPricing[] = [
  // OpenAI — Standard API pricing
  {
    provider: "OpenAI",
    model: "gpt-6.3-astra",
    inputPrice: 8.00,
    outputPrice: 40.00,
    cachedInputPrice: 0.40,
    pricingUrl: "https://developers.openai.com/api/docs/pricing",
    verifiedAt: "2026-12-17",
    pricingBasis: "Standard pricing",
  },
  {
  provider: "OpenAI",
  model: "gpt-4.1",
  inputPrice: 2.00,
  outputPrice: 8.00,
  cachedInputPrice: 0.50,
  batchInputPrice: 1.00,
  batchOutputPrice: 4.00,
  pricingUrl: "https://developers.openai.com/api/docs/pricing",
  verifiedAt: "2026-12-18",
  pricingBasis: "Standard API pricing; deprecated model",
},
  {
    provider: "OpenAI",
    model: "gpt-6.2-sol",
    inputPrice: 2.00,
    outputPrice: 10.00,
    cachedInputPrice: 0.10,
    batchInputPrice: 1.00,
    batchOutputPrice: 5.00,
    batchCachedInputPrice: 0.05,
    pricingUrl: "https://developers.openai.com/api/docs/pricing",
    verifiedAt: "2026-12-17",
    pricingBasis: "Standard pricing",
  },
  {
    provider: "OpenAI",
    model: "gpt-6-luna",
    inputPrice: 0.10,
    outputPrice: 0.50,
    cachedInputPrice: 0.01,
    pricingUrl: "https://developers.openai.com/api/docs/pricing",
    verifiedAt: "2026-12-17",
    pricingBasis: "Standard pricing",
  },

  // Anthropic — Claude API pricing
  {
    provider: "Anthropic",
    model: "claude-opus-5-5",
    inputPrice: 4.00,
    outputPrice: 20.00,
    cachedInputPrice: 0.20,
    pricingUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    verifiedAt: "2026-12-17",
    pricingBasis: "Standard pricing; cache read rate",
  },
  {
    provider: "Anthropic",
    model: "claude-sonnet-5-5",
    inputPrice: 2.00,
    outputPrice: 10.00,
    cachedInputPrice: 0.10,
    pricingUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    verifiedAt: "2026-12-17",
    pricingBasis: "Standard pricing; cache read rate",
  },
  {
    provider: "Anthropic",
    model: "claude-haiku-5-5",
    inputPrice: 0.10,
    outputPrice: 0.50,
    cachedInputPrice: 0.01,
    pricingUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    verifiedAt: "2026-12-17",
    pricingBasis: "Standard pricing for prompts up to 100K tokens",
  },

  // Google Gemini — Standard global pricing
  {
    provider: "Google Gemini",
    model: "gemini-3.1-pro-preview",
    inputPrice: 2.00,
    outputPrice: 12.00,
    cachedInputPrice: 0.20,
    pricingUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    verifiedAt: "2026-12-17",
    pricingBasis: "Standard pricing for prompts up to 200K tokens",
  },
  {
  provider: "Google Gemini",
  model: "gemini-3.5-flash-lite",
  inputPrice: 0.30,
  outputPrice: 2.50,
  cachedInputPrice: 0.03,
  pricingUrl: "https://ai.google.dev/gemini-api/docs/pricing",
  verifiedAt: "2026-12-18",
  pricingBasis: "Standard paid-tier pricing",
},
  {
  provider: "Google Gemini",
  model: "gemini-3.1-flash-lite",
  inputPrice: 0.25,
  outputPrice: 1.50,
  cachedInputPrice: 0.025,
  pricingUrl: "https://ai.google.dev/gemini-api/docs/pricing",
  verifiedAt: "2026-12-18",
  pricingBasis: "Standard paid-tier pricing",
},

  // DeepSeek — Peak pricing
  {
    provider: "DeepSeek",
    model: "deepseek-flash",
    inputPrice: 0.30,
    outputPrice: 1.20,
    cachedInputPrice: 0.006,
    pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    verifiedAt: "2026-12-17",
    pricingBasis: "Peak pricing; off-peak rates are lower",
  },
  {
    provider: "DeepSeek",
    model: "deepseek-v4-pro",
    inputPrice: 1.32,
    outputPrice: 3.96,
    cachedInputPrice: 0.044,
    pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    verifiedAt: "2026-12-17",
    pricingBasis: "Peak pricing; off-peak rates are lower",
  },

  // Mistral — API pricing
  {
    provider: "Mistral",
    model: "mistral-large-4",
    inputPrice: 0.70,
    outputPrice: 2.10,
    cachedInputPrice: 0.07,
    pricingUrl: "https://docs.mistral.ai/inference/pricing",
    verifiedAt: "2026-12-17",
    pricingBasis: "Standard pricing",
  },
  {
    provider: "Mistral",
    model: "mistral-small-4",
    inputPrice: 0.15,
    outputPrice: 0.60,
    pricingUrl: "https://docs.mistral.ai/inference/pricing",
    verifiedAt: "2026-12-17",
    pricingBasis: "Standard pricing",
  },
  {
    provider: "Mistral",
    model: "ministral-3-3b",
    inputPrice: 0.10,
    outputPrice: 0.10,
    pricingUrl: "https://docs.mistral.ai/inference/pricing",
    verifiedAt: "2026-12-17",
    pricingBasis: "Standard pricing",
  },

  // Hosted Open-Weight — Groq
  {
    provider: "Hosted Open-Weight",
    model: "openai/gpt-oss-120b",
    inputPrice: 0.33,
    outputPrice: 0.71,
    cachedInputPrice: 0.17,
    pricingUrl: "https://console.groq.com/docs/model/openai/gpt-oss-120b",
    verifiedAt: "2026-12-17",
    pricingBasis: "Groq hosted inference pricing",
  },
  {
    provider: "Hosted Open-Weight",
    model: "openai/gpt-oss-20b",
    inputPrice: 0.17,
    outputPrice: 0.36,
    cachedInputPrice: 0.09,
    pricingUrl: "https://console.groq.com/docs/models",
    verifiedAt: "2026-12-17",
    pricingBasis: "Groq hosted inference pricing",
  },
];