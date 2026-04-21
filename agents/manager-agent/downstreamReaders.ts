import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import type { ArchitectDecision, BackendDelivery, FrontendDelivery } from './artifactContracts.ts';

function envOrDefault(name: string, fallback: string): string {
  return process.env[name]?.trim() || fallback;
}

function safeReadText(filePath: string): string | null {
  if (!fs.existsSync(filePath)) return null;
  return fs.readFileSync(filePath, 'utf8');
}

function safeReadJson<T>(filePath: string): T | null {
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
}

export function readArchitectArtifacts() {
  const outputPath = path.resolve(
    process.cwd(),
    envOrDefault('ARCHITECT_OUTPUT_PATH', '../architect-agent/output')
  );

  const answerPath = path.join(outputPath, 'latest-answer.md');
  const contextPath = path.join(outputPath, 'latest-context.json');
  const decisionPath = path.join(outputPath, 'latest-decision.json');

  return {
    answerPath: fs.existsSync(answerPath) ? answerPath : null,
    contextPath: fs.existsSync(contextPath) ? contextPath : null,
    decisionPath: fs.existsSync(decisionPath) ? decisionPath : null,
    answerContent: safeReadText(answerPath),
    contextContent: safeReadJson(answerPath.replace('latest-answer.md', 'latest-context.json')),
    decisionContent: safeReadJson<ArchitectDecision>(decisionPath)
  };
}

export function readBackendArtifacts() {
  const outputPath = path.resolve(
    process.cwd(),
    envOrDefault('BACKEND_OUTPUT_PATH', '../backend-agent/output')
  );

  const answerPath = path.join(outputPath, 'latest-answer.md');
  const contextPath = path.join(outputPath, 'latest-context.json');
  const deliveryPath = path.join(outputPath, 'latest-delivery.json');

  return {
    answerPath: fs.existsSync(answerPath) ? answerPath : null,
    contextPath: fs.existsSync(contextPath) ? contextPath : null,
    deliveryPath: fs.existsSync(deliveryPath) ? deliveryPath : null,
    answerContent: safeReadText(answerPath),
    contextContent: safeReadJson(contextPath),
    deliveryContent: safeReadJson<BackendDelivery>(deliveryPath)
  };
}

export function readFrontWebArtifacts() {
  const outputPath = path.resolve(
    process.cwd(),
    envOrDefault('FRONT_WEB_OUTPUT_PATH', '../front-web-agent/output')
  );

  const answerPath = path.join(outputPath, 'latest-answer.md');
  const contextPath = path.join(outputPath, 'latest-context.json');
  const deliveryPath = path.join(outputPath, 'latest-delivery.json');

  return {
    answerPath: fs.existsSync(answerPath) ? answerPath : null,
    contextPath: fs.existsSync(contextPath) ? contextPath : null,
    deliveryPath: fs.existsSync(deliveryPath) ? deliveryPath : null,
    answerContent: safeReadText(answerPath),
    contextContent: safeReadJson(contextPath),
    deliveryContent: safeReadJson<FrontendDelivery>(deliveryPath)
  };
}