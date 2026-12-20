# Model Tiers

## Purpose

CostEstimate groups AI models into three workload quality levels: High, Medium, and Low. The purpose is to help users compare the cost of using different models for the same workload.

These tiers are application-level recommendations. They are not official provider rankings or guarantees of model quality.

## Quality levels

### High quality

Intended for workloads where response quality, complex reasoning, accuracy, or instruction following is especially important.

Typical workloads:
- Complex code generation.
- Multi-step reasoning.
- Detailed content generation.
- Difficult data extraction.
- Responses requiring more careful interpretation.

Trade-off: These models may have higher token costs, so they should be selected when the additional capability is useful.

### Medium quality

Intended for general-purpose workloads that need a balance between response quality, speed, and cost.

Typical workloads:
- General chatbots.
- Everyday code assistance.
- Summarization.
- Standard content writing.
- Routine data extraction.

Trade-off: This tier aims to balance cost and capability for common applications.

### Low quality

Intended for simpler, repetitive, and cost-sensitive workloads where a smaller or less expensive model may be sufficient.

Typical workloads:
- Classification.
- Simple extraction.
- Short summaries.
- Basic question answering.
- Repetitive text transformations.

Trade-off: Lower-cost models may be less suitable for complex instructions or tasks requiring nuanced reasoning.

## Routing approach

The model-routing module uses task type and requested quality level to select a recommended model.

The supported task categories include:
- Chatbot
- Code Generation
- Content Writing
- Summarization
- Data Extraction
- Classification

The routing rules are maintained in `lib/model-routing.ts`.

The recommendation is intended to be a starting point. Users should evaluate the suggested model with representative inputs before using it in production.

## Evaluation considerations

A model should not be classified only by its price. A proper evaluation should consider:

1. Output correctness.
2. Instruction-following ability.
3. Task-specific performance.
4. Latency.
5. Input and output token cost.
6. Reliability for the intended workload.

## Limitations

The current tiers are heuristic routing categories, not the result of a complete independent benchmark across all supported providers.

Actual quality depends on the prompt, task, model version, context length, and evaluation dataset. Future improvements should include representative test datasets, task-specific quality measurements, and latency benchmarks.

