export interface PrepareContext {
  cwd: string;
  nextRelease?: { version?: string; notes?: string };
  logger: Pick<Console, 'log'>;
}
