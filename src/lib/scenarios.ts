import type {
  EmployeeOnboardingInput,
  MeetingToActionInput,
  ScenarioDefinition,
  ScenarioKey,
  ScenarioSummary,
  SlaBreachInput,
} from "@/lib/types";

const employeeOnboardingInput: EmployeeOnboardingInput = {
  workflowType: "employee-onboarding",
  newHire: {
    name: "Aanya Rao",
    role: "Product Operations Manager",
    department: "Enterprise Operations",
    location: "Bengaluru",
    startDate: "2026-04-06",
  },
  systems: [
    { name: "Google Workspace", purpose: "Email and calendar" },
    { name: "Jira", purpose: "Project delivery and ticketing" },
    { name: "Notion", purpose: "Team wiki and onboarding docs" },
  ],
  buddyCandidates: [
    {
      name: "Rhea Kapoor",
      role: "Senior Ops Manager",
      team: "Enterprise Operations",
      workload: "1 active buddy assignment",
    },
    {
      name: "Varun Singh",
      role: "Program Manager",
      team: "Revenue Operations",
      workload: "2 active buddy assignments",
    },
  ],
  orientationSlots: [
    "2026-04-06 10:00 IST",
    "2026-04-06 14:00 IST",
    "2026-04-07 11:00 IST",
  ],
  welcomePack: [
    "Day 1 agenda",
    "Security policy",
    "Ops playbook",
    "30-60-90 day expectations",
  ],
  failurePlan: {
    system: "Jira",
    errorCode: "ACCESS_POLICY_403",
    escalationTarget: "IT Service Desk L2",
  },
};

const meetingToActionInput: MeetingToActionInput = {
  workflowType: "meeting-to-action",
  meetingTitle: "Q2 Procurement Automation Sync",
  trackerName: "Linear",
  participants: [
    { name: "Priya Menon", role: "Chief of Staff", team: "Strategy" },
    { name: "Arjun Shah", role: "Procurement Lead", team: "Finance" },
    { name: "Neha Verma", role: "Finance Ops Manager", team: "Finance" },
    { name: "Kabir Mehta", role: "Engineering Manager", team: "Platform" },
  ],
  transcript: `Priya: We need procurement automation to reduce manual follow-up before the Q2 vendor refresh.
Arjun: I can shortlist the top eight vendors for the pilot and share that by Wednesday evening.
Neha: Once Arjun shares the shortlist, I will validate payment terms and risk flags by Friday afternoon.
Kabir: Engineering can expose the spend API to the workflow engine. I will get a sandbox endpoint ready by Thursday.
Priya: Great. Someone should own the procurement communications pack before Friday so vendors know what changes to expect.
Arjun: We also agreed the pilot starts with software renewals above 15 lakh.
Neha: The exec update should go out right after the tracker is ready.`,
  summaryRecipients: [
    "priya.menon@tracepilot.demo",
    "arjun.shah@tracepilot.demo",
    "neha.verma@tracepilot.demo",
    "kabir.mehta@tracepilot.demo",
  ],
};

const slaBreachInput: SlaBreachInput = {
  workflowType: "sla-breach-prevention",
  requestId: "PR-4821",
  vendor: "Nova Industrial Systems",
  amount: "INR 38,40,000",
  stuckHours: 52,
  submittedAt: "2026-03-28 09:30 IST",
  approver: {
    name: "Vikram Desai",
    status: "On leave until 2026-04-02",
    delegate: "Megha Bansal",
  },
  delegateRole: "Associate Director, Procurement",
  policy:
    "If an approval remains blocked for 48 hours and the approver is unavailable, route to the documented delegate and log the override reason.",
};

