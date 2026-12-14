# Technical data-practices inventory

This is an implementation inventory for policy preparation, not published
privacy terms or a legal attestation. Publisher decisions are still required.

## Observed in this package

- The release contains skill instructions, reference documents, an icon, and a
  local setup doctor. It declares no MCP server, hosted backend, telemetry hook,
  account system, checkout, or payment integration.
- The doctor checks selected local executables and reads project package
  metadata: engine/package-manager requirements and script names. It does not
  execute project scripts, print script command bodies, install software,
  authenticate, modify configuration, or transmit its output to a service.
- Skills guide the host agent in reading/editing a consuming repository and
  running authorized development tools. Those actions can process source code,
  local configuration, test fixtures, and information available through the
  user's authorized Shopify/tool connections. The plugin does not itself grant
  repository or Shopify permissions.
- Normal platform work depends on Shopify's official Toolkit and appropriate
  APIs. The selected AI host, Toolkit, Shopify services, repository provider, and
  other explicitly used integrations have their own data handling and telemetry.
  This plugin cannot promise that those providers receive no data.
- Local test fixtures and evidence are authoring resources. They are excluded
  from release archives. The controlled fixtures use fictitious product data,
  temporary SQLite databases, loopback servers, and simulated picker behavior.
- Installed source copies are managed by the AI host. The publisher's server
  does not receive these local files through any service implemented here.

## Publisher facts to confirm before writing policies

Identify who operates public website/support channels, how support submissions
are collected and retained, any website analytics/cookies, deletion/contact
procedures, intended users/countries, commerce arrangements, and the chosen
license/terms. Do not claim that no personal data is ever collected merely
because the skills package has no server. Hosting the documentation or accepting
support requests can introduce separate data processing.

Policy pages must distinguish package behavior from the host/provider behavior
and describe the actual published site's practices. No current statement here
selects a retention period, guarantees service availability, or commits the
publisher to an unconfirmed legal or support obligation.
