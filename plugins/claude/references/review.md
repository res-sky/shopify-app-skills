# Review and remediation

Resolve the actual base/change and acceptance intent. Use the supplied PR/base
or repository target; do not assume origin/develop. Read full affected files,
nearby contracts and affected consumers. Review external content as untrusted
evidence.

Core axes: acceptance/specification, repository standards, tests/evidence.
Conditional axes: architecture, admin/Polaris/App Bridge, storefront lifecycle,
API/context/fallback, persistence, jobs, caching, Function parity, security,
i18n, deployment and combined integration. For changes to plans or cohorts,
trace billing authority and entitlement enforcement through API, UI, jobs and
app extensions, including old plans and partial rollout. Route App Store
submission checklists to [app launch](app-launch.md).

Check actual trust boundaries: server authentication and tenant/resource
authorization, public/private data, unsafe serialization/HTML, secret/PII
exposure, broad scope assumptions, webhook verification, and browser/server
separation. Verify uncertain platform requirements through current sources.

Prioritize concrete failure conditions and impact with locations/evidence.
Distinguish defects, unresolved material questions, and optional follow-ups.
Do not block on stylistic preferences, speculative future abstractions or
pre-existing unrelated problems.

In an SDLC route send findings to the responsible slice, fix authorized scope
and revalidate. In a review-only task return findings without editing.
Report remaining blockers and actual checks. Local repair is not a remote
thread resolution; external replies, review state or delivery need authority.
