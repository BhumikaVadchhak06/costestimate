# CostEstimate — LLM Cost Optimizer

CostEstimate is an AI workload cost optimization platform that helps teams estimate their monthly LLM spending and identify opportunities to reduce costs. It analyzes workload configurations, model pricing, caching, batch processing, committed capacity, and quality-based model routing.

## Features

- **Multi-provider support:** OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and hosted open-weight models.
- **Workload configuration:** Define monthly requests, input/output tokens, task type, and quality requirements.
- **AI workload intake:** Convert natural-language workload descriptions into structured data using Google Gemini.
- **Cost estimation:** Calculate estimated monthly spending using model-specific pricing.
- **Optimization engine:** Estimate savings from caching, batch processing, committed capacity, and model routing.
- **Results dashboard:** Compare current and optimized costs with monthly and annual savings.
- **Lead capture:** Store contact submissions in Supabase and send email notifications through Resend.
- **Usage protection:** Apply request limits and a shared daily LLM budget reservation.

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | Application framework |
| React 19 | User interface |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| Google Gemini API | AI workload extraction |
| Supabase | Lead storage and budget reservation |
| Resend | Email notifications |
| tsx / Node.js test runner | Automated tests |

## Getting Started

### Prerequisites

- Node.js
- npm
- Google Gemini API key
- Supabase project
- Resend account and API key

### 1. Clone the repository

```bash
git clone YOUR_PUBLIC_GITHUB_REPOSITORY_URL
cd costestimate
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key

NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
SUPABASE_SECRET_KEY=your_supabase_secret_key

RESEND_API_KEY=your_resend_api_key
CONTACT_EMAIL=your_contact_email
```

Keep `.env.local` private. Never commit secret keys to GitHub.

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available Commands

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm test` | Run automated tests |

## Project Structure

```text
costestimate/
├── app/
│   ├── api/
│   │   ├── intake/
│   │   │   └── route.ts
│   │   └── leads/
│   │       └── route.ts
│   ├── components/
│   ├── results/
│   │   └── page.tsx
│   ├── workload/
│   │   └── page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── lib/
│   ├── supabase/
│   ├── cost-engine.ts
│   ├── cost-engine.test.ts
│   ├── model-routing.ts
│   ├── model-routing.test.ts
│   └── pricing.ts
├── public/
├── package.json
└── README.md
```

## Testing

The current automated tests cover:

- Normal cost calculations.
- Unknown model handling.
- Batch pricing.
- Caching and batch discount handling.
- Committed-capacity savings.
- Model-routing rules.

Latest verified test results:

- Cost engine: 9 passed, 0 failed.
- Model routing: 18 routing rules verified.
- ESLint: passed.
- TypeScript compilation: passed.
- Production build: passed.

Run:

```bash
npm test
```

See [TESTS.md](./TESTS.md) for detailed results and limitations.

## Architecture and Design Decisions

1. **Separate cost engine:** Cost calculations are separated from UI components for easier testing and maintenance.
2. **Centralized pricing data:** Model pricing is maintained separately from calculation logic.
3. **Discount accuracy:** Unsupported stacking of batch and caching discounts is prevented.
4. **Local workload storage:** Workload configurations are stored in browser local storage.
5. **Server-side secrets:** External API secrets are kept on the server and are not exposed to browser code.

## Screenshots

Add at least three screenshots captured from the actual application:

| Screen | Screenshot |
|---|---|
| Home page | `screenshots/home.png` |
| Workload configuration | `screenshots/workload.png` |
| Results dashboard | `screenshots/results.png` |

## Demo Video

**Demo video:** TODO — add a recorded application walkthrough.

The walkthrough should demonstrate workload creation, AI intake, cost estimation, optimization results, and lead submission.

## Deployment

**Live application:** TODO — add deployed application URL.

**Public GitHub repository:** TODO — add public repository URL.

Deployment and public repository publication are required for final submission.

## Known Limitations

- AI intake depends on Gemini API availability and quota.
- The current per-IP rate limiter uses in-memory storage and is intended for the MVP.
- Daily LLM budget protection uses estimated request reservations, not actual provider billing data.
- Pricing and savings are estimates based on configured pricing data and user-provided workload information.
- Dedicated automated tests for AI intake validation still need to be added.

## License

A license has not yet been selected.