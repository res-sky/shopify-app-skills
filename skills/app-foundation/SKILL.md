---
name: app-foundation
description: "Start a Shopify app or change its installation, authentication, scopes, or session lifecycle in React Router, Remix, or another supported stack."
---

# App Foundation

Read [shared workflow](../../references/workflow.md), [framework and installation guidance](../../references/app-foundation.md), and [Toolkit readiness](../../references/toolkit.md).

Identify the audience, distribution, embed surface, server requirements, existing framework and Shopify integration before configuring an app. For a new app, compare the current official starter and extension-only options. Preserve an existing stack unless a migration is in scope.

Build one vertical slice from installation on a development store through an authenticated, least-scope operation that proves the app works. Use the actual framework's request, session and persistence APIs. Confirm shop and resource ownership at server boundaries and decide which operations require user context or offline access.

Verify installation, denied access, scope changes, expired or missing sessions, and uninstall/reinstall behaviour where applicable. Report checked configuration, observed development-store behaviour and any remaining live checks. Route API details to `admin-graphql`, feature access to `app-editions`, and distribution, privacy and deployment to `app-launch`.
