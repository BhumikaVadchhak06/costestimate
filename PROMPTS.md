# AI Intake Prompts

## Purpose

CostEstimate includes a natural-language intake feature that helps users describe their AI workload in plain English. The intake endpoint uses Gemini to interpret the description and return structured workload information.

## Example user input

"I need a chatbot for approximately 10,000 requests per month. Each request uses around 1,000 input tokens and 500 output tokens. I want high-quality responses."

## Expected information

The intake feature is designed to identify relevant workload details, including:

- Provider and model, when specified.
- Task type.
- Monthly request volume.
- Average input tokens.
- Average output tokens.
- Quality preference.
- Repeated input prefix or caching information, when specified.
- Batch eligibility, when specified.

## Prompt design principles

The intake instructions should:

1. Interpret only the information supplied by the user.
2. Avoid inventing exact workload measurements.
3. Return structured data that matches the application's expected schema.
4. Use valid task and quality categories.
5. Handle missing or ambiguous information safely.
6. Keep the output concise and machine-readable.
7. Allow the user to review and correct inferred values.

## Output validation

The API uses a structured response schema and validates the user's description before sending it to the model.

Current safeguards include:

- Maximum description length of 2,000 characters.
- Empty-input validation.
- A daily per-IP request limit.
- A shared estimated daily budget reservation.
- Response validation before returning the result.

The application also supports manual workload entry so that users are not dependent on AI intake.

## Representative edge case

Input:

"I want an AI assistant for my business. It should answer customer questions."

This description does not provide monthly request volume or token usage. A reliable intake system should not pretend that these values are known. Missing values should be identified for user review or supplied through manual input.

This is a representative edge case used to explain the validation requirement, not a claim that it was a recorded production failure.

## Cost and latency controls

The current implementation uses:
- A maximum input length of 2,000 characters.
- A maximum of 10 requests per IP per day using an in-memory limiter.
- An estimated reservation of $0.05 per request.
- A shared estimated daily reservation limit of $5.
- A constrained structured response.

The budget reservation is an estimate, not a real-time measurement of Gemini billing. The in-memory IP limiter is suitable only for a prototype and should be replaced with shared persistent rate limiting before production deployment.

## Known limitation

During live testing, the Gemini endpoint returned a 503 service-unavailable response. The application handled the failure with an error response, but successful live inference could not be consistently verified during that test.

