import { useRef } from 'react';
import type { Dispatch } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Info, Pause, Play, RotateCcw, Layers3 } from 'lucide-react';
import { workflows } from '../data/workflows';
import type { DemoState } from '../engine/types';
import type { Action } from '../engine/reducer';
import { steps } from '../engine/selectors';

export function CommandBar({ state, dispatch }: { state: DemoState; dispatch: Dispatch<Action> }) {
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  return <header className="command-bar">
    <div className="title-row">
      <div className="identity"><span className="identity-mark"><Layers3 size={20} strokeWidth={1.6} /></span><h1>State Street Demo</h1><span className="demo-tag">WORKFLOW EXPLORATION</span></div>
      <div className="header-actions">
        <button className="text-button context-button" onClick={() => dispatch({ type: 'dialog', dialog: 'sources' })}><Info size={15} />Context &amp; sources</button>
        <button className="primary discuss" onClick={() => dispatch({ type: 'dialog', dialog: 'discovery' })}>Let’s discuss<ArrowUpRight size={16} /></button>
      </div>
    </div>
    <div className="workflow-row" role="tablist" aria-label="Workflows">
      {workflows.map((workflow, index) => <button
        key={workflow.id} ref={el => { tabs.current[index] = el; }}
        id={`tab-${workflow.id}`} role="tab" aria-selected={state.workflowId === workflow.id}
        aria-controls="workflow-panel" tabIndex={state.workflowId === workflow.id ? 0 : -1}
        className={`workflow-tab ${state.workflowId === workflow.id ? 'active' : ''}`}
        onClick={() => dispatch({ type: 'workflow', id: workflow.id })}
        onKeyDown={event => {
          const target = event.key === 'ArrowRight' ? (index + 1) % 3 : event.key === 'ArrowLeft' ? (index + 2) % 3 : event.key === 'Home' ? 0 : event.key === 'End' ? 2 : null;
          if (target !== null) { event.preventDefault(); dispatch({ type: 'workflow', id: workflows[target].id }); tabs.current[target]?.focus(); }
        }}>
        <span className="tab-number">0{index + 1}</span>{workflow.label}
        {index === 0 && <span className="featured">Featured</span>}
      </button>)}
    </div>
    <div className="playback-row">
      <div className="playback-controls" role="group" aria-label="Playback controls">
        <button className="control" disabled={state.stepIndex === 0} onClick={() => dispatch({ type: 'previous' })}><ArrowLeft size={15} /><span>Previous</span></button>
        <button className="play-button" onClick={() => dispatch({ type: 'play' })}>{state.playing ? <Pause size={14} /> : <Play size={14} fill="currentColor" />}<span>{state.playing ? 'Pause' : state.stepIndex === 4 ? 'Replay' : 'Play'}</span></button>
        <button className="control" disabled={state.stepIndex === 4} onClick={() => dispatch({ type: 'next' })}><span>Next</span><ArrowRight size={15} /></button>
        <span className="control-divider" />
        <button className="control reset" onClick={() => dispatch({ type: 'reset' })}><RotateCcw size={14} /><span>Reset</span></button>
      </div>
      <div className="step-progress">
        <div className="step-caption" aria-live="polite" aria-atomic="true"><strong>{steps[state.stepIndex]}</strong><span>Step {state.stepIndex + 1} of 5</span></div>
        <div className="progress-track" role="progressbar" aria-label={`${steps[state.stepIndex]} — Step ${state.stepIndex + 1} of 5`} aria-valuemin={1} aria-valuemax={5} aria-valuenow={state.stepIndex + 1}>
          {steps.map((step, index) => <span key={step} className={index <= state.stepIndex ? 'filled' : ''} />)}
        </div>
      </div>
    </div>
  </header>;
}
