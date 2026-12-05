# Repo audit: PR #37

Scope: public intake, routing, CMS resilience, browser accessibility, search metadata, build/test setup, hosting handoffs, and dependency management. Reviewed against the PR's hero/case-study baseline. This is not a production security assessment or a deployment.

## Changes in this PR

| Area | Finding | Resolution |
| --- | --- | --- |
| Lead intake | The form simulated a send and cleared the visitor's input without delivering it. | Use the published lane email as a clearly labeled email action. No false success, background request, or guessed integration. An absent address does not produce an empty link. |
| CMS lane fallback | A successful query with one missing site config returned a partial shape and broke consumers on that lane. | Use bundled content only for each missing lane; preserve the published lane. |
| CMS partial outage | One failed services request could discard the other valid site/config results. | Preserve successful results and use bundled services only for the failed lane. A successful empty services list stays empty. |
| Missing CMS setup | Sanity initialization could fail before the loader got a chance to use bundled content. | Run without a project ID using the bundled fallback; the provider also falls back if a loader module fails. |
| Duplicate CMS fetches | Concurrent callers could fetch the same homepage data repeatedly. | Share the pending homepage request and cache its result. |
| Article lookup | A miss in the cached blog list could block a direct article lookup. | Check detail on a cache miss; show a real empty state for the index and ignore updates after unmount. |
| Route transitions | An old service/article could flash at the new URL; a rejected import could leave stale content behind. | Tie loaded state to the requested route and settle rejected requests to a not-found view. |
| Keyboard and landmarks | Several links wrapped buttons; the shared button intercepted native keyboard behavior; section headers acted as page banners. | Use one interactive element per navigation action, retain native button behavior, and remove extra section banner landmarks. |
| Motion preference | The background canvas could initialize for desktop users requesting reduced motion. | Skip the canvas under reduced motion. |
| Indexing | The default canonical used the host that redirects to www. Not-found and legacy confirmation views were indexable. | Match the live redirect and sitemap, and mark non-content views noindex. |
| Toolchain | Frontend package advertised Node 18 despite React Router 7 requiring Node 20+. | Align the declared minimum and use Node 24 as the reproducible local/CI version. |
| Test reliability | Router package exports, missing providers, and stale pre-CMS copy assumptions kept tests from exercising current behavior. | Fix the harness and verify current routes, contact behavior, CMS fallbacks, and search metadata. Replace tests for the retired simulated form with behavior tests for the email path. |
| Release checks | The repository had code scanning but no visible frontend PR test/build workflow. | Add a read-only frontend PR workflow with clean install, tests, and build. This does not make the check required in branch protection. |

## Next decisions, in priority order

1. **Real contact delivery:** Confirm a monitored destination and hosting owner. Then add a server-owned delivery endpoint, with integration tests, failure handling, and an authorized preview submission. Do not deploy the legacy sample handler to make this PR work.
2. **Production routing:** Confirm Vercel's SPA rewrites, actual 404 responses, and deployment ownership. The repo contains an Express HTML wrapper and a static-host redirect file; neither alone establishes the live serving path. Validate direct service and article links after deployment.
3. **Sitemap and publishing:** Define whether Sanity or version control owns published service/article URLs. Generate the sitemap and redirect list from that source; avoid automatically republishing missing CMS content without an editorial rule.
4. **Portfolio dialog:** Add robust focus containment and focus restoration and test it in a browser. Define a broken-image fallback for a URL that was configured but no longer serves an image. NightPulse still needs a public demo or approved image.
5. **Build and style sources:** Make Tailwind generation part of one reproducible build path. The app currently relies on checked-in utility CSS plus build tooling, so adding a class alone does not establish that its intended breakpoint works.
6. **Maintenance scripts:** Decide whether to restore or remove LCP/image scripts referenced in package.json but absent from Git, and document which server is supported.
7. **Content Studio:** Add a separate Studio install/build job, schema compatibility coverage, and explicit app/Studio rollout order. The frontend workflow deliberately doesn't deploy either surface.
8. **Dependency modernization:** Migrate the legacy frontend toolchain separately, based on the now-executable behavior tests. Avoid bundling framework, Sanity, and hosting migrations into this PR.
9. **Performance and accessibility baselines:** Measure both lanes on production-like mobile content; run browser-level axe and keyboard tests, rather than using JSDOM as proof of full accessibility.

## Local verification

Node 24: clean install, full Jest suite, and production build. Verification is against a local build and test fixtures; no live inquiry was submitted and no deployment or branch-protection settings were changed.
