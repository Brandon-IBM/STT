import type { Dispatch } from 'react';
import { ArrowDown, ArrowRight, Check, CheckCircle2, Circle, FileCheck2, FileText, FolderOpen, GitCompareArrows, LockKeyhole, ShieldCheck, TriangleAlert } from 'lucide-react';
import type { CheckResult, DemoCase, DemoState, Field, WorkflowDefinition } from '../engine/types';
import type { Action } from '../engine/reducer';
import { outcome, steps, visibleResults } from '../engine/selectors';
import { EVALUATION_INSTANT } from '../data/workflows';

interface Props { state: DemoState; item: DemoCase; workflow: WorkflowDefinition; dispatch: Dispatch<Action> }
const fieldLabel = (label: string) => label.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());
const valueText = (value: Field) => value === null ? 'Not supplied' : typeof value === 'boolean' ? value ? 'Yes' : 'No' : String(value);
function Fields({ fields }: { fields: Record<string, Field> }) {
  return <dl className="fields">{Object.entries(fields).map(([key, value]) => <div key={key}><dt>{fieldLabel(key)}</dt><dd>{valueText(value)}</dd></div>)}</dl>;
}
function EvidenceButtons({ result, dispatch }: { result: CheckResult; dispatch: Dispatch<Action> }) {
  return <div className="evidence-refs">{result.evidenceIds.map(id => <button key={id} onClick={() => dispatch({ type: 'inspect', id })}><FileText size={11} />{id}</button>)}
    {result.missingRequirementKey && <span className="missing-ref">No source supplied <code>{result.missingRequirementKey}</code></span>}
  </div>;
}
export function ReviewBoundary({ complete, final = false }: { complete: boolean; final?: boolean }) {
  return <div className={`review-boundary ${complete ? 'ready' : ''}`}>
    <LockKeyhole size={16} />
    <div><strong>{final && complete ? 'Evidence ready for review' : 'Human review required'}</strong><p>{final ? complete ? 'Final approval remains with the reviewer.' : 'Missing evidence must be resolved before a decision.' : 'Evidence preparation only. No decision is automated.'}</p></div>
  </div>;
}
export function SourcePanel({ state, item, workflow, dispatch }: Props) {
  const missing = item.requirements.filter(r => !item.evidence.some(e => e.kind === r.kind));
  return <section className="panel source-panel" aria-labelledby="sources-heading">
    <div className="panel-heading"><h3 id="sources-heading"><FolderOpen size={16} />Sources</h3><span className="count">{item.evidence.length} records</span></div>
    <div className="panel-scroll">
      <label className="eyebrow case-label" htmlFor="case-select">SYNTHETIC CASE</label>
      <select id="case-select" value={item.id} onChange={e => dispatch({ type: 'case', id: e.target.value })}>{workflow.cases.map(c => <option key={c.id} value={c.id}>{c.id} · {c.id.endsWith('001') ? 'Exception' : 'Fully evidenced'}</option>)}</select>
      <div className="case-description">{item.title}</div>
      <div className="source-list">
        {item.evidence.map((e, index) => <button className={`source-card ${state.selectedEvidenceId === e.id ? 'selected' : ''}`} key={e.id} aria-pressed={state.selectedEvidenceId === e.id} onClick={() => dispatch({ type: 'inspect', id: e.id })}>
          <span className="document-icon"><FileText size={18} strokeWidth={1.5} /></span>
          <span className="source-copy"><strong>{e.title}</strong><code>{e.id}</code></span>
          <span className="source-index">0{index + 1}</span>
        </button>)}
      </div>
      {missing.length > 0 && <div className="required-block"><div className="eyebrow">UNAVAILABLE REQUIRED ITEM</div>{missing.map(r => <div className="missing-source" key={r.key}><Circle size={15} strokeDasharray="3 3" /><div><strong>{r.label}</strong><span>No source supplied</span><code>{r.key}</code></div></div>)}</div>}
      <div className="source-note"><ShieldCheck size={15} /><span>Local synthetic records.<br />No live systems connected.</span></div>
    </div>
    <div className="panel-foot"><span className="tiny-dot" />Inspectable from the first step</div>
  </section>;
}
export function RecordPanel({ state, item }: Props) {
  const source = item.evidence.find(e => e.id === state.selectedEvidenceId);
  return <section className="panel record-panel" aria-labelledby="record-heading">
    <div className="panel-heading"><h3 id="record-heading"><FileText size={16} />Record</h3><span className="subtle">Evidence inspector</span></div>
    <div className="record-case"><code>{item.id}</code><span><span className="tiny-dot" />{steps[state.stepIndex]}</span></div>
    <div className="panel-scroll record-scroll" tabIndex={0} aria-label="Scrollable evidence details">
      <div className="eyebrow">CASE DETAILS</div>
      <Fields fields={item.facts} />
      {source && <article className="evidence-document">
        <div className="document-topline"><span><FileText size={14} />SYNTHETIC SOURCE</span><span>Read only</span></div>
        <h4>{source.title}</h4><code className="document-id">{source.id}</code>
        <Fields fields={{ caseId: source.caseId, ...source.fields }} />
        <div className="source-body"><div className="eyebrow">FULL RECORD TEXT</div><p>{source.body}</p></div>
      </article>}
    </div>
    <div className="panel-foot"><LockKeyhole size={12} />Source inspection pauses playback</div>
  </section>;
}
export function ChecksPanel({ state, item, workflow, dispatch }: Props) {
  const results = visibleResults(state, item);
  const issues = results.filter(r => r.status !== 'pass');
  const showFindings = state.stepIndex >= 3;
  const complete = results.length > 0 && issues.length === 0;
  return <section className="panel checks-panel" aria-labelledby="checks-heading">
    <div className="panel-heading"><h3 id="checks-heading"><FileCheck2 size={16} />Checks</h3><span className="demo-rule-tag">Demo rules</span></div>
    <div className="panel-scroll checks-scroll" tabIndex={0} aria-label="Scrollable checklist and findings">
      <div className="stage-label"><span className="stage-icon">{state.stepIndex === 4 ? <ShieldCheck size={18} /> : <GitCompareArrows size={18} />}</span><div><div className="eyebrow">CURRENT STAGE</div><h4>{steps[state.stepIndex]}</h4></div><span className="stage-number">0{state.stepIndex + 1}</span></div>
      {state.stepIndex === 0 && <div className="stage-intro"><h4>Start with the evidence.</h4><p>{item.evidence.length} source records are available. Inspect any record, then reveal the checklist.</p><div className="mini-flow"><span>Records</span><ArrowRight size={13} /><span>Checks</span><ArrowRight size={13} /><span>Review</span></div><p className="small-note">Deterministic checks prepare evidence. A person makes the decision.</p></div>}
      {state.stepIndex === 1 && <div className="requirements"><p className="section-description">A synthetic checklist, not State Street policy.</p>{item.requirements.map((r, i) => <div className="requirement" key={r.key}><span>0{i + 1}</span><div><strong>{r.label}</strong><code>{r.key}</code></div></div>)}</div>}
      {state.stepIndex >= 2 && <div className="check-list">
        {showFindings && <div className={`findings-summary ${complete ? 'complete' : ''}`}><span className="eyebrow">{complete ? 'REVIEW PACK ASSEMBLED' : 'REVIEW PACK · ATTENTION NEEDED'}</span><h4>{outcome(workflow.id, item)}</h4><p>{complete ? 'Checklist evidence is complete. This is not approval.' : 'Supporting records and unresolved dependencies are linked below.'}</p></div>}
        {(showFindings && !complete ? issues : results).map(result => <article className={`check-result ${result.status}`} key={result.ruleId}>
          <div className="check-title"><span className="status-icon">{result.status === 'pass' ? <CheckCircle2 size={16} /> : result.status === 'fail' ? <TriangleAlert size={16} /> : <Circle size={16} />}</span><strong>{result.label}</strong><span className="status-word">{result.status === 'pass' ? 'Pass' : result.status === 'fail' ? 'Fail' : 'Missing'}</span></div>
          <div className="rule-detail"><code>{result.ruleId}</code><p>{result.detail}</p><EvidenceButtons result={result} dispatch={dispatch} /></div>
        </article>)}
        {showFindings && !complete && <div className="passed-summary"><Check size={14} />{results.length - issues.length} checks passed · see Compare for all results</div>}
      </div>}
      {state.stepIndex === 4 && <button className="discovery-inline text-button" onClick={() => dispatch({ type: 'dialog', dialog: 'discovery' })}>Explore the coordination question<ArrowRight size={14} /></button>}
      {state.stepIndex > 0 && <div className="evaluation-note">Fixed evaluation · {EVALUATION_INSTANT}<br />No live action or approval is performed.</div>}
    </div>
    <ReviewBoundary complete={complete} final={state.stepIndex === 4} />
  </section>;
}
export function DemoFrame(props: Props) {
  return <main id="workflow-panel" role="tabpanel" aria-labelledby={`tab-${props.workflow.id}`} tabIndex={0}>
    <div className="workspace-heading"><div><h2>{props.workflow.label}</h2><p>{props.workflow.subtitle}</p></div><span className="workflow-note"><span className="tiny-dot" />Evidence preparation <ArrowDown size={12} /> Human decision</span></div>
    <div className="demo-frame"><SourcePanel {...props} /><RecordPanel {...props} /><ChecksPanel {...props} /></div>
  </main>;
}
