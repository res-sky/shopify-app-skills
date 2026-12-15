import { RELEASE_BASELINE_TAG } from './release.constants.ts';
import type { ReleaseIdentity } from './release-identity.types.ts';

export const releaseIdentity: ReleaseIdentity = (tag) =>
  tag === RELEASE_BASELINE_TAG
    ? {
        packageId: 'shopify-app-skills',
        packageTitle: 'Shopify App Engineering Toolkit',
        directoryId: 'mix-systems-app-engineering',
        directoryTitle: 'Mix Systems App Engineering Toolkit',
      }
    : {
        packageId: 'skill-mix',
        packageTitle: 'Skill Mix',
        directoryId: 'skill-mix',
        directoryTitle: 'Skill Mix',
      };
