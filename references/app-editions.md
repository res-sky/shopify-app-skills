# App editions, cohorts and feature access

| Concept | What it governs |
| --- | --- |
| Code release | Hosted application or toolkit build and rollback. |
| Shopify app version | The configuration and extension snapshot released to installations of that app. |
| App edition or tier | Product capabilities and limits assigned to a merchant or other authorised audience. |
| Price revision | Commercial offer, terms and effective dates. Multiple price revisions can grant the same edition. |
| Cohort or staff permission | Rollout eligibility or individual privileges. Neither grants a paid capability or bypasses Shopify permission by default. |

Use stable edition and capability IDs. Define an explicit mapping from your
plan/provider identifiers and grants to editions and limits. Evaluate access
from authenticated shop/installation context, entitlement, applicable Shopify
permissions and runtime availability. Apply user-specific rules only for
features that actually distinguish staff/users. Treat a new rollout flag as a
separate release control and define which layer can deny or grant access.

Enforce access at service/API boundaries and relevant asynchronous effects;
client gating explains availability. Keep a separate config/projection contract
for theme, checkout or Function consumers with no synchronous backend. Use the
supported target inputs and storage permissions, never expose private billing
or staff data in Liquid, and verify behaviour during sync delays and rollback.
An app-version release alone does not implement per-shop access. Check actual
extension visibility, activation and Shopify plan restrictions for each target.

Decide how unknown, stale, or missing evidence affects access. Preserve
authorised operations such as viewing/exporting existing data when the product
policy allows it. Define quota decrement, running jobs, stored settings and
legacy data behaviour on upgrades, downgrade and uninstall/reinstall. Use
auditable shop-scoped assignments and admin overrides only where supported.
Keep price rollbacks, code rollback and entitlement rollback independent.

Consider separate Shopify app identities only when the distribution, required
scopes, listing, tenant isolation or product lifecycle truly calls for them.
Account for separate installations, billing, credentials, data/migration and
operational overhead. Start with an existing feature and a small cohort and
verify unaffected shops, deny paths and rollback before broadening adoption.

Source: [Shopify app versions](https://shopify.dev/docs/apps/launch/deployment/app-versions).
