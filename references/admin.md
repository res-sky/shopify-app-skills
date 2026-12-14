# Admin UI and App Bridge

Detect iframe App Home versus an Admin UI extension target, configured
component/runtime setup, framework version, and current wrappers first.
Use the matching Shopify Toolkit topic and validators. Their component sets
and supported packages differ. App Bridge availability is not determined by
the Polaris reference version.

Prefer supported Polaris web components for new admin UI. Use documented
properties/slots/patterns and app-owned layout CSS, not internal shadow classes.
Keep storefront custom widgets separate from the Shopify admin library.
Reuse existing initialization; do not load another component/App Bridge build.

For a scoped React migration inventory dependent wrappers, app-shell consumers,
controlled fields/events, and framework compatibility. Migrate coherent working
slices. Current Shopify guidance requires React 19 for controlled Polaris
web-component fields; verify current requirements before applying to a project.
Preserve existing working UI during unrelated tasks.

## Native capabilities

Check an appropriate supported native capability before building a replacement:
- Resource Picker for Shopify products/variants/collections;
- Picker for app-owned resources;
- navigation/Intents for app/admin destinations and native workflows;
- save bars, modals, toasts, loading and titles for operation-aligned feedback;
- granted/optional scopes and authenticated fetch/ID-token paths;
- context-dependent print/scan/share/POS, reviews/support/performance when needed.

For pickers define initial selection, filters, limits, add/replace intent and
normalization. Cancellation preserves current data. Confirmation updates
selection intent; backend persistence/validation is a separate result.
Revalidate shop ownership and business rules server-side.

Preserve named form values, submission/reset, validation, dirty state and entered
values on failed save. Choose automatic or programmatic save-bar behavior for
the actual state contract, not conflicting controllers. Confirm persistence
before clearing dirty state. Handle unsaved navigation, scope denial and absent
capabilities explicitly. Do not create a substitute native workflow or request
broader permissions silently.

Focused tests may mock App Bridge boundaries. Live embedded checks establish
real picker availability, permissions and native behavior; mocks do not.

Sources:
[App Bridge APIs](https://shopify.dev/docs/api/app-home/v1.1/apis);
[Resource Picker](https://shopify.dev/docs/api/app-home/v1.1/apis/user-interface-and-interactions/resource-picker-api);
[Picker](https://shopify.dev/docs/api/app-home/v1.1/apis/user-interface-and-interactions/picker-api);
[Migration](https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react).
