# API selection, normalization, and fallback

Discover the host surface, configured versions, scopes/authentication,
operation semantics, and existing adapters. Keep server-private credentials out
of storefront assets. Verify generated platform operations against matching
official schemas/validators; project codegen/runtime must target compatible APIs.

Declare per operation:
required fields and scope; authoritative identity; primary provider; permitted
fallback and triggering failures; context; completeness; normalization; checks.

For compatible reads, support explicit single-provider or primary/fallback
choices. Default to sufficient current page/Liquid data and compatible cache,
then Storefront GraphQL for richer missing data, with constrained Ajax recovery
or enrichment. Ajax-first can be appropriate for simple Shopify-hosted theme
operations. Do not force GraphQL or introduce credentials for an arbitrary rule.

Ajax is theme-hosted; a headless/custom storefront cannot assume it is usable.
GraphQL product data is not theme section HTML. Missing collection membership,
metafields, variant pages, or publication semantics cannot be invented from a
smaller Ajax projection. Preserve shop, language, market/country, currency and
other result-changing context, original freshness, and source provenance.
Partial/failing data is not authoritative absence. Do not weaken a requirement
or bypass access/validation errors to make fallback appear successful.

For writes choose the authoritative cart/resource and compatible identifiers
before dispatch. A theme cart adapter, Ajax line key, and explicit Storefront
CartLine ID are not interchangeable by assumption. Verify any actual bridge.
A lost response or rejected started action may have committed. Read/reconcile
authoritative state before retry; do not replay it blindly through another API.

Keep adapters separate from widgets. Consumers receive a stable domain result
with appropriate completeness/freshness/error evidence. Share bounded request,
cancellation, deduplication and cache behavior across providers.

Sources:
[Ajax API](https://shopify.dev/docs/api/ajax);
[Storefront cart](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/cart/manage);
[App proxies](https://shopify.dev/docs/apps/build/online-store/app-proxies/authenticate-app-proxies).
