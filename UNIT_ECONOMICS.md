# Unit Economics

## Purpose

This document describes the main economic considerations for operating CostEstimate. It is an initial product analysis, not a financial forecast based on actual paying customers.

## Product value

CostEstimate helps users estimate LLM spending and identify possible cost reductions. Its value comes from making model costs easier to understand and helping teams compare alternatives before making infrastructure decisions.

The product may eventually support a paid SaaS model, consulting leads, or a combination of both. No revenue is assumed in the current prototype.

## Main cost drivers

Potential operating costs include:

1. **LLM API usage:** Gemini is used by the natural-language workload intake feature.
2. **Hosting:** The Next.js application requires hosting and compute resources.
3. **Database:** Supabase stores submitted lead information and estimated daily AI budget reservations.
4. **Email delivery:** Resend sends lead notification emails.
5. **Monitoring and maintenance:** Production operation requires error monitoring, security reviews, and pricing updates.

Some services offer free tiers, but free-tier availability and limits can change. A production cost estimate must use the actual usage and provider plans.

## LLM cost control

The current intake endpoint uses a fixed estimated reservation of $0.05 per request and a shared daily reservation limit of $5.

This is a protective estimate, not a guaranteed hard cap on actual provider billing. Actual Gemini usage may differ from the reserved amount. A production system should record actual token usage and reconcile it with provider billing data.

The application also has an in-memory per-IP request limit. This is not reliable across multiple application instances and should be replaced with persistent shared rate limiting.

## Potential revenue models

Possible future revenue models include:

- A free tier with limited workload estimates.
- A paid subscription for saved workloads and advanced comparisons.
- Team plans for shared workload analysis.
- Consulting or optimization services for larger AI workloads.

These are possible business models, not features or revenue streams currently validated by paying customers.

## Contribution margin

A future paid plan's contribution margin can be calculated as:

`Contribution margin = Revenue - Variable costs`

Variable costs may include LLM inference, hosting usage, database usage, and email delivery. Payment processing fees should also be included if subscriptions are introduced.

A reliable margin estimate requires real data on customer usage, subscription conversion, and infrastructure consumption.

## What must be measured next

Before setting subscription prices, CostEstimate should measure:
- Average AI intake requests per active user.
- Average token usage per intake request.
- Hosting cost per active user.
- Database and email costs.
- User retention.
- Conversion from free usage to paid plans.

The immediate goal is to validate that developers find the cost estimates useful. Pricing and revenue assumptions should be based on actual user behaviour rather than invented market demand.

