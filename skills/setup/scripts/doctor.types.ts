export interface ProbeSurface {
  commands: string[];
  capabilities: string[];
}

export interface CommandReport {
  command: string;
  available: boolean;
  version: string | null;
  reason: string | null;
}

export type CommandProbe = (command: string, project: string) => CommandReport;

export interface ProjectPackage {
  engines?: unknown;
  packageManager?: string;
  scripts?: Record<string, string>;
}
