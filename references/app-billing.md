# Shopify app pricing and subscription changes

| Situation | Decision |
| --- | --- |
| Eligible new public app | Prefer Shopify App Pricing (formerly Managed Pricing) if it supports the offer. Use the hosted plan flow, the configured plan identifiers and documented Partner API read. Verify any usage flow with Shopify App Events. |
| Existing manual billing | Inspect the actual Shopify Billing API wrappers, plans, recurring/usage/one-time charges, app state and event subscriptions. Keep the existing flow for existing subscribers unless a transition is requested and supported. |
| App Pricing lacks a required model | Verify if Shopify allows Manual Pricing for the app and model. Reuse the installed framework billing helpers or documented API at that boundary. Check distribution and any applicable platform exceptions before using any other payment channel. |

Model an offer with a stable internal plan ID and explicit price revision or
equivalent immutable record. Associate provider and external subscription/plan
identifiers, currency, interval, trial, usage/cap, promotion, effective time and
feature mapping where applicable. Keep the merchant's accepted terms and change
history. Determine separately what changes for future signups and for existing
merchants. A price edit in app UI/configuration is not proof a subscription was
changed. Merchant-facing prices and displayed entitlements must agree with the
actual agreement and authoritative Shopify state.

In an existing app with shop-scoped pricing cohorts, keep the persisted offer
catalogue version separate from the active agreement. A new shop can receive a
new catalogue while existing shops keep their older offers and presentation.
Have the backend resolve eligible offers and promotions for the authenticated
shop. Validate selections against that catalogue before creating a pending
agreement. Activate the resulting agreement only after Shopify confirms it;
apply quota reductions and any downstream disable/sync work idempotently after
the effective transition. Offer a read-only impact preview before a downgrade
when existing merchant configuration could be affected.

Look up the correct shop/app identity and confirm the subscription through the
provider's documented read, even after a successful redirect. For App Pricing
check the Partner API contracts, availability, permission and pending change
fields. For Manual Pricing verify the configured Billing API and the app's
subscription-update topic/handler as applicable. Reconcile notifications with
current state when delivery can be delayed or duplicated. Keep provider tokens
server-side. A test/development-store subscription does not prove a real charge.

Define effective access across trial, approval pending/declined, active, pending
changes, cancellation, uninstall/reinstall and unknown/stale state. Verify when
upgrades, downgrades, refunds/proration and usage reporting actually take effect
for the chosen provider. Deduplicate billable usage by the business event and
track uncertain writes until reconciled. Keep one active charging path per shop
for the same service or usage. Avoid deriving access from redirect parameters,
marketing labels, or an unverified price amount.

When moving existing merchants, inventory legacy agreements, usage/caps,
promotions and Shopify migration eligibility. Verify scheduled effective times
and approval rules. Shopify provides migration paths for eligible Billing API
subscriptions; use the documented dashboard/CLI workflow for the selected case.
Test legacy and new cohorts side by side. Keep pending, completed and failed
migrations distinct and specify recovery for each state. Check old vs new
provider ownership and entitlements before enabling usage or billing actions.

Sources: [app billing](https://shopify.dev/docs/apps/launch/billing),
[Shopify App Pricing](https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing),
[Partner API](https://shopify.dev/docs/api/partner/latest),
[existing subscription migration](https://shopify.dev/changelog/posts/move-existing-subscriptions-to-shopify-app-pricing).
