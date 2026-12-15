# Shopify deployment and launch

Select distribution for the intended shop audience before first launch. Verify
current eligibility for the selected distribution, surface, billing and app
identity. Use separate configurations for development and production and verify
the linked app ID, extension inventory, redirect URLs, scopes, API versions,
host endpoints, secrets and datastore for each target.

| Artifact | Release and recovery evidence |
| --- | --- |
| Hosted web app and workers | Versioned build, target health/authentication, migrations/backfills, worker compatibility, previous image and safe migration recovery. |
| Shopify configuration and extensions | Shopify CLI build/validation, reviewed app version snapshot, extension inventory, staged release where appropriate, previous Shopify version and store smoke checks. |
| App editions and pricing | Verify cohort assignments, billing owner, accepted terms, entitlement projections and their independent transition/rollback. |

Shopify CLI app deploy creates the configuration/extension snapshot. Deploy a
developer-hosted web app to its own host. Review extensions removed from source
before allowing a deploy to remove them. Verify current CLI flags for building
or creating an unreleased version, explicitly releasing it and restoring a
previous version. Coordinate migrations and API/contract changes so the old and
new host/extension versions can coexist. Code rollback is not data rollback.

For App Store submission, check the current listing and review requirements,
test listing/install/onboarding, and provide relevant reviewer access. Verify
the mandatory `customers/data_request`, `customers/redact`, and `shop/redact`
webhooks, request verification and corresponding data lifecycle. Scope and
request protected customer data access where required. Treat uninstall separately
from privacy callbacks and follow the app's documented retention and cleanup
rules. Confirm authorised dev-store billing, scope and activation behaviour.

Use CI to run repository checks and prevent a mismatched app/configuration.
Keep deployment authentication in the project’s approved provider workflow.
Confirm the assigned identity and scope without retrieving or sharing secret
values. Restrict release events to the intended branches and environments. Record source SHA, host build, Shopify version, effective API
versions, migrations, tests, and observed app/store state. Include minimum
operational evidence for launch risks such as authentication failures, queue
backlogs and sync errors. Repository release, Shopify deployment and App Store
approval are distinct outcomes.

Sources: [distribution](https://shopify.dev/docs/apps/launch/distribution),
[deploy app versions](https://shopify.dev/docs/apps/launch/deployment/deploy-app-versions),
[app deploy](https://shopify.dev/docs/api/shopify-cli/app/app-deploy),
[privacy law compliance](https://shopify.dev/docs/apps/build/compliance/privacy-law-compliance),
[app review](https://shopify.dev/docs/apps/launch/app-store-review/submit-app-for-review).
