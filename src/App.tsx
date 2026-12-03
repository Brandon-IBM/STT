import { useEffect, useReducer } from 'react';
import { ShieldCheck } from 'lucide-react';
import { CommandBar } from './components/CommandBar';
import { DemoFrame } from './components/DemoFrame';
import { DiscoveryDialog, ResearchDialog } from './components/Dialogs';
import { workflows } from './data/workflows';
import { initialState, reducer } from './engine/reducer';

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const workflow = workflows.find(w => w.id === state.workflowId)!;
  const item = workflow.cases.find(c => c.id === state.caseId)!;
  useEffect(() => {
    if (!state.playing) return;
    const timer = window.setTimeout(() => dispatch({ type: 'tick' }), 2500);
    return () => window.clearTimeout(timer);
  }, [state.playing, state.stepIndex]);
  return <div className="demo-shell">
    <CommandBar state={state} dispatch={dispatch} />
    <DemoFrame state={state} workflow={workflow} item={item} dispatch={dispatch} />
    <footer><span><ShieldCheck size={13} />Simulated demonstration · Synthetic data · Human review required</span><span className="footer-right">Prepared evidence. Human judgment.</span></footer>
    {state.dialog === 'discovery' && <DiscoveryDialog close={() => dispatch({ type: 'dialog', dialog: null })} />}
    {state.dialog === 'sources' && <ResearchDialog close={() => dispatch({ type: 'dialog', dialog: null })} />}
  </div>;
}
