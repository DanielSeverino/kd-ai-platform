export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonObject
  | JsonValue[];

export interface JsonObject {
  [key: string]: JsonValue;
}

export interface DesignAgentInput extends JsonObject {
  request_id: string;
  project: JsonObject;
  screen: JsonObject;
  platform: JsonObject;
  goal: JsonObject;
  audience: JsonObject;
  constraints: JsonObject;
  references: JsonValue[];
  deliverables: JsonObject;
  requirements?: JsonObject;
  design_system_context?: JsonObject;
  metadata?: JsonObject;
}

export interface StageContext {
  agentPurpose: string;
  designRules: string;
  prompts: {
    analyze: string;
    strategy: string;
    compose: string;
    critic: string;
  };
  inputSchema: JsonObject;
  outputSchema: JsonObject;
}

export interface StageExecutionInput {
  rawInput: DesignAgentInput;
  context: StageContext;
  priorResults?: Partial<PipelineResults>;
  retryFeedback?: string[];
}

export interface AnalyzeResult extends JsonObject {
  reference_analysis: {
    insights_used: string[];
    patterns_avoided: string[];
    structure_patterns?: string[];
    component_patterns?: string[];
    ux_strengths?: string[];
    ux_weaknesses?: string[];
    originality_note?: string;
  };
}

export interface StrategyResult extends JsonObject {
  information_architecture: {
    sections: Array<{
      order: number;
      name: string;
      purpose: string;
      key_elements?: string[];
    }>;
    primary_cta?: string;
    secondary_ctas?: string[];
  };
}

export interface ComposeResult extends JsonObject {
  components_used: Array<{
    name: string;
    source: "design-system" | "new-proposal";
    variant?: string;
    purpose?: string;
    justification?: string;
  }>;
  states_covered?: string[];
  responsive_behavior?: {
    mobile_strategy?: string;
    desktop_strategy?: string;
    breakpoints_considered?: string[];
  };
}

export interface CriticResult extends JsonObject {
  validation: {
    passed: boolean;
    checks: Array<{
      name: string;
      status: "passed" | "warning" | "failed";
      notes?: string;
    }>;
    issues_found?: string[];
    recommendations?: string[];
  };
}

export interface PipelineResults {
  analysis: AnalyzeResult;
  strategy: StrategyResult;
  composition: ComposeResult;
  critic: CriticResult;
}

export interface FrontendHandoff extends JsonObject {
  request_id: string;
  screen_name: string;
  screen_type: string;
  primary_goal: string;
  implementation_priority: "low" | "medium" | "high" | "critical";
  sections: Array<{
    order: number;
    name: string;
    purpose: string;
    key_elements?: string[];
  }>;
  components: Array<{
    name: string;
    source: "design-system" | "new-proposal";
    variant?: string;
    purpose?: string;
    justification?: string;
  }>;
  states: string[];
  responsive_behavior: {
    mobile_strategy?: string;
    desktop_strategy?: string;
    breakpoints_considered?: string[];
  };
  implementation_notes: string[];
  validation_warnings?: string[];
  assets_required?: string[];
}

export interface FrontendAgentInput extends JsonObject {
  request_id: string;
  screen_name: string;
  screen_type: string;
  primary_goal: string;
  target_framework: "svelte" | "react" | "vue" | "next" | "nuxt" | "other";
  target_path: string;
  generation_mode: "new-screen" | "update-existing" | "extend-existing";
  implementation_priority: "low" | "medium" | "high" | "critical";
  sections: Array<{
    order: number;
    name: string;
    purpose: string;
    key_elements?: string[];
  }>;
  components: Array<{
    name: string;
    source: "design-system" | "new-proposal";
    variant?: string;
    purpose?: string;
    justification?: string;
  }>;
  states: string[];
  responsive_behavior: {
    mobile_strategy?: string;
    desktop_strategy?: string;
    breakpoints_considered?: string[];
  };
  implementation_notes: string[];
  validation_warnings?: string[];
  assets_required?: string[];
  source: {
    agent: string;
    version: string;
    design_output_file?: string;
    frontend_handoff_file?: string;
  };
}

export interface DesignAgentOutput extends JsonObject {
  request_id: string;
  status: "success" | "partial_success" | "failed";
  summary: {
    screen_name: string;
    primary_goal: string;
    design_direction: string;
    ux_rationale?: string;
  };
  reference_analysis: AnalyzeResult["reference_analysis"];
  information_architecture: StrategyResult["information_architecture"];
  components_used: ComposeResult["components_used"];
  states_covered?: string[];
  responsive_behavior?: ComposeResult["responsive_behavior"];
  validation: CriticResult["validation"];
  deliverables: {
    figma: {
      published: boolean;
      file_id?: string;
      page_name?: string;
      frame_name?: string;
      node_id?: string;
    };
    handoff: {
      generated: boolean;
      frontend_notes?: string[];
      implementation_priority?: "low" | "medium" | "high" | "critical";
      assets_required?: string[];
    };
    wireframe_generated?: boolean;
    high_fidelity_generated?: boolean;
  };
  memory_record?: {
    save_to_memory: boolean;
    tags?: string[];
    approval_candidate?: boolean;
  };
  frontend_handoff?: FrontendHandoff;
  errors?: string[];
}

export interface LLMGenerateOptions {
  temperature?: number;
  maxTokens?: number;
}

export interface LLMClient {
  generateStructuredJson<T extends JsonObject>(params: {
    systemPrompt: string;
    userPrompt: string;
    stageName: string;
    options?: LLMGenerateOptions;
  }): Promise<T>;
}

export interface AppConfig {
  rootDir: string;
  docsDir: string;
  promptsDir: string;
  rulesDir: string;
  schemasDir: string;
  memoryDir: string;
  maxRetries: number;
  logLevel: "debug" | "info" | "warn" | "error";
}