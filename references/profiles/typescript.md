# Optional RES-SKY TypeScript profile

Use this when the consuming project adopts it or the user selects it.
Otherwise follow its established conventions; do not create an unsolicited
notation-only migration.

Prefer named module exports, cohesive responsibility-driven files, typed arrow
implementations and companion signature/type files for exported nontrivial
APIs. Use a single object argument for nontrivial/multiple business inputs.
Keep private simple helpers local. Construct validated configuration with
satisfies when appropriate; it does not validate untrusted runtime input.

Keep meaningful selectors, event/config keys and timing defaults in local
constants owners. Avoid aggregation barrels that hide implementation ownership.
Do not force React FC rules onto Astro, custom elements, services or tools.
Framework-required exports and supported type contracts remain authoritative.
