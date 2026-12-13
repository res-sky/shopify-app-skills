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

export type ProjectShopifyCli = {
  path: string;
  execution: 'not-run';
};

export type InspectProjectResult = {
  localStatus: 'local-probes-passed' | 'missing-local-capability';
  project: string;
  surface: string;
  projectToolchain: {
    packageManifest: 'absent' | 'read';
    engines: unknown;
    packageManager: string | null;
    scripts: string[];
    versionCompatibility: 'not-checked';
    shopifyCli: ProjectShopifyCli | null;
  };
  commands: CommandReport[];
  toolkit: { state: 'unknown'; requiredCapabilities: string[]; reason: string };
  actionsPerformed: [];
};

export type ProbeCommand = (command: string, project?: string) => CommandReport;
export type InspectProject = (project: string, surface?: string, probe?: CommandProbe) => Promise<InspectProjectResult>;
