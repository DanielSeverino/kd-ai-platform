import type { PlannedTask, WorkflowPlan } from './artifactContracts.ts';

/**
 * Planner feature-aware: recebe o feature model (já classificado pelo orchestrator)
 * e constrói um plano de tasks com dependências corretas.
 *
 * Não usa regex sobre o goal — toda a inteligência de classificação está no
 * featureClassifier em platform-core. O planner só monta as tasks.
 *
 * Design-alignment só é adicionado se explicitamente solicitado via
 * input.designSignal === 'required' ou via runtime decision do manager.
 */

type PlanInputs = {
  requestId: string;
  goal: string;
  featureModel: {
    featureType: string;
    needsRoutes: boolean;
    needsContracts: boolean;
    needsDesignHandoff: boolean;
    primaryService: string | null;
    bffs: string[];
    classificationConfidence: 'high' | 'medium' | 'low';
  };
  designSignal?: 'required' | 'skip' | 'auto';
  applyToRepo?: boolean;
};

function buildTaskId(index: number): string {
  return `t-${String(index).padStart(3, '0')}`;
}

/**
 * Determina se front-web é necessário com base no feature model.
 * needsRoutes já reflete a decisão do featureModelBuilder.
 */
function needsFrontend(featureModel: PlanInputs['featureModel']): boolean {
  return featureModel.needsRoutes;
}

/**
 * Determina se backend é necessário com base no feature model.
 * primaryService não-nulo indica que há serviço primário para tocar.
 */
function needsBackend(featureModel: PlanInputs['featureModel']): boolean {
  return featureModel.primaryService !== null;
}

