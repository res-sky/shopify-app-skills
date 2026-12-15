import type { PackageHost, ReleaseArchive } from './package.types.ts';

export type PublishedAsset = { id: number; name: string; size: number; digest: string; state: string };

export type PublishedRelease = {
  tag_name: string;
  draft: boolean;
  prerelease: boolean;
  published_at: string | null;
  assets: PublishedAsset[];
};

export type DistributionReceipt = {
  marketplace: string;
  repositoryId: number;
  tag: string;
  commit: string;
  packages: Pick<ReleaseArchive, 'host' | 'sha256' | 'filename'>[];
};

export type StageMarketplaceParams = {
  repository: string;
  tag: string;
  commit: string;
  destination: string;
  archiveDirectory?: string;
};

export type StageMarketplace = (params: StageMarketplaceParams) => Promise<DistributionReceipt>;

export type VerifyPackageParams = {
  host: PackageHost;
  bytes: Buffer;
  version: string;
  packageId: string;
  destination: string;
  skills: string[];
};
