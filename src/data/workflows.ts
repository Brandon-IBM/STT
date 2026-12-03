import type { DemoCase, EvidenceRecord, Field, RequiredEvidence, WorkflowDefinition } from '../engine/types';

export const EVALUATION_INSTANT = '2026-01-15T12:00:00Z';
const requirements = (items: [string, string][]): RequiredEvidence[] =>
  items.map(([kind, label]) => ({ key: `required:${kind}`, kind, label }));
function record(caseId: string, id: string, kind: string, title: string, fields: Record<string, Field>, body: string): EvidenceRecord {
  return { id, caseId, kind, title, fields: { recordedAt: '2026-01-14T10:00:00Z', ...fields }, body };
}
function mandate(complete: boolean): DemoCase {
  const id = complete ? 'SYN-MAN-002' : 'SYN-MAN-001';
  const prefix = complete ? 'SYN-MAN-002-E' : 'SYN-MAN-E';
  return {
    id, title: complete ? 'Fully evidenced comparison' : 'Scope dependency review',
    facts: { requiredScope: 'SCOPE-2', targetDate: '2026-01-20', preparedBy: 'Readiness coordinator' },
    requirements: requirements([['scope', 'Approved scope'], ['setup', 'Account setup'], ['test', 'Passed test report'], ['signoff', 'Operations sign-off']]),
    evidence: [
      record(id, `${prefix}01`, 'scope', 'Approved scope', { scope: 'SCOPE-2', approved: true, reviewer: 'Scope reviewer' }, 'Scope reviewer recorded approval of SCOPE-2. This defines the required scope for readiness evidence.'),
      record(id, `${prefix}02`, 'setup', 'Account setup', { scope: 'SCOPE-2', complete: true }, 'Account setup is complete and references SCOPE-2. Prepared by the Setup coordinator.'),
      record(id, `${prefix}03`, 'test', 'Test report', { scope: complete ? 'SCOPE-2' : 'SCOPE-1', passed: true }, `Test coordinator recorded a passed test run for ${complete ? 'SCOPE-2' : 'SCOPE-1'}. A passed run does not establish readiness for a different scope.`),
      ...(complete ? [record(id, `${prefix}04`, 'signoff', 'Operations sign-off', { scope: 'SCOPE-2', signed: true, reviewer: 'Operations reviewer' }, 'Operations reviewer recorded sign-off for SCOPE-2. Final mandate approval remains a separate human decision.')] : []),
    ],
  };
}
function change(complete: boolean): DemoCase {
  const id = complete ? 'SYN-CHG-002' : 'SYN-CHG-001';
  const prefix = complete ? 'SYN-CHG-002-E' : 'SYN-CHG-E';
  const start = '2026-01-16T20:00:00Z', end = '2026-01-16T21:00:00Z';
  return {
    id, title: complete ? 'Fully evidenced comparison' : 'Revision evidence review',
    facts: { changeClass: 'Reporting configuration', candidateRevision: 'CFG-12', windowStart: start, windowEnd: end },
    requirements: requirements([['request', 'Complete change request'], ['test', 'Passed revision test'], ['rollback', 'Matching rollback plan'], ['ack', 'Reviewer acknowledgment']]),
    evidence: [
      record(id, `${prefix}01`, 'request', 'Change request', { requestId: id, revision: 'CFG-12', changeClass: 'Reporting configuration', windowStart: start, windowEnd: end }, `Change coordinator proposes reporting configuration CFG-12 for ${id}. Window: ${start} to ${end}. This is a request, not authorization.`),
      record(id, `${prefix}02`, 'test', 'Revision test', { requestId: id, revision: 'CFG-12', passed: true }, `Test coordinator recorded a passed run for CFG-12 and request ${id}.`),
      record(id, `${prefix}03`, 'rollback', 'Rollback plan', { requestId: id, revision: complete ? 'CFG-12' : 'CFG-11' }, `Rollback plan prepared by Change coordinator references ${complete ? 'CFG-12' : 'CFG-11'} for request ${id}. No change has been executed.`),
      ...(complete ? [record(id, `${prefix}04`, 'ack', 'Reviewer acknowledgment', { requestId: id, revision: 'CFG-12', acknowledged: true, reviewer: 'Change reviewer' }, `Change reviewer acknowledges the evidence for ${id}, CFG-12. Acknowledgment does not authorize execution.`)] : []),
    ],
  };
}
function handoff(complete: boolean): DemoCase {
  const id = complete ? 'SYN-EXC-002' : 'SYN-EXC-001';
  const prefix = complete ? 'SYN-EXC-002-E' : 'SYN-EXC-E';
  return {
    id, title: complete ? 'Fully evidenced comparison' : 'Unverified resolution',
    facts: { type: 'Position-file reconciliation', difference: 125, openedAt: '2026-01-14T08:00:00Z', assignedRole: 'Reconciliation reviewer' },
    requirements: requirements([['input', 'Input snapshot'], ['assignment', 'Acknowledged ownership'], ['resolution', 'Resolution note'], ['verification', 'Independent zero-difference verification']]),
    evidence: [
      record(id, `${prefix}01`, 'input', 'Input snapshot', { difference: 125, type: 'Position-file reconciliation' }, 'Input coordinator recorded a 125-unit difference in the synthetic position-file reconciliation.'),
      record(id, `${prefix}02`, 'assignment', 'Owner assignment', { role: 'Reconciliation reviewer', acknowledgedAt: complete ? '2026-01-14T12:00:00Z' : null }, complete ? 'Reconciliation reviewer acknowledged ownership four hours after the case opened.' : 'Assigned to Reconciliation reviewer. No ownership acknowledgment has been supplied.'),
      record(id, `${prefix}03`, 'resolution', 'Resolution note', { note: 'corrected', verificationRef: complete ? `${prefix}04` : null, author: 'Resolution coordinator' }, 'Resolution coordinator notes: "corrected". This note alone is not independent verification and cannot close the case.'),
      ...(complete ? [record(id, `${prefix}04`, 'verification', 'Independent verification', { remainingDifference: 0, independent: true, reviewer: 'Independent reviewer', recordedAt: '2026-01-14T16:00:00Z' }, 'Independent reviewer checked the corrected snapshot and recorded zero remaining difference. Human closure is still required.')] : []),
    ],
  };
}
export const workflows: WorkflowDefinition[] = [
  { id: 'mandate', label: 'Mandate readiness', subtitle: 'Readiness evidence before go/no-go', provenance: 'supplied', cases: [mandate(false), mandate(true)] },
  { id: 'change', label: 'Change evidence', subtitle: 'Checklist before change approval', provenance: 'partially-supplied', cases: [change(false), change(true)] },
  { id: 'handoff', label: 'Exception handoff', subtitle: 'Ownership and closure evidence', provenance: 'assumed', cases: [handoff(false), handoff(true)] },
];
