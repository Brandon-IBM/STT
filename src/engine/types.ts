export type WorkflowId = 'mandate' | 'change' | 'handoff';
export type CheckStatus = 'pass' | 'fail' | 'missing';
export type Field = string | number | boolean | null;
export interface EvidenceRecord {
  id: string;
  caseId: string;
  kind: string;
  title: string;
  fields: Record<string, Field>;
  body: string;
}
export interface RequiredEvidence { key: string; label: string; kind: string }
export interface CheckResult {
  ruleId: string;
  label: string;
  status: CheckStatus;
  evidenceIds: string[];
  missingRequirementKey?: string;
  detail: string;
}
export interface DemoCase {
  id: string;
  title: string;
  facts: Record<string, Field>;
  evidence: EvidenceRecord[];
  requirements: RequiredEvidence[];
}
export interface WorkflowDefinition {
  id: WorkflowId;
  label: string;
  subtitle: string;
  provenance: 'supplied' | 'partially-supplied' | 'assumed';
  cases: DemoCase[];
}
export interface DemoState {
  workflowId: WorkflowId;
  caseId: string;
  stepIndex: number;
  playing: boolean;
  selectedEvidenceId: string | null;
  dialog: 'discovery' | 'sources' | null;
}
