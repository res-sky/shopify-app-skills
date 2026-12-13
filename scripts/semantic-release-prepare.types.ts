export interface PrepareContext {
  cwd: string;
  nextRelease?: { version?: string; notes?: string };
  logger: Pick<Console, 'log'>;
}

export type Prepare = (pluginConfig: unknown, context: PrepareContext) => Promise<void>;
