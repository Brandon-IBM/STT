import { evaluate } from './rules';
import type { DemoCase, DemoState, WorkflowId } from './types';

export const steps = ['Sources', 'Requirements', 'Compare', 'Findings', 'Human review'];
export function visibleResults(state: DemoState, item: DemoCase) {
  return state.stepIndex >= 2 ? evaluate(state.workflowId, item) : [];
}
export function outcome(workflow: WorkflowId, item: DemoCase) {
  const issues = evaluate(workflow, item).filter(r => r.status !== 'pass').length;
  if (workflow === 'handoff') return issues ? 'Handoff needs review' : 'Closure evidence ready';
  return issues ? `${issues} ${workflow === 'mandate' ? 'readiness issues' : 'evidence gaps'}` : 'Evidence ready for review';
}
