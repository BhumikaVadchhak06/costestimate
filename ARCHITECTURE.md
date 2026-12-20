# ARCHITECTURE.md

## 1. System Overview

CostEstimate is a Next.js-based LLM cost optimization application. It allows users to configure AI workloads, estimate monthly spending, and explore potential cost reductions through model routing and pricing optimizations.

The application uses a client-server architecture:

- **Frontend:** Collects workload information and displays cost estimates.
- **Backend API:** Handles AI workload extraction and lead submissions.
- **Cost engine:** Calculates current and optimized workload costs.
- **External services:** Gemini for natural-language extraction, Supabase for lead storage and budget reservation, and Resend for email notifications.

## 2. Architecture Diagram

```mermaid
flowchart TD
    A[User] --> B[Next.js Frontend]
    B --> C[Workload Configuration]
    C --> D[Browser Local Storage]
    B --> E[Cost Engine]
    E --> F[Pricing Data]
    E --> G[Model Routing]
    E --> H[Results Dashboard]
    B --> I[AI Intake API]
    I --> J[Daily Budget Reservation]
    J --> K[Supabase]
    I --> L[Google Gemini API]
    B --> M[Lead API]
    M --> K
    M --> N[Resend Email Service]
```

## 3. Technology Stack

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | Next.js 16, React 19 | User interface and pages |
| Styling | Tailwind CSS | Responsive design |
| Language | TypeScript | Type-safe application logic |
| AI | Google Gemini API | Natural-language workload extraction |
| Database | Supabase | Lead storage and daily budget tracking |
| Email | Resend | Lead notification emails |
| Testing | tsx and Node.js test runner | Automated tests |

## 4. Application Flow

### Step 1: Workload Input

Users configure workloads through the workload page or provide a natural-language description through the AI intake feature.

Workload information includes:

- Provider and model.
- Monthly request volume.
- Input and output tokens.
- Task type.
- Quality requirement.
- Repeated-prefix percentage.
- Batch eligibility.
- Committed capacity percentage.

### Step 2: AI Workload Extraction

The frontend sends a description to `/api/intake`.

The backend:

1. Validates the request.
2. Checks the per-IP daily request limit.
3. Reserves an estimated amount against the shared daily LLM budget in Supabase.
4. Sends the description to Google Gemini.
5. Requests structured JSON output.
6. Validates extracted workload fields.
7. Returns structured workload information to the frontend.

The AI intake uses a maximum description length of 2,000 characters and a maximum generated output of 2,000 tokens.

### Step 3: Cost Calculation

The cost engine uses workload details and model pricing to calculate:

- Input token costs.
- Output token costs.
- Cached input costs.
- Batch pricing.
- Estimated committed-capacity savings.

Unsupported combinations of discounts are not stacked.

### Step 4: Model Routing

The model-routing module evaluates task type and quality requirements to identify alternative models.

The application compares the original workload cost with the estimated optimized cost.

### Step 5: Results Dashboard

The results page displays:

- Current monthly spending.
- Optimized monthly spending.
- Additional monthly savings.
- Estimated annual savings.
- Optimization breakdown.
- Lead capture form.

### Step 6: Lead Submission

The frontend sends contact information to `/api/leads`.

The backend validates the submission, stores it in Supabase using server-side credentials, and sends an email notification through Resend when configured.

## 5. Data Storage

| Data | Storage |
|---|---|
| Workload configurations | Browser local storage |
| Lead information | Supabase `leads` table |
| Daily LLM budget reservations | Supabase `llm_daily_budget` table |
| Pricing information | `lib/pricing.ts` |
| Model-routing rules | `lib/model-routing.ts` |

Secret credentials are maintained in environment variables and should never be committed to source control.

## 6. LLM Cost and Latency Controls

The AI intake API includes the following controls:

- Maximum input length of 2,000 characters.
- Maximum output token setting of 2,000.
- Structured JSON response schema.
- Temperature set to 0.1.
- Per-IP daily request limit of 10.
- Shared daily estimated budget reservation of $5.
- Estimated reservation of $0.05 per request.

The budget reservation is performed atomically through a Supabase database function to prevent concurrent requests from exceeding the configured reservation limit.

The reservation is an estimated safeguard, not a real-time provider billing meter.

## 7. Security Considerations

- Gemini API calls are performed server-side.
- Supabase secret credentials are restricted to server-side code.
- Lead records use server-side database access.
- Supabase Row Level Security is enabled for relevant tables.
- Request input is validated before processing.
- Daily budget reservations are enforced by a database function.
- Environment files are excluded from Git commits.

## 8. Scaling to 10,000 Daily Users

The current implementation is an MVP and would require additional infrastructure before handling 10,000 daily users reliably.

Potential improvements include:

1. Deploying the application on scalable infrastructure.
2. Replacing the in-memory IP limiter with Redis or another shared rate-limiting service.
3. Adding authenticated workload persistence when users need cross-device access.
4. Monitoring actual Gemini API usage and provider billing.
5. Adding request timeouts, controlled retries, and observability.
6. Using background processing for expensive or long-running tasks.
7. Adding database indexes, connection management, and monitoring.
8. Running automated integration and load tests.

## 9. Current Limitations

- The per-IP request limiter is in-memory and resets when the server restarts.
- AI intake availability depends on the external Gemini service.
- Daily LLM protection is based on estimated reservations rather than actual billed usage.
- Workload configurations are stored locally in the browser.
- Production-scale load testing has not yet been performed.

## 10. Conclusion

CostEstimate separates the user interface, cost calculation logic, model-routing rules, and external API integrations. This structure supports independent testing and makes future improvements easier while keeping the current MVP implementation relatively simple.