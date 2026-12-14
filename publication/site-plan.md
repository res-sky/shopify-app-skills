# Website pages for Shopify App Engineering Toolkit

Prepared on 2026-10-25 after the user selected discount-mixer.com and authorized
creating the pages. The overview and support pages, plus product-specific
sections in the existing Privacy and Terms pages, are implemented in the
website source repository. This is a local implementation for review, not
evidence of published pages or a submission-ready package. The live site has
not been changed.

The local draft uses Shopify App Engineering Toolkit for the overview, support,
footer and policy headings. It describes the verified v0.3.2 release and keeps
the existing route and policy anchors.

## Chosen approach

Use a dedicated `/shopify-app-engineering` section on the existing Discount
Mixer domain. Brand the section **Shopify App Engineering Toolkit** and identify
**RES SKY** in the Toolkit sections of the existing Privacy and Terms pages.
Explain that this is a Shopify app-development plugin for coding agents, with
one product link in the existing Product footer group.

| Option                                   | Assessment                                                                                                                                                    |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Existing domain with a dedicated section | Reuses controlled hosting, publishing workflow and the existing sitewide support route; small reversible addition with a clear product boundary. Recommended first home. |
| Separate Mix Systems website or domain   | Useful for a broader developer-tools brand later; introduces hosting/domain setup and another site's data practices before this release needs them.           |

Keep the chosen public URLs stable. A later move should preserve redirects and
update and reverify the plugin listing links.

## Planned public URL mapping

These URLs have not been published or verified. They deliberately remain absent
from the plugin manifest's public listing fields.

| Listing field       | Proposed URL                                        | Draft                                   |
| ------------------- | --------------------------------------------------- | --------------------------------------- |
| `websiteURL`        | `https://discount-mixer.com/shopify-app-engineering` | [Overview](site-drafts/overview.md)     |
| `supportURL`        | `https://discount-mixer.com/shopify-app-engineering/support` | [Support](site-drafts/support.md)       |
| `privacyPolicyURL`  | `https://discount-mixer.com/privacy-and-policy#shopify-app-engineering-data-handling` | [Privacy scope](site-drafts/privacy.md) |
| `termsOfServiceURL` | `https://discount-mixer.com/terms-of-service#shopify-app-engineering-terms` | [Terms scope](site-drafts/terms.md)     |

## Facts established

- The local website is an Astro site with normalized content contracts,
  locale-owned records, shared layout/styles, consent-aware integrations,
  validation and a Fly.io delivery workflow.
- The existing sitewide footer **Contact support** link is the support route
  for the Toolkit as well. The Toolkit support page asks visitors to identify
  the product in their message; no new mailbox, form, response-time promise or
  support SLA is being introduced.
- Existing published [privacy](https://discount-mixer.com/privacy-and-policy)
  and [terms](https://discount-mixer.com/terms-of-service) describe Discount Mixer
  merchant-app processing and subscriptions. They do not accurately describe
  this skills package by themselves. The existing service restrictions and
  subscription lifecycle should not be copied into a proposed open-source
  developer-tool license.
- The plugin's current releases implement skills/references and a local doctor,
  with no declared hosted service, MCP server or telemetry hook. Host agents,
  Shopify's Toolkit, connected APIs, website infrastructure and support have
  separate data handling. See [the technical inventory](data-practices.md).

## Implemented source and publication boundary

The existing Astro application has overview and support routes under
`src/pages/shopify-app-engineering/`, and source-owned English records in
`src/content/local/locales/en/pages.json`. The `/shopify-skills` routes remain
redirect aliases. The `/shopify-app-engineering/privacy` and `/terms` routes
redirect to the Toolkit sections in the website's existing Privacy and Terms
pages. These pages reuse the shared layout, page renderer, design tokens and
content schema. The overview and support slugs are source-owned and served
through the repository composition in both local and Sanity modes. The existing
Privacy and Terms records remain CMS-editable; their local updates must go
through the normal Sanity import/review/publication workflow. The importer
excludes only the two source-owned page records. No remote CMS write has been
made. The shared website shell still depends on the selected
settings/interface-copy adapter.

The Toolkit overview and support records use `noIndex` during pre-publication
and legal review. Remove that flag when the approved pages are ready for public
indexing. They preserve the current locale rules and describe the verified
v0.3.2 packages and `mix-systems` catalog. The overview links to the existing
GitHub repository's release and install instructions. The footer adds one
code-owned toolkit link under Product, omits it on the
overview itself, and removes duplicate reserved paths from Sanity footer data.
The support page points to the existing site-wide footer contact action. Privacy
covers the data categories and purposes involved in agent work, host/provider
recipients, package-side retention, user access controls, and the providers'
own retention practices. Terms covers package scope, release licensing,
responsible use and third-party terms. Neither repeats Toolkit-specific support
contact instructions or merchant-app policy details.
The website's README, architecture, localization and Sanity documentation
record ownership and release boundaries.

No dependency, account system, checkout, personal-data form, client script or
analytics event was added. The existing shared shell and consent behavior are
reused. No toolkit-specific support, privacy or terms links are added to the
footer; the product overview link sits in Product, and the existing site-wide
Support link remains available.

The MIT license is now selected and included in the plugin package. Before
publishing the website pages, review the current website-owned content and
verify website/log/support data practices and the applicability of legal
commitments. Do not publish owner-review notes as policy.

Validation covers content ownership, localization and metadata, keyboard and
responsive layout, static checks, the production build and browser journeys.
Deployment and public
content approval remain final steps; nothing here authorizes a push to protected
main. Rollback is removal of the new routes/content and composition entries;
existing merchant legal pages, pricing and data models are unchanged.

Before deploying, verify that anonymous GitHub users can open the v0.3.2 release,
the live marketplace branch, and the merged README installation section. In
Sanity, update only the Toolkit sections on the current English Privacy and
Terms drafts and preserve unrelated changes. The bulk local-content import
replaces full drafts and is unnecessary for these two edits.

After an authorized deployment, fetch and inspect each exact HTTPS page without
login. Then populate the listing URL fields and inspect the public candidate.
