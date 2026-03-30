export type ScenarioKey =
  | "employee-onboarding"
  | "meeting-to-action"
  | "sla-breach-prevention";

export type ModelMode = "ollama" | "template";

export type WorkflowStatus =
  | "completed"
  | "completed_with_escalation"
  | "completed_with_clarification";

export type AgentRole =
  | "Intake Agent"
  | "Context Agent"
  | "Planner Agent"
  | "Execution Agent"
  | "Recovery Agent"
  | "Verification Agent"
  | "Reporting Agent";

export type EventStatus =
  | "started"
  | "completed"
  | "failed"
  | "retried"
  | "escalated"
  | "blocked";

export type EventTone = "neutral" | "success" | "warning" | "critical";

export interface ScenarioQuickFact {
  label: string;
  value: string;
}

export interface ScenarioSummary {
  key: ScenarioKey;
  name: string;
  category: string;
  tagline: string;
  summary: string;
  painPoint: string;
  successSignal: string;
  autonomyTarget: string;
  riskTrigger: string;
  baselineMinutes: number;
  agentMinutes: number;
  quickFacts: ScenarioQuickFact[];
}

export interface WorkflowPlanStep {
  id: string;
  title: string;
  owner: AgentRole;
  objective: string;
  tool: string;
}

export interface AuditEvent {
  id: string;
  order: number;
  agent: AgentRole;
  title: string;
  detail: string;
  status: EventStatus;
  tone: EventTone;
  tool?: string;
  decision?: string;
  evidence?: string[];
}

export interface Artifact {
  id: string;
  title: string;
  kind:
    | "account"
    | "task"
    | "message"
    | "ticket"
    | "approval"
    | "summary"
    | "meeting"
    | "welcome-pack";
  status: string;
  description: string;
  owner?: string;
  body: string[];
}

export interface ImpactStat {
  label: string;
  value: string;
  note: string;
}

export interface WorkflowRun {
  scenarioKey: ScenarioKey;
  scenarioName: string;
  status: WorkflowStatus;
  modelMode: ModelMode;
  modelName: string;
  startedAt: string;
  elapsedMs: number;
  summary: string;
  reasoning: string[];
  plan: WorkflowPlanStep[];
  events: AuditEvent[];
  artifacts: Artifact[];
  impact: ImpactStat[];
  autonomyScore: number;
  branchCount: number;
  recoveryCount: number;
  finalChecks: string[];
}

export interface EmployeeOnboardingInput {
  workflowType: "employee-onboarding";
  newHire: {
    name: string;
    role: string;
    department: string;
    location: string;
    startDate: string;
  };
  systems: Array<{
    name: string;
    purpose: string;
  }>;
  buddyCandidates: Array<{
    name: string;
    role: string;
    team: string;
    workload: string;
  }>;
  orientationSlots: string[];
  welcomePack: string[];
  failurePlan: {
    system: string;
    errorCode: string;
    escalationTarget: string;
  };
}

export interface MeetingParticipant {
  name: string;
  role: string;
  team: string;
}

export interface MeetingToActionInput {
  workflowType: "meeting-to-action";
  meetingTitle: string;
  trackerName: string;
  participants: MeetingParticipant[];
  transcript: string;
  summaryRecipients: string[];
}

export interface SlaBreachInput {
  workflowType: "sla-breach-prevention";
  requestId: string;
  vendor: string;
  amount: string;
  stuckHours: number;
  submittedAt: string;
  approver: {
    name: string;
    status: string;
    delegate: string;
  };
  delegateRole: string;
  policy: string;
}

export type ScenarioInput =
  | EmployeeOnboardingInput
  | MeetingToActionInput
  | SlaBreachInput;

export interface ScenarioDefinition extends ScenarioSummary {
  input: ScenarioInput;
}

export interface AgentProfile {
  name: AgentRole;
  responsibility: string;
  whyItMatters: string;
}

export interface ArchitectureLayer {
  title: string;
  detail: string;
}

export interface SubmissionAsset {
  title: string;
  detail: string;
}

export interface OllamaHealth {
  available: boolean;
  model: string;
  availableModels: string[];
  baseUrl: string;
}

export interface ModelResult<T> {
  data: T;
  mode: ModelMode;
  modelName: string;
}
