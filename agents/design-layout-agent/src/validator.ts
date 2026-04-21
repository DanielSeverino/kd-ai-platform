import Ajv2020, { ErrorObject, ValidateFunction } from "ajv/dist/2020";
import addFormats from "ajv-formats";
import { DesignAgentInput, DesignAgentOutput, JsonObject } from "./types";

function formatErrors(errors: ErrorObject[] | null | undefined): string[] {
  if (!errors || errors.length === 0) {
    return [];
  }

  return errors.map((error) => {
    const instancePath = error.instancePath || "/";
    const message = error.message ?? "Unknown schema validation error";
    return `${instancePath} ${message}`.trim();
  });
}

export class SchemaValidator {
  private readonly ajv: Ajv2020;
  private readonly inputValidate: ValidateFunction<DesignAgentInput>;
  private readonly outputValidate: ValidateFunction<DesignAgentOutput>;

  constructor(params: {
    inputSchema: JsonObject;
    outputSchema: JsonObject;
  }) {
    this.ajv = new Ajv2020({
      allErrors: true,
      strict: false,
      allowUnionTypes: true,
    });

    addFormats(this.ajv);

    this.inputValidate = this.ajv.compile<DesignAgentInput>(params.inputSchema);
    this.outputValidate =
      this.ajv.compile<DesignAgentOutput>(params.outputSchema);
  }

  validateInput(input: unknown): DesignAgentInput {
    const valid = this.inputValidate(input);
    if (!valid) {
      const details = formatErrors(this.inputValidate.errors);
      throw new Error(`Invalid input schema:\n- ${details.join("\n- ")}`);
    }
    return input as DesignAgentInput;
  }

  validateOutput(output: unknown): DesignAgentOutput {
    const valid = this.outputValidate(output);
    if (!valid) {
      const details = formatErrors(this.outputValidate.errors);
      throw new Error(`Invalid output schema:\n- ${details.join("\n- ")}`);
    }
    return output as DesignAgentOutput;
  }
}