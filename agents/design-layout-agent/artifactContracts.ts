export type DesignHandoff = {
  requestId: string;
  generatedAt: string;
  featureType: string;
  targetApp: string;
  routeGroup: string | null;
  visualDirectives: {
    layoutPattern: string;
    interactionPattern: string;
    tokenUsage: Record<string, string>;
  };
  componentDirectives: Array<{
    componentKey: string;
    variant: string;
  }>;
  templateOverrides: string[];
  figmaRef: string | null;
};
