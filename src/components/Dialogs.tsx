import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { ArrowUpRight, MessageSquare, X } from 'lucide-react';
import { researchReferences } from '../data/researchReferences';

function Dialog({ title, close, children, wide = false }: { title: string; close: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const previous = document.activeElement;
    const dialog = ref.current!;
    dialog.showModal();
    return () => { dialog.close(); if (previous instanceof HTMLElement) previous.focus(); };
  }, []);
  return <dialog className={wide ? 'wide-dialog' : ''} ref={ref} aria-labelledby="dialog-title"
    onKeyDown={event => {
      if (event.key !== 'Tab') return;
      const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button, a[href], summary')).filter(el => el.getClientRects().length > 0);
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }}
    onCancel={e => { e.preventDefault(); close(); }} onClick={e => { if (e.target === e.currentTarget) close(); }}>
    <div className="dialog-heading"><span className="eyebrow">A CONVERSATION, NOT A COMMITMENT</span><button className="icon-button" aria-label="Close dialog" onClick={close}><X size={19} /></button></div>
    <h2 id="dialog-title">{title}</h2>{children}
  </dialog>;
}
export function DiscoveryDialog({ close }: { close: () => void }) {
  return <Dialog title="Let’s discuss" close={close}>
    <div className="dialog-intro"><MessageSquare size={18} /><span>Start with what already works.</span></div>
    <ol className="discovery-questions">{['Which workflow does your team own?', 'What do existing tools already cover?', 'Where does evidence still need coordination?', 'What small test would be useful?'].map(question => <li key={question}>{question}</li>)}</ol>
    <div className="discovery-note">Explore only gaps outside existing capabilities.</div>
  </Dialog>;
}
export function ResearchDialog({ close }: { close: () => void }) {
  return <Dialog title="Context & sources" close={close} wide>
    <p>This is a conversation aid, not a State Street-endorsed implementation. It uses synthetic data, deterministic demo rules, and no live integrations.</p>
    <p>No partner feedback, account-specific priorities, confirmed pain points, integration permissions, or workflow inventory was supplied. These concepts may complement existing systems; they do not establish a gap.</p>
    <div className="provenance-list"><p><strong>Mandate readiness</strong> — supplied concept, featured by default.</p><p><strong>Change evidence</strong> — incomplete supplied outreach concept, elaborated for this demo.</p><p><strong>Exception handoff</strong> — inferred discovery hypothesis; the third concept was missing. Not a partner-selected preference.</p></div>
    <p>Official materials retrieved on December 3, 2026 describe technology simplification and existing AI activity. Specific generative-AI deployments and agentic implementation were not independently established. Existing capabilities must be understood first.</p>
    <p>Accents use colors observed in official website CSS, not certified brand tokens. Other colors are demo-specific. Research is separate from operational evidence.</p>
    <details><summary>Supplied research references ({researchReferences.length})</summary><ul className="research-list">{researchReferences.map(source => <li key={source.id}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.title}<ArrowUpRight size={12} /></a><span>{source.status}</span></li>)}</ul></details>
  </Dialog>;
}