export function buildWorkflowPlan(input: PlanInputs): WorkflowPlan {
  const needsFront = needsFrontend(input.featureModel);
  const needsBack = needsBackend(input.featureModel);
  const tasks: PlannedTask[] = [];
  let i = 1;

  // 1. Architecture review — sempre roda, produz decisão arquitetural
  const architectureTaskId = buildTaskId(i++);
  tasks.push({
    taskId: architectureTaskId,
    type: 'architecture_review',
    title: 'Analisar impacto arquitetural da solicitação',
    agent: 'architect-agent',
    dependsOn: [],
    parallelizable: false,
    doneWhen: [
      'impactos documentados',
      'serviços afetados identificados',
      'riscos arquiteturais listados'
    ],
    blockers: [],
    outputsExpected: ['latest-decision.json', 'latest-answer.md']
  });

  // 2. Frontend inspection — roda em paralelo com backend inspection
  let frontInspectionTaskId: string | null = null;
  if (needsFront) {
    frontInspectionTaskId = buildTaskId(i++);
    tasks.push({
      taskId: frontInspectionTaskId,
      type: 'frontend_inspection',
      title: 'Inspecionar estrutura real do front-web e templates',
      agent: 'front-web-inspection-agent',
      dependsOn: [architectureTaskId],
      parallelizable: true,
      doneWhen: [
        'routes reais identificadas',
        'templates existentes identificados',
        'componentes relevantes ao feature identificados'
      ],
      blockers: [],
      outputsExpected: ['latest-inspection.json']
    });
  }

  // 3. Backend inspection — paralelo com frontend inspection
  let backendInspectionTaskId: string | null = null;
  if (needsBack) {
    backendInspectionTaskId = buildTaskId(i++);
    tasks.push({
      taskId: backendInspectionTaskId,
      type: 'backend_inspection',
      title: 'Inspecionar estrutura real do serviço backend e BFFs impactados',
      agent: 'backend-inspection-agent',
      dependsOn: [architectureTaskId],
      parallelizable: true,
      doneWhen: [
        'service root identificado',
        'cmd/internal identificados',
        'routers e handlers relevantes identificados'
      ],
      blockers: [],
      outputsExpected: ['latest-inspection.json']
    });
  }

  // 4. Examples — dependem das respectivas inspections
  let frontExamplesTaskId: string | null = null;
  if (needsFront && frontInspectionTaskId) {
    frontExamplesTaskId = buildTaskId(i++);
    tasks.push({
      taskId: frontExamplesTaskId,
      type: 'frontend_examples',
      title: 'Buscar exemplos reais de componentes e overrides no front',
      agent: 'example-finder',
      dependsOn: [frontInspectionTaskId],
      parallelizable: true,
      doneWhen: [
        'exemplos de componentes encontrados',
        'exemplos de template override encontrados'
      ],
      blockers: ['frontend inspection'],
      outputsExpected: ['front-examples.json']
    });
  }

  let backendExamplesTaskId: string | null = null;
  if (needsBack && backendInspectionTaskId) {
    backendExamplesTaskId = buildTaskId(i++);
    tasks.push({
      taskId: backendExamplesTaskId,
      type: 'backend_examples',
      title: 'Buscar exemplos reais de handlers, routers, clients e contracts',
      agent: 'example-finder',
      dependsOn: [backendInspectionTaskId],
      parallelizable: true,
      doneWhen: [
        'handlers análogos encontrados',
        'routers análogos encontrados',
        'clients/contracts análogos encontrados'
      ],
      blockers: ['backend inspection'],
      outputsExpected: ['backend-examples.json']
    });
  }

  // 5. Patch plans — dependem de inspection + examples
  let frontPatchTaskId: string | null = null;
  if (needsFront && frontInspectionTaskId && frontExamplesTaskId) {
    frontPatchTaskId = buildTaskId(i++);
    tasks.push({
      taskId: frontPatchTaskId,
      type: 'frontend_patch_plan',
      title: 'Montar patch plan do front com rotas, componentes e overrides',
      agent: 'patch-orchestrator',
      dependsOn: [frontInspectionTaskId, frontExamplesTaskId],
      parallelizable: true,
      doneWhen: [
        'patch plan do front gerado',
        'arquivos review-first identificados'
      ],
      blockers: ['front inspection', 'front examples'],
      outputsExpected: ['front-patch-plan.json']
    });
  }

  let backendPatchTaskId: string | null = null;
  if (needsBack && backendInspectionTaskId && backendExamplesTaskId) {
    backendPatchTaskId = buildTaskId(i++);
    tasks.push({
      taskId: backendPatchTaskId,
      type: 'backend_patch_plan',
      title: 'Montar patch plan do backend com serviços, BFFs, docs e contracts',
      agent: 'patch-orchestrator',
      dependsOn: [architectureTaskId, backendInspectionTaskId, backendExamplesTaskId],
      parallelizable: true,
      doneWhen: [
        'patch plan do backend gerado',
        'docs/contracts updates identificados',
        'arquivos protegidos marcados'
      ],
      blockers: ['architecture', 'backend inspection', 'backend examples'],
      outputsExpected: ['backend-patch-plan.json']
    });
  }

  // 6. Design alignment — só roda se explicitamente solicitado.
  // O manager agent decide em runtime (após inspection) se adiciona a task.
  // O planner apenas respeita o designSignal vindo do manager.
  let designTaskId: string | null = null;
  if (input.designSignal === 'required') {
    designTaskId = buildTaskId(i++);
    tasks.push({
      taskId: designTaskId,
      type: 'design_alignment',
      title: 'Alinhar layout com Figma, referências visuais e templates existentes',
      agent: 'design-layout-agent',
      dependsOn: frontInspectionTaskId ? [frontInspectionTaskId] : [],
      parallelizable: true,
      doneWhen: [
        'referência visual consolidada',
        'diretrizes de layout definidas',
        'estratégia de template definida'
      ],
      blockers: [],
      outputsExpected: ['latest-design-handoff.json']
    });
  }

  // 7. Implementations
  let backendImplementationTaskId: string | null = null;
  if (needsBack && backendPatchTaskId) {
    backendImplementationTaskId = buildTaskId(i++);
    tasks.push({
      taskId: backendImplementationTaskId,
      type: 'backend_implementation',
      title: 'Gerar implementação backend baseada em inspection, examples e patch plan',
      agent: 'backend-agent',
      dependsOn: [architectureTaskId, backendInspectionTaskId!, backendExamplesTaskId!, backendPatchTaskId],
      parallelizable: true,
      doneWhen: [
        'arquivos backend gerados',
        'docs gerados',
        'contracts gerados'
      ],
      blockers: ['backend patch plan'],
      outputsExpected: ['latest-delivery.json']
    });
  }

  let frontendImplementationTaskId: string | null = null;
  if (needsFront && frontPatchTaskId) {
    const deps = [frontInspectionTaskId!, frontExamplesTaskId!, frontPatchTaskId];
    if (designTaskId) deps.push(designTaskId);

    frontendImplementationTaskId = buildTaskId(i++);
    tasks.push({
      taskId: frontendImplementationTaskId,
      type: 'frontend_implementation',
      title: 'Gerar implementação front baseada em inspection, examples, patch plan e design',
      agent: 'front-web-agent',
      dependsOn: deps,
      parallelizable: true,
      doneWhen: [
        'arquivos front gerados',
        'overrides de template gerados',
        'rotas corretas utilizadas'
      ],
      blockers: ['front patch plan'],
      outputsExpected: ['latest-delivery.json']
    });
  }

  // 8. Delivery pack — consolida todas as entregas
  const deliveryPackTaskId = buildTaskId(i++);
  const deliveryDeps: string[] = [];
  if (backendImplementationTaskId) deliveryDeps.push(backendImplementationTaskId);
  if (frontendImplementationTaskId) deliveryDeps.push(frontendImplementationTaskId);

  tasks.push({
    taskId: deliveryPackTaskId,
    type: 'delivery_pack',
    title: 'Consolidar artefatos finais de entrega',
    agent: 'delivery-pack-agent',
    dependsOn: deliveryDeps,
    parallelizable: false,
    doneWhen: [
      'delivery pack gerado',
      'summary final gerado',
      'repo patch map consolidado'
    ],
    blockers: ['backend and/or frontend implementation'],
    outputsExpected: ['latest-pack.json', 'latest-summary.md']
  });

  // 9. Repo apply — só se flag --apply foi passada
  if (input.applyToRepo) {
    tasks.push({
      taskId: buildTaskId(i++),
      type: 'repo_apply',
      title: 'Aplicar patch plan no repositório alvo',
      agent: 'repo-apply-agent',
      dependsOn: [deliveryPackTaskId],
      parallelizable: false,
      doneWhen: [
        'branch criada ou reutilizada',
        'apply report gerado',
        'arquivos aplicados ou marcados para revisão'
      ],
      blockers: ['delivery pack'],
      outputsExpected: ['latest-apply-report.json']
    });
  }

  return {
    requestId: input.requestId,
    generatedAt: new Date().toISOString(),
    goal: input.goal,
    tasks
  };
}