export const scenarioCatalog: Record<ScenarioKey, ScenarioDefinition> = {
  "employee-onboarding": {
    key: "employee-onboarding",
    name: "Employee Onboarding",
    category: "Autonomous Enterprise Workflow",
    tagline: "Provision access, line up humans, and recover from system failures on Day 0.",
    summary:
      "A new Product Operations Manager joins on Monday. The agent must provision accounts across three systems, assign a buddy, schedule orientation, and send a welcome pack while handling a Jira access failure.",
    painPoint:
      "Manual onboarding breaks when one dependency fails; people lose hours chasing IT, calendar slots, and managers for updates.",
    successSignal:
      "All critical Day 1 tasks complete automatically, and the Jira failure is retried then escalated with a full audit trail.",
    autonomyTarget: "6 autonomous actions, 1 retry branch, 1 escalation branch",
    riskTrigger: "Jira returns ACCESS_POLICY_403 on provisioning.",
    baselineMinutes: 180,
    agentMinutes: 28,
    quickFacts: [
      { label: "Systems", value: "3" },
      { label: "Failure branch", value: "Retry + IT escalation" },
      { label: "Human handoff", value: "Only Jira admin unblock" },
    ],
    input: employeeOnboardingInput,
  },
  "meeting-to-action": {
    key: "meeting-to-action",
    name: "Meeting to Action",
    category: "Meeting Intelligence",
    tagline: "Turn transcripts into owned tasks, clear summaries, and safe clarifications.",
    summary:
      "The agent must parse a meeting transcript, extract decisions, create tasks in the project tracker, assign owners based on context, and send a recap while refusing to guess on an ambiguous action item.",
    painPoint:
      "Decisions disappear after meetings because nobody owns the follow-up and ambiguous asks silently fall through.",
    successSignal:
      "Clear tasks are created automatically, a summary goes to all participants, and the ambiguous action item is flagged for clarification instead of being assigned blindly.",
    autonomyTarget: "5 autonomous actions, 1 clarification branch",
    riskTrigger: "The communications-pack action item has no confident owner in the transcript.",
    baselineMinutes: 95,
    agentMinutes: 16,
    quickFacts: [
      { label: "Participants", value: "4" },
      { label: "Tasks created", value: "3 clear + 1 clarification" },
      { label: "Tracker", value: "Linear simulation" },
    ],
    input: meetingToActionInput,
  },
  "sla-breach-prevention": {
    key: "sla-breach-prevention",
    name: "SLA Breach Prevention",
    category: "Workflow Health Monitor",
    tagline: "Catch a stuck approval, reroute it, and record every override before the SLA breaks.",
    summary:
      "A procurement approval has been stuck for more than 48 hours because the approver is on leave. The agent must identify the bottleneck, reroute to the delegate, and log the override with policy-backed reasoning.",
    painPoint:
      "Approval queues hide silent blockers until penalties hit; by then, the business loses money and trust.",
    successSignal:
      "The blocked request is rerouted to the correct delegate, stakeholders are notified, and the override is fully logged before the SLA slips.",
    autonomyTarget: "5 autonomous actions, 1 reroute branch",
    riskTrigger: "Primary approver is unavailable and the SLA window is already in danger.",
    baselineMinutes: 140,
    agentMinutes: 11,
    quickFacts: [
      { label: "Blocked hours", value: "52" },
      { label: "Value at risk", value: "INR 38.4L request" },
      { label: "Intervention", value: "Delegate reroute + audit log" },
    ],
    input: slaBreachInput,
  },
};

export const scenarioSummaries: ScenarioSummary[] = Object.values(
  scenarioCatalog,
).map((scenario) => ({
  key: scenario.key,
  name: scenario.name,
  category: scenario.category,
  tagline: scenario.tagline,
  summary: scenario.summary,
  painPoint: scenario.painPoint,
  successSignal: scenario.successSignal,
  autonomyTarget: scenario.autonomyTarget,
  riskTrigger: scenario.riskTrigger,
  baselineMinutes: scenario.baselineMinutes,
  agentMinutes: scenario.agentMinutes,
  quickFacts: scenario.quickFacts,
}));

export function getScenarioDefinition(key: ScenarioKey): ScenarioDefinition {
  return scenarioCatalog[key];
}

export function isScenarioKey(value: string): value is ScenarioKey {
  return value in scenarioCatalog;
}
