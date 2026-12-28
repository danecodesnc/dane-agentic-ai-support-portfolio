# Recruiter-first portfolio upgrade — December 28, 2026

## What a recruiter sees first
A branded, personal introduction and a plain-language statement of the work: helping customers when software fails, investigating the cause, explaining the next steps, and involving a human when a decision carries risk. Three silent, interactive walkthrough previews use the same fictional support rules as the actual browser demonstration (connection issue, duplicate order, reliability tests); no audio or credentials needed. Pause, replay, choose another story or move directly into the working demonstration. The responsive site does not run an external AI model. Seven visibly labeled examples sit below a brief description of the author’s enterprise communications-tax support experience.

## What has changed
- The integration lab traces five fictional ERP-to-SaaS cases including credentials, payload mapping, ambiguous timeout/duplicate order, rate limiting and insufficient evidence. No actual ERP platform or production account is connected. No transactions are created or replayed.
- The evaluation lab executes 20 labeled synthetic tickets and compares category, priority, escalation decisions and evidence scope with expected results. The cases are deliberately curated to test this demo's documented behaviors, not an independent real-world accuracy benchmark. The same fixtures are evaluated by the browser and Python rules. All 20 pass in this version; eight require human review. Report actual results rather than claiming 100% model accuracy.
- The Python backend now refuses to use another fictional account's unrelated request logs. High-risk terms align across routing and investigation. Local REST endpoints expose the evaluation and ERP samples. A separate n8n workflow uses the HTTP endpoint, validates the result and produces a no-write routing preview; local API request verified, but execution in a real n8n runtime has not yet been verified.
- Live-model verification now requires provider-reported model and response identifiers, a successful approved tool call, completion, token counts, latency and zero external actions; deterministic high-risk policy remains separate. Credential-gated live run remains unverified. No external model request was made in this upgrade.

## Verification notes
- JavaScript and Python regression tests: rerun in CI before publishing.
- Desktop Chromium: manually checked opening screen/replay/pause, integration lab duplicate case, 20 evaluation rows, 401 investigation, P1 review, engineering handoff, and API diagnostics. Browser console extension warnings are unrelated to the app; no app error was observed in those checks. Responsive CSS implemented; actual mobile device viewport still needs review.
- No credentials or actual customer records are included. The browser demo is independent from Avalara systems.

## Employer rationale
Enterprise support roles increasingly emphasize hands-on agent construction, model integration, Python automation, token controls, n8n, evidence-based debugging, accurate agent evaluations, read-only tools, technical communication and measured automation. Relevant examples (for skills research, not vetted applications): [Gong Tier 3 support](https://job-boards.greenhouse.io/gongio/jobs/4728428006), [DoorDash technical support](https://job-boards.greenhouse.io/doordashusa/jobs/7085669), [Avalara Staff Business Systems Analyst](https://careers.avalara.com/careers-home/jobs/16942?lang=en-US). The synthetic integration lab cannot replace years of direct ERP experience.
