# Provenance

The workflows and reference material were authored for the Shopify App Engineering Toolkit. Shopify's documentation and official Shopify AI Toolkit remain the sources of Shopify platform contracts. The package does not vendor the Shopify AI Toolkit, Shopify SDKs, third-party plugins, credentials, or private project policy files.

The setup skill can run its bundled read-only probe when invoked. That probe reads the selected project's `package.json` and runs local command version checks with Shopify CLI analytics and update notifications disabled. It makes no direct network request and sends no result to Mix Systems. The remaining skills provide instructions; any repository edits, command execution, browsing, or connected Shopify access happen through the user's host agent and its permissions.

Shopify, OpenAI, and Anthropic names and marks belong to their respective owners. This independent developer toolkit does not claim affiliation with or endorsement by them. The MIT License applies only to materials in this package owned by RES SKY LTD; third-party tools, APIs, documentation, and marks remain subject to their owners' terms.
