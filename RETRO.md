# RETRO.md

## 1. The hardest bug I hit, and how I found it

One of the hardest issues I faced was while connecting the lead submission API to Supabase. The API route was receiving the submitted details, but the database insert was failing with a permission error: `permission denied for table leads`.

Initially, I suspected that the Supabase URL, API key, or request body might be incorrect. I checked the environment variables, reviewed the server-side Supabase client, and tested the API independently using PowerShell with a sample POST request. The request reached the API correctly, so the problem was not the frontend form or the request format.

I then investigated the database permissions and Row Level Security configuration. I had initially experimented with a public anonymous INSERT policy, but I did not want the application to depend on allowing unauthenticated database writes directly from the browser. I moved the database operation to the server using the Supabase secret key and checked the required database grants.

The issue was resolved by granting the `service_role` the necessary schema usage and INSERT permission. After that, I repeated the POST request and received a successful response. I also verified that the lead was stored in Supabase.

This experience taught me that a successful API request does not automatically mean the database operation has the correct permissions. I learned to investigate each layer separately instead of changing several things at once.

## 2. A decision I reversed during the week, and what changed my mind

One decision I changed during development was how the application should insert lead information into Supabase.

My initial approach involved creating a public anonymous INSERT policy for the leads table. It seemed like a simple way to let the application submit form details without requiring users to sign in. However, after considering the security implications, I realised that allowing public database writes was not the best approach for collecting business leads.

I reconsidered the design and moved the database operation to the server-side API route. The browser now sends the form data to the application API, and the server uses the Supabase secret key to perform the database insertion. I also kept Row Level Security enabled and removed the public anonymous INSERT policy.

This required additional configuration because the server role needed the appropriate database permissions. I resolved that by granting the necessary schema usage and table INSERT permission to `service_role`.

The change made the architecture slightly more involved, but it provided a clearer security boundary. Sensitive credentials remain on the server rather than being exposed to the browser.

The main lesson was that the easiest implementation is not always the best implementation. I should consider security and maintainability while making architectural decisions, rather than treating them as improvements to add at the end.

## 3. How my intake prompt evolved

The natural-language intake feature was designed to let users describe their AI workload without manually filling in every field. For example, a user might write:

> "I need a chatbot for around 10,000 requests per month. Each request uses approximately 1,000 input tokens and 500 output tokens. I need high-quality responses."

A weakness in an early, less constrained approach to intake is that natural-language descriptions can leave important details unspecified. A user might provide only the task and monthly request volume, without mentioning token usage, provider, model, or quality preference. Simply asking an LLM to return structured data can result in missing fields, assumptions, or values that do not match the application's expected format.

I addressed this by making the intake more structured. I defined an expected JSON schema for the workload fields and added input checks, including a maximum description length of 2,000 characters. The API also checks that the generated response is usable before returning it to the application.

The application should not silently treat every inferred value as a confirmed user choice. Inferred information needs to be reviewable, and users should be able to correct it or use manual workload entry instead.

The example above is a representative edge case illustrating the prompt and validation problem, rather than a preserved copy of an original failed test input.

I learned that prompt engineering is not only about writing better instructions. It also requires a clear output contract, validation, and a fallback when the model cannot provide a reliable result.

## 4. How I used AI coding tools

I mainly used ChatGPT as an AI coding assistant during this project. I used it to understand unfamiliar errors, plan implementation steps, review code, explain Next.js and Supabase concepts, and help develop features such as the cost engine, model routing, AI intake, and lead capture.

It was particularly useful when I was working with technologies that I had not connected together before. Instead of relying only on explanations, I also used terminal commands, API requests, automated tests, and production builds to check whether the suggested changes actually worked.

I did not trust generated code automatically. I checked environment variable names, reviewed database permissions, avoided exposing secret keys, and ran linting, tests, and builds after important changes.

One example was a Next.js route configuration suggestion involving an explicit Node.js runtime. The project had Cache Components enabled, and that configuration was incompatible with the project's Next.js setup. The build exposed the problem, so I removed the unnecessary runtime declaration rather than assuming the suggested code was correct.

I also learned not to treat a successful build as proof that every external integration works. My Gemini intake endpoint encountered a 503 service-unavailable response during live testing, even though the application passed its build and lint checks.

Overall, AI helped me work through problems faster, but testing and understanding the changes remained my responsibility.

## 5. Self-rating

- **Discipline — 8/10:** I consistently worked through implementation, testing, debugging, and documentation, even when tasks became challenging.
- **Code quality — 7/10:** I separated important logic into reusable modules and added automated tests, but some areas still need stronger validation and production-level improvements.
- **Design sense — 8/10:** I focused on creating a clean, understandable interface with clear workload inputs and cost results.
- **Problem-solving — 8/10:** I investigated errors systematically, tested individual components, and adjusted implementations when the original approach did not work.
- **Product thinking — 7/10:** I considered user needs such as cost visibility, model recommendations, lead capture, and budget controls, but I still need real user feedback to validate the product decisions.