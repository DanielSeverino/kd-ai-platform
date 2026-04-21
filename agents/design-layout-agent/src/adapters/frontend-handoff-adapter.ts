import { DesignAgentInput, FrontendAgentInput, FrontendHandoff } from "../types";

function normalizeScreenName(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "");
}

function inferTargetFramework(input: DesignAgentInput): FrontendAgentInput["target_framework"] {
  const explicit = input.metadata?.target_framework;
  if (
    explicit === "svelte" ||
    explicit === "react" ||
    explicit === "vue" ||
    explicit === "next" ||
    explicit === "nuxt" ||
    explicit === "other"
  ) {
    return explicit;
  }

  const technicalConstraints = input.constraints?.technical_constraints;
  if (Array.isArray(technicalConstraints)) {
    const joined = technicalConstraints.join(" ").toLowerCase();
    if (joined.includes("svelte")) return "svelte";
    if (joined.includes("react")) return "react";
    if (joined.includes("next")) return "next";
    if (joined.includes("nuxt")) return "nuxt";
    if (joined.includes("vue")) return "vue";
  }

  return "other";
}

function inferTargetPath(params: {
  framework: FrontendAgentInput["target_framework"];
  handoff: FrontendHandoff;
  input: DesignAgentInput;
}): string {
  const explicit = params.input.metadata?.target_path;
  if (typeof explicit === "string" && explicit.trim()) {
    return explicit;
  }

  const slug = normalizeScreenName(params.handoff.screen_name || params.handoff.screen_type);

  switch (params.framework) {
    case "svelte":
      return `src/routes/${slug}/+page.svelte`;
    case "next":
      return `src/app/${slug}/page.tsx`;
    case "react":
      return `src/pages/${slug}.tsx`;
    case "vue":
      return `src/pages/${slug}.vue`;
    case "nuxt":
      return `pages/${slug}.vue`;
    default:
      return `src/screens/${slug}`;
  }
}

function inferGenerationMode(
  input: DesignAgentInput,
): FrontendAgentInput["generation_mode"] {
  const explicit = input.metadata?.generation_mode;
  if (
    explicit === "new-screen" ||
    explicit === "update-existing" ||
    explicit === "extend-existing"
  ) {
    return explicit;
  }

  return "new-screen";
}

export function buildFrontendAgentInput(params: {
  input: DesignAgentInput;
  frontendHandoff: FrontendHandoff;
  designOutputFile?: string;
  frontendHandoffFile?: string;
}): FrontendAgentInput {
  const framework = inferTargetFramework(params.input);
  const targetPath = inferTargetPath({
    framework,
    handoff: params.frontendHandoff,
    input: params.input,
  });

  const generationMode = inferGenerationMode(params.input);

  return {
    request_id: params.frontendHandoff.request_id,
    screen_name: params.frontendHandoff.screen_name,
    screen_type: params.frontendHandoff.screen_type,
    primary_goal: params.frontendHandoff.primary_goal,
    target_framework: framework,
    target_path: targetPath,
    generation_mode: generationMode,
    implementation_priority: params.frontendHandoff.implementation_priority,
    sections: params.frontendHandoff.sections,
    components: params.frontendHandoff.components,
    states: params.frontendHandoff.states,
    responsive_behavior: params.frontendHandoff.responsive_behavior,
    implementation_notes: params.frontendHandoff.implementation_notes,
    validation_warnings: params.frontendHandoff.validation_warnings ?? [],
    assets_required: params.frontendHandoff.assets_required ?? [],
    source: {
      agent: "design-layout-agent",
      version: "1.0.0",
      design_output_file: params.designOutputFile,
      frontend_handoff_file: params.frontendHandoffFile,
    },
  };
}