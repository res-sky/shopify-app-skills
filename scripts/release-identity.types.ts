export type ReleasePluginIdentity = {
  packageId: string;
  packageTitle: string;
  directoryId: string;
  directoryTitle: string;
};

export type ReleaseIdentity = (tag: string) => ReleasePluginIdentity;
