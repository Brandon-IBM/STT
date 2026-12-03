import { workflows } from '../data/workflows';
import type { DemoState, WorkflowId } from './types';

export type Action =
  | { type: 'workflow'; id: WorkflowId }
  | { type: 'case'; id: string }
  | { type: 'inspect'; id: string }
  | { type: 'dialog'; dialog: DemoState['dialog'] }
  | { type: 'next' | 'previous' | 'reset' | 'play' | 'tick' };
export const initialState: DemoState = {
  workflowId: 'mandate', caseId: workflows[0].cases[0].id, stepIndex: 0,
  playing: false, selectedEvidenceId: workflows[0].cases[0].evidence[0].id, dialog: null,
};
export function reducer(state: DemoState, action: Action): DemoState {
  const workflow = workflows.find(w => w.id === state.workflowId)!;
  const reset = (caseId = state.caseId, workflowId = state.workflowId): DemoState => {
    const item = workflows.find(w => w.id === workflowId)!.cases.find(c => c.id === caseId)!;
    return { workflowId, caseId, stepIndex: 0, playing: false, selectedEvidenceId: item.evidence[0]?.id ?? null, dialog: null };
  };
  switch (action.type) {
    case 'workflow': return reset(workflows.find(w => w.id === action.id)!.cases[0].id, action.id);
    case 'case': return workflow.cases.some(c => c.id === action.id) ? reset(action.id) : state;
    case 'inspect': return workflow.cases.find(c => c.id === state.caseId)!.evidence.some(e => e.id === action.id) ? { ...state, selectedEvidenceId: action.id, playing: false } : state;
    case 'dialog': return { ...state, dialog: action.dialog, playing: false };
    case 'reset': return reset();
    case 'previous': return { ...state, stepIndex: Math.max(0, state.stepIndex - 1), playing: false };
    case 'next': return { ...state, stepIndex: Math.min(4, state.stepIndex + 1), playing: false };
    case 'play': return state.dialog ? state : { ...state, stepIndex: state.stepIndex === 4 ? 0 : state.stepIndex, playing: !state.playing };
    case 'tick': return !state.playing ? state : { ...state, stepIndex: Math.min(4, state.stepIndex + 1), playing: state.stepIndex < 3 };
  }
}
