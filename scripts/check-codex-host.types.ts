export interface RpcResponse {
  id: number;
  error?: unknown;
  result?: unknown;
}

export interface SkillListResponse {
  data: { skills: { name: string; path: string; enabled: boolean }[]; errors?: unknown[] }[];
}

export type DiscoverCodexSkillsParams = { cwd: string; version: string; env?: NodeJS.ProcessEnv };
export type DiscoverCodexSkills = (params: DiscoverCodexSkillsParams) => Promise<SkillListResponse>;
