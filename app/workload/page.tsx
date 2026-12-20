
"use client";

import { calculateTotalCost } from "@/lib/cost-engine";
import { useEffect, useState } from "react";

type Workload = {
  provider: string;
  model: string;
  monthlyRequests: number;
  inputTokens: number;
  outputTokens: number;
  taskType: string;
  quality: string;
  repeatedPrefix: number;
  batchEligible: number;
  committedCapacityPercent: number;
};
type AiDraft = Workload & {
  inferredFields: string[];
};

const initialFormData: Workload = {
  provider: "OpenAI",
  model: "",
  monthlyRequests: 0,
  inputTokens: 0,
  outputTokens: 0,
  taskType: "",
  quality: "",
  repeatedPrefix: 0,
  batchEligible: 0,
  committedCapacityPercent: 0,
};

export default function WorkloadPage() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [workloads, setWorkloads] = useState<Workload[]>([]);
  const [formData, setFormData] = useState<Workload>(initialFormData);
  const [description, setDescription] = useState("");
const [isAnalyzing, setIsAnalyzing] = useState(false);
const [aiDrafts, setAiDrafts] = useState<AiDraft[]>([]);
const [aiError, setAiError] = useState("");

  const totalMonthlyCost = calculateTotalCost(workloads);

  useEffect(() => {
  const loadWorkloads = () => {
    try {
      const savedWorkloads = localStorage.getItem("workloads");

      if (savedWorkloads) {
        const parsed = JSON.parse(savedWorkloads);

        if (Array.isArray(parsed)) {
          setWorkloads(
            parsed.map((item) => ({
              ...item,
              committedCapacityPercent:
                Number(item.committedCapacityPercent) || 0,
            }))
          );
        }
      }
    } catch {
      console.error("Unable to load saved workloads.");
    } finally {
      setIsLoaded(true);
    }
  };

  const timeoutId = window.setTimeout(loadWorkloads, 0);

  return () => window.clearTimeout(timeoutId);
}, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("workloads", JSON.stringify(workloads));
    }
  }, [workloads, isLoaded]);
