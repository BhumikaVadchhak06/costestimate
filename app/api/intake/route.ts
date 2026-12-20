
import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const MAX_INPUT_LENGTH = 2000;
const DAILY_REQUEST_LIMIT = 10;

// Reserve $0.05 for each Gemini request.
// The Supabase function enforces the shared $5 daily budget.
const REQUEST_BUDGET_USD = 0.05;
const DAILY_BUDGET_USD = 5;

// Temporary per-IP protection for the MVP.
// This is in-memory and resets when the server restarts.
const requestCounts = new Map<string, { count: number; date: string }>();

const schema = {
  type: "object",
  properties: {
    workloads: {
      type: "array",
      items: {
        type: "object",
        properties: {
          provider: {
            type: "string",
            enum: [
              "OpenAI",
              "Anthropic",
              "Google Gemini",
              "Mistral",
              "DeepSeek",
              "Hosted Open-Weight",
            ],
          },
          model: { type: "string" },
          monthlyRequests: { type: "number" },
          inputTokens: { type: "number" },
          outputTokens: { type: "number" },
          taskType: {
            type: "string",
            enum: [
              "Chat",
              "Classification/Extraction",
              "Summarization",
              "Code Generation",
              "RAG/Q&A",
              "Agentic/Multi-step",
            ],
          },
          qualityRequirement: {
            type: "string",
            enum: [
              "Must stay frontier",
              "Good enough is fine",
              "Cheapest that works",
            ],
          },
          repeatedPrefixPercent: { type: "number" },
          batchEligiblePercent: { type: "number" },
          inferredFields: {
            type: "array",
            items: { type: "string" },
          },
        },
        required: [
          "provider",
          "model",
          "monthlyRequests",
          "inputTokens",
          "outputTokens",
          "taskType",
          "qualityRequirement",
          "repeatedPrefixPercent",
          "batchEligiblePercent",
          "inferredFields",
        ],
      },
    },
  },
  required: ["workloads"],
};

export async function POST(request: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Gemini API key is not configured." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const description = body?.description;

    if (
      typeof description !== "string" ||
      !description.trim()
    ) {
      return NextResponse.json(
        { error: "Please describe your AI workload." },
        { status: 400 }
      );
    }

    if (description.length > MAX_INPUT_LENGTH) {
      return NextResponse.json(
        { error: "Description must be 2000 characters or less." },
        { status: 400 }
      );
    }

    // Per-IP daily request limit.
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";

    const today = new Date().toISOString().slice(0, 10);
    const usage = requestCounts.get(ip);

    if (usage?.date === today && usage.count >= DAILY_REQUEST_LIMIT) {
      return NextResponse.json(
        { error: "Daily request limit reached. Try again tomorrow." },
        { status: 429 }
      );
    }

    // Atomically reserve $0.05 from the shared daily $5 budget.
    const supabase = createServerSupabaseClient();

    const { data: budgetReserved, error: budgetError } =
      await supabase.rpc("reserve_llm_daily_budget", {
        p_amount: REQUEST_BUDGET_USD,
        p_limit: DAILY_BUDGET_USD,
      });

    if (budgetError) {
      console.error("Daily LLM budget reservation failed:", budgetError);

      return NextResponse.json(
        { error: "Unable to verify AI usage budget. Please try again later." },
        { status: 500 }
      );
    }

    if (budgetReserved !== true) {
      return NextResponse.json(
        {
          error:
            "Daily AI budget limit reached. Please try again tomorrow.",
        },
        { status: 429 }
      );
    }

    // Count the request only after the budget reservation succeeds.
    requestCounts.set(ip, {
      date: today,
      count: usage?.date === today ? usage.count + 1 : 1,
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: `
You are an AI workload extraction assistant for an LLM cost optimizer.

Extract workload details from the user's description.

Rules:
- Return structured workload data only.
- Never invent a specific model name if none was provided. Use "Not specified".
- If a provider is not mentioned, use the most likely provider and mark it as inferred.
- For missing numeric values, use 0 and mark the field as inferred.
- Percentages must be between 0 and 100.
- Use only the allowed enum values.
- Extract multiple workloads separately.
- Record every assumed or inferred field in inferredFields.
- Do not calculate costs or recommend prices.

User description:
${description}
      `,
      config: {
        responseMimeType: "application/json",
        responseJsonSchema: schema,
        temperature: 0.1,
        maxOutputTokens: 2000,
      },
    });

    const result = JSON.parse(response.text ?? "");

    if (
      !result ||
      !Array.isArray(result.workloads) ||
      result.workloads.length === 0 ||
      result.workloads.length > 10
    ) {
      throw new Error("Invalid workload response.");
    }

    for (const item of result.workloads) {
      const valid =
        typeof item.provider === "string" &&
        typeof item.model === "string" &&
        typeof item.monthlyRequests === "number" &&
        Number.isFinite(item.monthlyRequests) &&
        item.monthlyRequests >= 0 &&
        typeof item.inputTokens === "number" &&
        Number.isFinite(item.inputTokens) &&
        item.inputTokens >= 0 &&
        typeof item.outputTokens === "number" &&
        Number.isFinite(item.outputTokens) &&
        item.outputTokens >= 0 &&
        typeof item.repeatedPrefixPercent === "number" &&
        item.repeatedPrefixPercent >= 0 &&
        item.repeatedPrefixPercent <= 100 &&
        typeof item.batchEligiblePercent === "number" &&
        item.batchEligiblePercent >= 0 &&
        item.batchEligiblePercent <= 100 &&
        Array.isArray(item.inferredFields);

      if (!valid) {
        throw new Error("Workload validation failed.");
      }
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Gemini intake error:", error);

    return NextResponse.json(
      { error: "Unable to analyze workload. Please try again." },
      { status: 500 }
    );
  }
}
