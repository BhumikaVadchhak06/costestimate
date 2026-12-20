# Product Metrics

## Purpose

This document defines the metrics that can be used to understand CostEstimate's usage, product effectiveness, and future growth. These are proposed measurement definitions, not claims about achieved performance.

## North-star metric

**Weekly completed workload analyses**

A completed workload analysis occurs when a user enters or imports workload information and reaches the results page with a cost estimate.

This metric represents meaningful product usage more accurately than page views alone.

## Acquisition metrics

- Website visits: number of visits to the landing page.
- Unique visitors: estimated distinct visitors during a measurement period.
- Traffic source: where visitors discovered the product.
- Landing-page conversion: percentage of visitors who start a workload.

## Activation metrics

- Workload creation rate: percentage of visitors who create a workload.
- Intake completion rate: percentage of AI intake attempts that return usable structured data.
- Results completion rate: percentage of started workloads that reach the results page.
- Manual fallback rate: percentage of users who choose manual entry instead of AI intake.

## Engagement metrics

- Workloads created per active user.
- Results-page visits.
- Model recommendation interactions.
- Returning users.
- Repeat workload analyses.

## Business metrics

- Lead form submission rate.
- Number of valid leads.
- Lead-to-consultation conversion rate, once consultations are tracked.
- Paid conversion rate, if a paid plan is introduced.

## Reliability and cost metrics

- AI intake error rate.
- Gemini API response latency.
- Estimated LLM cost per successful intake.
- Actual provider spend, when billing data becomes available.
- API error rate.
- Lead submission success rate.

## Measurement plan

The first measurement stage should focus on completed workload analyses, intake success, and lead submissions. These metrics can show whether visitors understand the product and receive useful results.

The next stage should measure repeat usage and model recommendation interactions. This can help determine whether users return to compare different workloads or simply use the tool once.

For reliability, API failures and latency should be recorded separately from user-facing conversion metrics. A provider outage should not be interpreted as a lack of user interest.

## Current limitations

A complete analytics system and verified product usage baseline have not yet been established. No conversion, retention, or revenue results are claimed in this document.

Future measurement should use privacy-conscious analytics, avoid collecting sensitive prompt content, and clearly distinguish estimated costs from actual provider billing.