const handleAnalyzeWithAI = async () => {
  if (!description.trim()) {
    setAiError("Please describe your AI workload.");
    return;
  }

  setIsAnalyzing(true);
  setAiError("");
  setAiDrafts([]);

  try {
    const response = await fetch("/api/intake", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ description }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI analysis failed.");
    }

    const drafts: AiDraft[] = data.workloads.map(
      (item: {
        provider: string;
        model: string;
        monthlyRequests: number;
        inputTokens: number;
        outputTokens: number;
        taskType: string;
        qualityRequirement: string;
        repeatedPrefixPercent: number;
        batchEligiblePercent: number;
        inferredFields: string[];
      }) => ({
        provider: item.provider,
        model: item.model,
        monthlyRequests: item.monthlyRequests,
        inputTokens: item.inputTokens,
        outputTokens: item.outputTokens,
        taskType: (
          {
            Chat: "Chatbot",
            "Classification/Extraction": "Data Extraction",
            Summarization: "Summarization",
            "Code Generation": "Code Generation",
            "RAG/Q&A": "Chatbot",
            "Agentic/Multi-step": "Chatbot",
          } as Record<string, string>
        )[item.taskType] || "Chatbot",
        quality:
          item.qualityRequirement === "Must stay frontier"
            ? "High"
            : item.qualityRequirement === "Good enough is fine"
              ? "Medium"
              : "Low",
        repeatedPrefix: item.repeatedPrefixPercent,
        batchEligible: item.batchEligiblePercent,
        committedCapacityPercent: 0,
        inferredFields: item.inferredFields || [],
      })
    );

  setAiDrafts(drafts);
  } catch (error) {
    setAiError(
      error instanceof Error ? error.message : "Something went wrong."
    );
  } finally {
    setIsAnalyzing(false);
  }
};
  const handleAddWorkload = () => {
    if (!formData.model.trim()) {
      alert("Please enter a model name.");
      return;
    }

    if (formData.monthlyRequests <= 0) {
      alert("Monthly requests must be greater than 0.");
      return;
    }

    if (!formData.taskType || !formData.quality) {
      alert("Please select task type and quality requirement.");
      return;
    }

    if (
      formData.repeatedPrefix < 0 ||
      formData.repeatedPrefix > 100 ||
      formData.batchEligible < 0 ||
      formData.batchEligible > 100 ||
      formData.committedCapacityPercent < 0 ||
      formData.committedCapacityPercent > 100
    ) {
      alert("All percentages must be between 0 and 100.");
      return;
    }

    setWorkloads((previous) => [...previous, { ...formData }]);
    setFormData({ ...initialFormData });
  };

  const handleRemoveWorkload = (indexToRemove: number) => {
    setWorkloads((previous) =>
      previous.filter((_, index) => index !== indexToRemove)
    );
  };

  return (
    <main className="relative min-h-screen bg-transparent px-6 py-12 text-white">
      <div className="mx-auto max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-blue-400">
          CostEstimate / Workload
        </p>

        <h1 className="mt-4 text-3xl font-bold">
          Add Your AI Workload
        </h1>

        <p className="mt-2 text-slate-400">
          Enter your API usage details to discover cost-saving opportunities.
        </p>

        <div className="motion-card mt-10 space-y-6 rounded-2xl border border-white/10 bg-slate-900/70 p-8 shadow-2xl shadow-purple-950/10 backdrop-blur-xl">
          <div className="motion-card rounded-xl border border-blue-500/30 bg-blue-950/30 p-5 backdrop-blur-xl">
  <h2 className="text-xl font-semibold text-blue-400">
    Describe Your Workload with AI
  </h2>

  <p className="mt-2 text-sm text-slate-400">
    Describe your AI usage in plain English. Gemini will extract
    workload details for you to review.
  </p>

  <textarea
    value={description}
    onChange={(e) => setDescription(e.target.value)}
    maxLength={2000}
    rows={4}
    placeholder="Example: I use OpenAI for a chatbot with 50,000 monthly requests, around 1,000 input tokens and 500 output tokens per request..."
    className="mt-4 w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-white"
  />

  <p className="mt-1 text-right text-xs text-slate-500">
    {description.length}/2000
  </p>

  <button
    type="button"
    onClick={handleAnalyzeWithAI}
    disabled={isAnalyzing}
    className="mt-3 w-full rounded-lg bg-purple-600 py-3 font-semibold hover:bg-purple-700 disabled:opacity-50"
  >
    {isAnalyzing ? "Analyzing with Gemini..." : "Analyze with AI"}
  </button>

  {aiError && (
    <p className="mt-3 text-sm text-red-400">{aiError}</p>
  )}
</div>
{aiDrafts.length > 0 && (
  <div className="space-y-4 rounded-xl border border-purple-500/30 bg-purple-950/20 p-5">
    <h2 className="text-xl font-semibold text-purple-300">
      Review AI Extracted Workloads
    </h2>

    <p className="text-sm text-slate-400">
      Check and edit the extracted details before adding them.
      Inferred values should be verified.
    </p>

    {aiDrafts.map((draft, index) => (
      <div key={index} className="space-y-3 rounded-lg bg-slate-900 p-4">
        <h3 className="font-semibold">
          Workload {index + 1}
        </h3>
        {draft.inferredFields.length > 0 && (
  <p className="rounded-lg border border-yellow-500/30 bg-yellow-950/20 p-3 text-xs text-yellow-300">
    AI inferred these fields: {draft.inferredFields.join(", ")}.
    Please verify them before confirming.
  </p>
)}

        <label className="block text-sm text-slate-300">
          Provider
          <select
            value={draft.provider}
            onChange={(e) =>
              setAiDrafts((prev) =>
                prev.map((item, i) =>
                  i === index ? { ...item, provider: e.target.value } : item
                )
              )
            }
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2"
          >
            {[
              "OpenAI",
              "Anthropic",
              "Google Gemini",
              "Mistral",
              "DeepSeek",
              "Hosted Open-Weight",
            ].map((provider) => (
              <option key={provider}>{provider}</option>
            ))}
          </select>
        </label>

        {(
          [
            ["model", "Model"],
            ["monthlyRequests", "Monthly Requests"],
            ["inputTokens", "Average Input Tokens"],
            ["outputTokens", "Average Output Tokens"],
            ["repeatedPrefix", "Repeated Prefix (%)"],
            ["batchEligible", "Batch Eligible (%)"],
          ] as const
        ).map(([field, label]) => (
          <label key={field} className="block text-sm text-slate-300">
            {label}
            <input
              type={field === "model" ? "text" : "number"}
              min={field === "model" ? undefined : 0}
              max={
                field === "repeatedPrefix" || field === "batchEligible"
                  ? 100
                  : undefined
              }
              value={draft[field]}
              onChange={(e) =>
                setAiDrafts((prev) =>
                  prev.map((item, i) =>
                    i === index
                      ? {
                          ...item,
                          [field]:
                            field === "model"
                              ? e.target.value
                              : Number(e.target.value),
                        }
                      : item
                  )
                )
              }
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2"
            />
          </label>
        ))}
        <label className="block text-sm text-slate-300">
  Task Type
  <select
    value={draft.taskType}
    onChange={(e) =>
      setAiDrafts((prev) =>
        prev.map((item, i) =>
          i === index
            ? { ...item, taskType: e.target.value }
            : item
        )
      )
    }
    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2"
  >
    <option>Chatbot</option>
    <option>Code Generation</option>
    <option>Content Writing</option>
    <option>Summarization</option>
    <option>Data Extraction</option>
    <option>Classification</option>
  </select>
</label>

<label className="block text-sm text-slate-300">
  Quality Requirement
  <select
    value={draft.quality}
    onChange={(e) =>
      setAiDrafts((prev) =>
        prev.map((item, i) =>
          i === index
            ? { ...item, quality: e.target.value }
            : item
        )
      )
    }
    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2"
  >
    <option>High</option>
    <option>Medium</option>
    <option>Low</option>
  </select>
</label>
        <button
          type="button"
          onClick={() =>
            setAiDrafts((prev) => prev.filter((_, i) => i !== index))
          }
          className="text-sm text-red-400"
        >
          Remove this draft
        </button>
      </div>
    ))}

    <button
      type="button"
      onClick={() => {
        const invalid = aiDrafts.some(
          (item) =>
            !item.model.trim() ||
            item.monthlyRequests <= 0 ||
            item.inputTokens < 0 ||
            item.outputTokens < 0 ||
            item.repeatedPrefix < 0 ||
            item.repeatedPrefix > 100 ||
            item.batchEligible < 0 ||
            item.batchEligible > 100
        );

        if (invalid) {
          setAiError("Please correct invalid workload details first.");
          return;
        }

        setWorkloads((prev) => [...prev, ...aiDrafts]);
        setAiDrafts([]);
        setAiError("");
        setDescription("");
      }}
      className="w-full rounded-lg bg-green-600 py-3 font-semibold hover:bg-green-700"
    >
      Confirm and Add Workloads
    </button>
  </div>
)}
          <div>
            <label className="mb-2 block text-sm text-slate-300">
              AI Provider
            </label>
            <select
              value={formData.provider}
              onChange={(e) =>
                setFormData({ ...formData, provider: e.target.value })
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3"
            >
              <option>OpenAI</option>
              <option>Anthropic</option>
              <option>Google Gemini</option>
              <option>Mistral</option>
              <option>DeepSeek</option>
              <option>Hosted Open-Weight</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Model Name
            </label>
            <input
              type="text"
              value={formData.model}
              onChange={(e) =>
                setFormData({ ...formData, model: e.target.value })
              }
              placeholder="e.g. gpt-6.2-sol"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Monthly Requests
            </label>
            <input
              type="number"
              min="0"
              value={formData.monthlyRequests}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  monthlyRequests: Number(e.target.value),
                })
              }
              placeholder="e.g. 100000"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3"
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Average Input Tokens
              </label>
              <input
                type="number"
                min="0"
                value={formData.inputTokens}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    inputTokens: Number(e.target.value),
                  })
                }
                placeholder="e.g. 1000"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Average Output Tokens
              </label>
              <input
                type="number"
                min="0"
                value={formData.outputTokens}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    outputTokens: Number(e.target.value),
                  })
                }
                placeholder="e.g. 500"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Task Type
            </label>
            <select
              value={formData.taskType}
              onChange={(e) =>
                setFormData({ ...formData, taskType: e.target.value })
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3"
            >
              <option value="">Select task type</option>
              <option>Chatbot</option>
              <option>Code Generation</option>
              <option>Content Writing</option>
              <option>Summarization</option>
              <option>Data Extraction</option>
              <option>Classification</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Quality Requirement
            </label>
            <select
              value={formData.quality}
              onChange={(e) =>
                setFormData({ ...formData, quality: e.target.value })
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3"
            >
              <option value="">Select quality level</option>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Repeated Prefix (%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={formData.repeatedPrefix}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  repeatedPrefix: Number(e.target.value),
                })
              }
              placeholder="e.g. 30"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Batch-Eligible Requests (%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={formData.batchEligible}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  batchEligible: Number(e.target.value),
                })
              }
              placeholder="e.g. 40"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Committed Capacity Eligible Usage (%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={formData.committedCapacityPercent}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  committedCapacityPercent: Number(e.target.value),
                })
              }
              placeholder="e.g. 50"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3"
            />
            <p className="mt-2 text-xs text-slate-400">
              Estimated 20% discount on eligible normal, non-cached usage.
              This is an assumption, not a guaranteed provider discount.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddWorkload}
            className="w-full rounded-lg bg-blue-600 py-3 font-semibold hover:bg-blue-700"
          >
            Add Workload
          </button>
        </div>

        {workloads.length > 0 && (
          <div className="mt-8 space-y-4">
            <div className="rounded-xl border border-blue-500/30 bg-blue-950/30 p-6">
              <p className="text-sm text-slate-400">
                Total Estimated Monthly Cost
              </p>

              <p className="text-yellow-400">
                Workload Count: {workloads.length}
              </p>

              <h2 className="mt-2 text-3xl font-bold text-blue-400">
                ${totalMonthlyCost.toFixed(2)}
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                Based on your added workloads
              </p>
            </div>

            <h2 className="text-xl font-semibold">Added Workloads</h2>

            {workloads.map((workload, index) => (
              <div
                key={index}
                className="motion-card rounded-xl border border-white/10 bg-slate-900/70 p-5 backdrop-blur-xl"
              >
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-semibold">
                    {workload.provider} — {workload.model}
                  </h3>

                  <button
                    type="button"
                    onClick={() => handleRemoveWorkload(index)}
                    className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold hover:bg-red-700"
                  >
                    Remove
                  </button>
                </div>

                <p className="mt-2 text-sm text-slate-400">
                  {workload.monthlyRequests.toLocaleString()} requests/month ·{" "}
                  {workload.taskType} · {workload.quality} quality
                </p>

                <p className="mt-2 text-sm text-yellow-400">
                  Input Tokens: {workload.inputTokens} · Output Tokens:{" "}
                  {workload.outputTokens}
                </p>

                <p className="mt-2 text-sm text-slate-400">
                  Repeated Prefix: {workload.repeatedPrefix}% · Batch:{" "}
                  {workload.batchEligible}% · Committed Capacity:{" "}
                  {workload.committedCapacityPercent}%
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
