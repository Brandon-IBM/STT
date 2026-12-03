import { expect, it } from 'vitest';
import { initialState, reducer } from '../engine/reducer';
import { workflows } from '../data/workflows';
import { visibleResults } from '../engine/selectors';

it('starts paused and enforces navigation bounds', () => {
  expect(initialState.playing).toBe(false);
  expect(reducer(initialState, { type: 'previous' }).stepIndex).toBe(0);
  expect(reducer({ ...initialState, stepIndex: 4 }, { type: 'next' }).stepIndex).toBe(4);
  expect(reducer(initialState, { type: 'tick' })).toBe(initialState);
});
it('plays to final review, stops, and deterministically replays', () => {
  let state = reducer(initialState, { type: 'play' });
  for (let i = 0; i < 4; i++) state = reducer(state, { type: 'tick' });
  expect(state.stepIndex).toBe(4);
  expect(state.playing).toBe(false);
  state = reducer(state, { type: 'play' });
  expect(state.stepIndex).toBe(0);
  expect(state.playing).toBe(true);
  expect(reducer(state, { type: 'play' }).playing).toBe(false);
});
it('inspection and dialogs pause without losing position; reset restores selection', () => {
  const state = { ...initialState, playing: true, stepIndex: 3 };
  const inspected = reducer(state, { type: 'inspect', id: 'SYN-MAN-E03' });
  expect(inspected).toMatchObject({ stepIndex: 3, playing: false, selectedEvidenceId: 'SYN-MAN-E03' });
  expect(reducer(inspected, { type: 'reset' })).toEqual(initialState);
  for (const dialog of ['discovery', 'sources'] as const) {
    const opened = reducer(state, { type: 'dialog', dialog });
    expect(opened).toMatchObject({ stepIndex: 3, playing: false, dialog });
    expect(reducer(opened, { type: 'dialog', dialog: null }).playing).toBe(false);
    expect(reducer(opened, { type: 'play' }).playing).toBe(false);
  }
  expect(reducer(state, { type: 'inspect', id: 'required:signoff' })).toBe(state);
});
it('workflow and case changes reset to the corresponding first evidence', () => {
  const state = { ...initialState, stepIndex: 4, playing: true };
  expect(reducer(state, { type: 'workflow', id: 'change' })).toMatchObject({ workflowId: 'change', caseId: 'SYN-CHG-001', stepIndex: 0, playing: false, selectedEvidenceId: 'SYN-CHG-E01' });
  expect(reducer(state, { type: 'case', id: 'SYN-MAN-002' })).toMatchObject({ stepIndex: 0, playing: false, selectedEvidenceId: 'SYN-MAN-002-E01' });
  expect(reducer(state, { type: 'case', id: 'SYN-CHG-001' })).toBe(state);
});
it('going backward hides future analysis and pauses', () => {
  const state = reducer({ ...initialState, stepIndex: 2, playing: true }, { type: 'previous' });
  expect(visibleResults(state, workflows[0].cases[0])).toEqual([]);
  expect(state.playing).toBe(false);
});
