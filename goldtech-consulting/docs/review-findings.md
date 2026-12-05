# Architecture and code review

Baseline: main at 9a3e6c7. Scope: React site, Sanity content, contact flow, and release checks. The React Router dependency update is separate. This review describes checked-in code; the live revision was not verified.

## P1: Verify contact delivery before reporting success

Both site lanes use the [shared contact section](../src/components/shared/BaseApp.js#L123-L129). The [submit handler](../src/components/contact/ContactSection.js#L138-L165) waits two seconds and shows success without requesting a delivery service. The [test](../src/components/contact/ContactSection.test.js#L139-L166) validates the success UI, not delivery.

Confirm the intended form endpoint and payload. Use one contact client for both lanes; display success only after acceptance, preserve input on failure, and leave a visible email fallback. If no endpoint is ready, use the email link instead of simulated submission. Test payload, acceptance, and failure with a test endpoint.

## P2: Fall back when one Sanity configuration is missing

The [loader](../src/sanity/loaders.js#L31-L65) falls back to bundled content when a request throws, but returns empty sections for a successful response with no published configuration. Fall back for the affected lane only, preserving valid data in the other lane. Test each lane independently plus request failure. Define separately whether an empty services list is intentional.

## P2: Align release checks with the deployment path

The [README](../../README.md#L135-L150) describes deployment and automated checks, but the checked-in [workflow](../../.github/workflows/codeql.yml#L12-L48) does not run the app tests or build, and some [scripts](../package.json#L52-L70) point to untracked LCP/image tooling. Additional checks may exist outside the repo. Confirm the hosting and SPA rewrite owner, repair or remove stale scripts, and add a PR check that runs npm ci, the app tests, and the production build using the production Node version. Smoke-test direct links and the contact flow on a preview.

Keep the current React/Sanity stack while addressing these issues. A framework migration is not required.

Verification: source and test inspection only; no production submissions or hosting changes.
