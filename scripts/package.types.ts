import type { PACKAGE_HOSTS } from './package.constants.ts';

export type PackageHost = (typeof PACKAGE_HOSTS)[number];

export type ReleaseArchive = {
  host: PackageHost;
  filename: string;
  bytes: number;
  sha256: string;
  skills: string[];
};

export type PackageReleases = (root?: string) => Promise<ReleaseArchive[]>;
