import { describe, expect, it } from 'vitest';
import { workflows } from '../data/workflows';
import { evaluate } from '../engine/rules';
import { outcome } from '../engine/selectors';

describe.each(workflows)('$label checks', workflow => {
  it('computes each exception result and exact evidence references', () => {
    const item = workflow.cases[0];
    const results = evaluate(workflow.id, item);
    expect(results.map(r => r.status)).toEqual(['pass', 'pass', 'fail', 'missing']);
    expect(results.map(r => r.ruleId)).toEqual(workflow.id === 'mandate' ? ['MAN-01', 'MAN-02', 'MAN-03', 'MAN-04'] : workflow.id === 'change' ? ['CHG-01', 'CHG-02', 'CHG-03', 'CHG-04'] : ['EXC-01', 'EXC-02', 'EXC-03', 'EXC-04']);
    for (const result of results) for (const id of result.evidenceIds) expect(item.evidence.some(e => e.id === id)).toBe(true);
    expect(results[3].missingRequirementKey).toBe(`required:${workflow.id === 'mandate' ? 'signoff' : workflow.id === 'change' ? 'ack' : 'verification'}`);
    if (workflow.id === 'mandate') expect(results[2].evidenceIds).toEqual(['SYN-MAN-E01', 'SYN-MAN-E03']);
    if (workflow.id === 'handoff') expect(results[2].detail).toContain('28 hours');
  });
  it('requires human review even for complete comparison evidence', () => {
    expect(evaluate(workflow.id, workflow.cases[1]).map(r => r.status)).toEqual(['pass', 'pass', 'pass', 'pass']);
    expect(outcome(workflow.id, workflow.cases[1])).toBe(workflow.id === 'handoff' ? 'Closure evidence ready' : 'Evidence ready for review');
  });
  it('responds to missing or changed evidence for every check', () => {
    const complete = workflow.cases[1];
    for (const source of complete.evidence) {
      const item = structuredClone(complete);
      item.evidence = item.evidence.filter(e => e.id !== source.id);
      expect(evaluate(workflow.id, item).some(r => r.status !== 'pass')).toBe(true);
    }
    const mutations = workflow.id === 'mandate'
      ? [['scope', 'approved', false], ['setup', 'complete', false], ['test', 'scope', 'SCOPE-1'], ['signoff', 'signed', false]] as const
      : workflow.id === 'change'
      ? [['request', 'windowEnd', null], ['test', 'passed', false], ['rollback', 'revision', 'CFG-11'], ['ack', 'requestId', 'SYN-OTHER']] as const
      : [['input', 'difference', null], ['assignment', 'role', ''], ['assignment', 'acknowledgedAt', null], ['verification', 'remainingDifference', 1]] as const;
    mutations.forEach(([kind, field, value], index) => {
      const item = structuredClone(complete);
      item.evidence.find(e => e.kind === kind)!.fields[field] = value;
      expect(evaluate(workflow.id, item)[index].status).toBe('fail');
    });
  });
});
it.each([
  ['2026-01-15T08:00:00Z', 'pass'],
  ['2026-01-15T08:00:01Z', 'fail'],
  ['2026-01-14T07:59:59Z', 'fail'],
  ['2026-01-15T13:00:00Z', 'fail'],
  ['not-a-date', 'fail'],
])('ownership acknowledgment boundary %s gives %s', (timestamp, status) => {
  const item = structuredClone(workflows[2].cases[1]);
  item.evidence.find(e => e.kind === 'assignment')!.fields.acknowledgedAt = timestamp;
  expect(evaluate('handoff', item)[2].status).toBe(status);
});
it('rejects unreferenced or non-independent closure evidence', () => {
  for (const [kind, field, value] of [['resolution', 'verificationRef', null], ['verification', 'independent', false]] as const) {
    const item = structuredClone(workflows[2].cases[1]);
    item.evidence.find(e => e.kind === kind)!.fields[field] = value;
    expect(evaluate('handoff', item)[3].status).toBe('fail');
  }
});
it('rejects reversed change windows and cross-case evidence', () => {
  const item = structuredClone(workflows[1].cases[1]);
  item.evidence[0].fields.windowEnd = item.facts.windowStart;
  expect(evaluate('change', item)[0].status).toBe('fail');
  item.evidence[1].caseId = 'SYN-OTHER';
  expect(evaluate('change', item)[1].status).toBe('missing');
});
