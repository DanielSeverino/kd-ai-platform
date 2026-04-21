import type { FrontendDelivery } from './artifactContracts.ts';

export type FrontendEmitterKind = 'auth' | 'generic';

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function selectFrontendEmitter(input: {
  userGoal: string;
  delivery: FrontendDelivery;
}): FrontendEmitterKind {
  const goal = normalize(input.userGoal);
  const pageType = normalize(input.delivery.uiPlan.pageType);
  const targets = input.delivery.uiPlan.components.join(' ').toLowerCase();

  const looksLikeAuth =
    goal.includes('login') ||
    goal.includes('2fa') ||
    goal.includes('esqueci a senha') ||
    goal.includes('reset password') ||
    pageType.includes('auth') ||
    targets.includes('auth');

  return looksLikeAuth ? 'auth' : 'generic';
}