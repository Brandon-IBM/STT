import { EVALUATION_INSTANT } from '../data/workflows';
import type { CheckResult, DemoCase, EvidenceRecord, WorkflowId } from './types';

export function evaluate(workflow: WorkflowId, item: DemoCase): CheckResult[] {
  const get = (kind: string) => item.evidence.find(e => e.kind === kind && e.caseId === item.id);
  function check(ruleId: string, label: string, kind: string, predicate: (e: EvidenceRecord) => boolean, detail: string, supporting: string[] = []): CheckResult {
    const source = get(kind);
    return {
      ruleId, label,
      status: !source ? 'missing' : predicate(source) ? 'pass' : 'fail',
      evidenceIds: [...supporting.flatMap(k => get(k) ? [get(k)!.id] : []), ...(source ? [source.id] : [])],
      ...(!source ? { missingRequirementKey: `required:${kind}` } : {}),
      detail: !source ? `No source supplied. Required item: ${item.requirements.find(r => r.kind === kind)?.label ?? kind}.` : detail,
    };
  }
  if (workflow === 'mandate') {
    const scope = item.facts.requiredScope;
    return [
      check('MAN-01', 'Scope present and approved', 'scope', e => e.fields.scope === scope && e.fields.approved === true, `Required scope: ${scope}; recorded: ${get('scope')?.fields.scope}. Approval must be recorded.`),
      check('MAN-02', 'Account setup matches scope', 'setup', e => e.fields.scope === scope && e.fields.complete === true, `Required: ${scope}; setup: ${get('setup')?.fields.scope}. Setup must be complete.`),
      check('MAN-03', 'Passed tests match required scope', 'test', e => e.fields.scope === scope && e.fields.passed === true, `Required: ${scope}; test report: ${get('test')?.fields.scope}. A pass for another scope is a scope-version mismatch.`, ['scope']),
      check('MAN-04', 'Operations sign-off matches scope', 'signoff', e => e.fields.scope === scope && e.fields.signed === true, `Sign-off must be recorded for ${scope}.`),
    ];
  }
  if (workflow === 'change') {
    const revision = item.facts.candidateRevision;
    return [
      check('CHG-01', 'Required request fields present', 'request', e =>
        e.fields.requestId === item.id && e.fields.revision === revision &&
        e.fields.changeClass === item.facts.changeClass && typeof e.fields.changeClass === 'string' && e.fields.changeClass.length > 0 &&
        e.fields.windowStart === item.facts.windowStart && e.fields.windowEnd === item.facts.windowEnd &&
        typeof e.fields.windowStart === 'string' && typeof e.fields.windowEnd === 'string' &&
        Date.parse(e.fields.windowStart) < Date.parse(e.fields.windowEnd),
      `Request must identify ${item.id}, ${revision}, change class, and an ordered proposed window.`),
      check('CHG-02', 'Passed tests match candidate', 'test', e => e.fields.revision === revision && e.fields.requestId === item.id && e.fields.passed === true, `Candidate: ${revision}; tested: ${get('test')?.fields.revision}. Request must match ${item.id}.`),
      check('CHG-03', 'Rollback matches candidate', 'rollback', e => e.fields.revision === revision && e.fields.requestId === item.id, `Candidate: ${revision}; rollback: ${get('rollback')?.fields.revision}. Both must reference ${item.id}.`, ['request']),
      check('CHG-04', 'Reviewer acknowledges request', 'ack', e => e.fields.revision === revision && e.fields.requestId === item.id && e.fields.acknowledged === true, `Acknowledgment must reference ${item.id} and ${revision}.`),
    ];
  }
  const opened = Date.parse(String(item.facts.openedAt));
  const now = Date.parse(EVALUATION_INSTANT);
  const assignment = get('assignment');
  const acknowledged = assignment?.fields.acknowledgedAt;
  const ackTime = typeof acknowledged === 'string' ? Date.parse(acknowledged) : now;
  const elapsed = (ackTime - opened) / 3_600_000;
  const closure = check('EXC-04', 'Closure independently verified', 'verification', e =>
    e.fields.independent === true && e.fields.remainingDifference === 0 &&
    get('resolution')?.fields.verificationRef === e.id,
  'Independent verification must report zero remaining difference and be referenced by the resolution note.', ['resolution']);
  return [
    check('EXC-01', 'Input and difference present', 'input', e => typeof e.fields.difference === 'number' && Number.isFinite(e.fields.difference) && e.fields.difference === item.facts.difference, `Input difference: ${get('input')?.fields.difference} units.`),
    check('EXC-02', 'Owner assigned', 'assignment', e => typeof e.fields.role === 'string' && e.fields.role.length > 0 && e.fields.role === item.facts.assignedRole, `Assigned role: ${assignment?.fields.role}.`),
    check('EXC-03', 'Ownership acknowledged within 24h', 'assignment', () => typeof acknowledged === 'string' && Number.isFinite(ackTime) && ackTime >= opened && ackTime <= now && elapsed <= 24,
      `${elapsed} hours ${acknowledged ? 'to acknowledgment' : 'elapsed without acknowledgment'} at ${EVALUATION_INSTANT}. Demo limit: 24 hours.`),
    closure,
  ];
}
