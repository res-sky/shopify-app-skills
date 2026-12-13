export interface ReleaseAsset {
  id: number;
  name: string;
  state: string;
  size: number;
  digest?: string | null;
}

export interface GitHubRelease {
  id: number;
  tag_name: string;
  draft: boolean;
  body?: string | null;
  html_url: string;
}

export interface GitHubRequestOptions {
  data?: Buffer | Record<string, unknown>;
  upload?: boolean;
  binary?: boolean;
  contentType?: string;
}

export type GitHubMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';
export type GitHubRequest = <T>(method: GitHubMethod, endpoint: string, options?: GitHubRequestOptions) => Promise<T>;
export type TaggedSource = { tagObject: string; commit: string; packageName: string; notes: string };
export type AssetBuild = { commit: string; version: string; notes: string; names: string[] };

export type RecoverReleaseOptions = {
  tag: string;
  source: TaggedSource;
  request: GitHubRequest;
  buildAssets: (input: AssetBuild) => Promise<Map<string, Buffer>>;
};

export type RecoverReleaseResult = {
  status: 'already-published' | 'published';
  release: GitHubRelease;
};

export type RecoverRelease = (options: RecoverReleaseOptions) => Promise<RecoverReleaseResult>;

export type MatchesDigestParams = {
  asset: ReleaseAsset | undefined;
  bytes: number;
  digest: string;
};

export type VerifyInventoryParams = {
  request: GitHubRequest;
  assets: ReleaseAsset[];
  zipNames: string[];
};
