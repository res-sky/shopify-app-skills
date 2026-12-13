# Toolkit readiness and recovery

Full platform operation requires Shopify's official AI Toolkit. Check the
capabilities needed for the current task, not every tool in the ecosystem.
Do this once per current session/route; recheck after reload, update, or failure.

## Evidence

Distinguish package listed, enabled, tools loaded, and successful capability use.
Inspect current host/tool metadata and make a harmless focused documentation
lookup where practical. Require the relevant GraphQL, component, theme, or
target validator when generating that code. A shell doctor report cannot
establish that a chat has working tools.

Use the project's configured API/target/component version. If uncertain,
inspect configuration and runtime/codegen before selecting one. Do not switch
to latest merely because the docs tool defaults to it.

## States and actions

| State | Action |
| --- | --- |
| Ready | Continue; reuse current evidence and authorization. |
| Missing/incompatible | Offer official manual setup or authorized assisted installation/update for the selected host/scope. |
| Disabled/unloaded | Explain enable/reload, preserve resume state, and verify afterward. |
| Transient failure | Bounded relevant retry/diagnosis, then explain the missing capability. |
| Equivalent evidence available | Continue with official docs, matching local schemas and checks that establish the needed contract. Report any unavailable checks and what still needs verification. |
| Required contract cannot be established | Stop that dependent step and name what is needed; continue independent work. |

Default official installation instructions are linked below. At authoring time
Shopify documents:
- Claude Code: claude plugin install shopify-ai-toolkit@claude-plugins-official
- Codex: codex plugin add shopify@openai-curated

Check current instructions before executing. Never silently install/configure
another provider after a failure. Reuse authorization already given for the
same target/scope. Installation does not authorize store mutations or logins
using credentials found in files.

If the host requires a fresh session, record what completed, what remains,
the selected repository, and the pending capability probe. Do not restart
unrelated tasks or repeatedly reinstall to refresh metadata.

## Limited mode

Continue authorised repository analysis, controlled fixture tests, and changes
with equivalent verified evidence when Toolkit capability is unavailable.
Explain any remaining gap. Ask only when a material choice is needed, such as
authorising installation or accepting a change to the requested evidence.
Do not invent current fields/limits, equate a docs search to schema validation,
or certify live integration from a mock. Matching local codegen may establish
syntax/types but not live permissions, publication, or current store state.

The local doctor is read-only and reports unknown where no evidence exists.
It never installs, authenticates, changes config, or certifies loaded tools.

Source: [Shopify AI Toolkit](https://shopify.dev/docs/apps/build/ai-toolkit).
App Bridge is an app runtime integration, separate from this coding prerequisite.
