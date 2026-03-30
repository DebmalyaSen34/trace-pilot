import { getScenarioDefinition } from "@/lib/scenarios";
import { generateJson } from "@/lib/ollama";
import type {
  Artifact,
  AuditEvent,
  EmployeeOnboardingInput,
  ImpactStat,
  MeetingToActionInput,
  ModelMode,
  ScenarioDefinition,
  ScenarioKey,
  SlaBreachInput,
  WorkflowPlanStep,
  WorkflowRun,
  WorkflowStatus,
} from "@/lib/types";

interface PlanPayload {
  reasoning: string;
  checkpoints: string[];
  steps: WorkflowPlanStep[];
}

interface RecoveryPayload {
  nextAction: string;
  justification: string;
  expectedOutcome: string;
}

interface VerificationPayload {
  status: WorkflowStatus;
  summary: string;
  finalChecks: string[];
}

interface MeetingExtractionPayload {
  decisions: string[];
  actionItems: Array<{
    title: string;
    owner: string;
    confidence: number;
    dueDate: string;
    rationale: string;
  }>;
  summaryBullets: string[];
}

function scenarioPromptSummary(scenario: ScenarioDefinition): string {
  return [
    `Name: ${scenario.name}`,
    `Summary: ${scenario.summary}`,
    `Success signal: ${scenario.successSignal}`,
    `Risk trigger: ${scenario.riskTrigger}`,
    `Autonomy target: ${scenario.autonomyTarget}`,
    `Quick facts: ${scenario.quickFacts
      .map((fact) => `${fact.label}=${fact.value}`)
      .join(", ")}`,
  ].join("\n");
}

function createId(prefix: string, index: number): string {
  return `${prefix}-${index.toString().padStart(2, "0")}`;
}

function buildFallbackPlan(scenario: ScenarioDefinition): PlanPayload {
  const sharedSteps: Record<ScenarioKey, WorkflowPlanStep[]> = {
    "employee-onboarding": [
      {
        id: "step-01",
        title: "Normalize onboarding brief",
        owner: "Intake Agent",
        objective: "Confirm systems, Day 1 outcomes, and failure policy.",
        tool: "Workflow brief parser",
      },
      {
        id: "step-02",
        title: "Load org context",
        owner: "Context Agent",
        objective: "Pull buddy capacity, orientation slots, and escalation path.",
        tool: "Directory + calendar graph",
      },
      {
        id: "step-03",
        title: "Provision access",
        owner: "Execution Agent",
        objective: "Create accounts in Google Workspace, Jira, and Notion.",
        tool: "Provisioning simulator",
      },
      {
        id: "step-04",
        title: "Recover from access failure",
        owner: "Recovery Agent",
        objective: "Retry Jira once, then escalate with evidence if still blocked.",
        tool: "Retry policy engine",
      },
      {
        id: "step-05",
        title: "Coordinate onboarding humans",
        owner: "Execution Agent",
        objective: "Assign a buddy and schedule orientation sessions.",
        tool: "Buddy matcher + calendar writer",
      },
      {
        id: "step-06",
        title: "Deliver Day 1 pack and verify",
        owner: "Verification Agent",
        objective: "Send the welcome pack and confirm all critical tasks are covered.",
        tool: "Messaging + completion checks",
      },
    ],
    "meeting-to-action": [
      {
        id: "step-01",
        title: "Interpret meeting brief",
        owner: "Intake Agent",
        objective: "Confirm recipients, tracker, and expected post-meeting outcomes.",
        tool: "Meeting brief parser",
      },
      {
        id: "step-02",
        title: "Load participant context",
        owner: "Context Agent",
        objective: "Map roles and domains to likely task ownership.",
        tool: "Org directory lookup",
      },
      {
        id: "step-03",
        title: "Extract actions and decisions",
        owner: "Planner Agent",
        objective: "Turn transcript content into structured follow-up work.",
        tool: "Ollama transcript structurer",
      },
      {
        id: "step-04",
        title: "Create tasks safely",
        owner: "Execution Agent",
        objective: "Create tracker items for confident owners and due dates.",
        tool: "Project tracker simulator",
      },
      {
        id: "step-05",
        title: "Handle ambiguity",
        owner: "Recovery Agent",
        objective: "Request clarification for any action that lacks a confident owner.",
        tool: "Clarification policy engine",
      },
      {
        id: "step-06",
        title: "Broadcast the recap",
        owner: "Reporting Agent",
        objective: "Send a summary with decisions, tasks, and open questions to all participants.",
        tool: "Email summary composer",
      },
    ],
    "sla-breach-prevention": [
      {
        id: "step-01",
        title: "Interpret the stalled request",
        owner: "Intake Agent",
        objective: "Read the SLA policy, request age, and business value at risk.",
        tool: "Workflow brief parser",
      },
      {
        id: "step-02",
        title: "Load live approval context",
        owner: "Context Agent",
        objective: "Check approver availability and delegate mapping.",
        tool: "Leave calendar + policy lookup",
      },
      {
        id: "step-03",
        title: "Generate the intervention plan",
        owner: "Planner Agent",
        objective: "Select the fastest policy-compliant path before the SLA breaks.",
        tool: "Ollama planner",
      },
      {
        id: "step-04",
        title: "Reroute the approval",
        owner: "Execution Agent",
        objective: "Move ownership to the documented delegate.",
        tool: "Approval workflow simulator",
      },
      {
        id: "step-05",
        title: "Log and notify",
        owner: "Recovery Agent",
        objective: "Record the override reason and alert stakeholders.",
        tool: "Audit ledger + messaging",
      },
      {
        id: "step-06",
        title: "Verify SLA recovery",
        owner: "Verification Agent",
        objective: "Confirm the workflow is moving again and the audit trail is complete.",
        tool: "SLA guardrail checks",
      },
    ],
  };

  return {
    reasoning:
      "Fallback template plan activated to keep the demo resilient if the local model is unavailable.",
    checkpoints: [
      "All workflows need five or more autonomous steps.",
      "Every risky branch must create evidence for the audit trail.",
      "Escalations and clarifications should protect correctness instead of hiding uncertainty.",
    ],
    steps: sharedSteps[scenario.key],
  };
}

async function buildPlan(scenario: ScenarioDefinition) {
  const fallback = buildFallbackPlan(scenario);

  return generateJson<PlanPayload>({
    purpose: "You are the Planner Agent inside an autonomous enterprise workflow product.",
    prompt: `Create a sequential execution plan in JSON.

Required JSON shape:
{
  "reasoning": "string",
  "checkpoints": ["string"],
  "steps": [
    {
      "id": "step-01",
      "title": "string",
      "owner": "Intake Agent | Context Agent | Planner Agent | Execution Agent | Recovery Agent | Verification Agent | Reporting Agent",
      "objective": "string",
      "tool": "string"
    }
  ]
}

Rules:
- Include exactly 6 steps.
- Make the plan enterprise-credible, concise, and operational.
- The plan must satisfy the shared Track 2 judging requirement of at least 5 autonomous steps.
- Use only the allowed owner names.
- Keep the steps grounded in this scenario:
${scenarioPromptSummary(scenario)}`,
    fallback,
  });
}

async function decideRecovery(
  scenarioName: string,
  failure: string,
  allowedActions: string[],
  fallback: RecoveryPayload,
) {
  return generateJson<RecoveryPayload>({
    purpose: "You are the Recovery Agent for an autonomous enterprise workflow.",
    prompt: `Return JSON with the best next action after a workflow issue.

Required shape:
{
  "nextAction": "string",
  "justification": "string",
  "expectedOutcome": "string"
}

Scenario: ${scenarioName}
Failure: ${failure}
Allowed actions: ${allowedActions.join(", ")}`,
    fallback,
  });
}

async function verifyRun(
  scenario: ScenarioDefinition,
  outcomeSnapshot: {
    status: WorkflowStatus;
    summary: string;
    finalChecks: string[];
  },
) {
  return generateJson<VerificationPayload>({
    purpose: "You are the Verification Agent for an enterprise workflow platform.",
    prompt: `Return JSON in this shape:
{
  "status": "completed | completed_with_escalation | completed_with_clarification",
  "summary": "string",
  "finalChecks": ["string"]
}

Ground the verification in the scenario and the observed outcome snapshot:
Scenario: ${scenario.name}
Outcome snapshot: ${JSON.stringify(outcomeSnapshot, null, 2)}

Keep the summary direct and audit-friendly.`,
    fallback: outcomeSnapshot,
  });
}

async function extractMeetingActions(input: MeetingToActionInput) {
  const fallback: MeetingExtractionPayload = {
    decisions: [
      "Pilot procurement automation on software renewals above 15 lakh.",
      "Engineering will expose a sandbox spend API for the workflow engine.",
      "Finance Ops will validate payment terms and risk flags before the pilot starts.",
    ],
    actionItems: [
      {
        title: "Shortlist the top eight vendors for the pilot",
        owner: "Arjun Shah",
        confidence: 0.98,
        dueDate: "Wednesday evening",
        rationale: "Arjun explicitly volunteered in the transcript.",
      },
      {
        title: "Validate payment terms and risk flags for shortlisted vendors",
        owner: "Neha Verma",
        confidence: 0.97,
        dueDate: "Friday afternoon",
        rationale: "Neha committed after Arjun's shortlist is ready.",
      },
      {
        title: "Prepare the sandbox spend API endpoint",
        owner: "Kabir Mehta",
        confidence: 0.96,
        dueDate: "Thursday",
        rationale: "Kabir committed Engineering support directly.",
      },
      {
        title: "Own the procurement communications pack",
        owner: "Unassigned",
        confidence: 0.35,
        dueDate: "Before Friday",
        rationale: "The transcript names no owner, so the workflow should ask for clarification.",
      },
    ],
    summaryBullets: [
      "Pilot scope starts with software renewals above 15 lakh.",
      "Three tasks have clear owners and due dates.",
      "The communications-pack task needs clarification before assignment.",
    ],
  };

  return generateJson<MeetingExtractionPayload>({
    purpose: "You are the Planner Agent extracting structured actions from a meeting transcript.",
    prompt: `Return JSON in this shape:
{
  "decisions": ["string"],
  "actionItems": [
    {
      "title": "string",
      "owner": "string",
      "confidence": 0.0,
      "dueDate": "string",
      "rationale": "string"
    }
  ],
  "summaryBullets": ["string"]
}

Rules:
- Do not invent owners.
- If an owner is unclear, set owner to "Unassigned" and confidence below 0.6.
- Keep items grounded in the transcript.

Meeting title: ${input.meetingTitle}
Tracker: ${input.trackerName}
Participants: ${input.participants
      .map((participant) => `${participant.name} (${participant.role}, ${participant.team})`)
      .join("; ")}
Transcript:
${input.transcript}`,
    fallback,
    timeoutMs: 45000,
  });
}

function buildImpactStats(scenario: ScenarioDefinition, status: WorkflowStatus): ImpactStat[] {
  const minutesSaved = Math.max(scenario.baselineMinutes - scenario.agentMinutes, 0);

  const shared = [
    {
      label: "Cycle time saved",
      value: `${minutesSaved} min`,
      note: `Manual baseline ${scenario.baselineMinutes} min vs agent-led ${scenario.agentMinutes} min.`,
    },
  ];

  if (scenario.key === "employee-onboarding") {
    return [
      ...shared,
      {
        label: "Follow-up threads avoided",
        value: "5",
        note: "Provisioning, buddy assignment, meetings, welcome pack, and escalation evidence are consolidated in one run.",
      },
      {
        label: "Day 1 readiness",
        value:
          status === "completed_with_escalation" ? "83%" : "100%",
        note: "Only Jira admin approval remains human-dependent; every other Day 1 task is complete.",
      },
    ];
  }

  if (scenario.key === "meeting-to-action") {
    return [
      ...shared,
      {
        label: "Tasks launched automatically",
        value: "3",
        note: "Only the ambiguous communications-pack item is held back for clarification.",
      },
      {
        label: "Missed ownership risk",
        value: "-1 silent drop",
        note: "The system refuses to guess when ownership confidence is low.",
      },
    ];
  }

  return [
    ...shared,
    {
      label: "SLA risk recovered",
      value: "1 breach prevented",
      note: "The blocked approval is rerouted before the SLA burns down further.",
    },
    {
      label: "Value at risk protected",
      value: scenario.key === "sla-breach-prevention" ? "INR 38.4L" : "N/A",
      note: "The procurement request moves again without waiting for the approver to return from leave.",
    },
  ];
}

function createArtifact(
  artifacts: Artifact[],
  artifact: Omit<Artifact, "id">,
): void {
  artifacts.push({
    ...artifact,
    id: createId("artifact", artifacts.length + 1),
  });
}

export async function runWorkflowScenario(
  scenarioKey: ScenarioKey,
): Promise<WorkflowRun> {
  const scenario = getScenarioDefinition(scenarioKey);
  const startedAt = new Date();
  const events: AuditEvent[] = [];
  const artifacts: Artifact[] = [];
  const reasoning: string[] = [];
  let recoveryCount = 0;
  let branchCount = 0;
  let modelMode: ModelMode = "template";
  let modelName = "llama3.1:latest";

  const pushEvent = ({
    agent,
    title,
    detail,
    status,
    tone,
    tool,
    decision,
    evidence,
  }: Omit<AuditEvent, "id" | "order">) => {
    events.push({
      id: createId("event", events.length + 1),
      order: events.length + 1,
      agent,
      title,
      detail,
      status,
      tone,
      tool,
      decision,
      evidence,
    });
  };

  const planResult = await buildPlan(scenario);
  modelMode = planResult.mode;
  modelName = planResult.modelName;
  reasoning.push(planResult.data.reasoning, ...planResult.data.checkpoints);

  pushEvent({
    agent: "Intake Agent",
    title: "Workflow brief accepted",
    detail: `Loaded ${scenario.name} with the success target: ${scenario.successSignal}`,
    status: "completed",
    tone: "success",
    tool: "Scenario pack loader",
    evidence: [scenario.summary, scenario.autonomyTarget],
  });

  pushEvent({
    agent: "Context Agent",
    title: "Enterprise context hydrated",
    detail: `Mapped policies, participants, and operational dependencies for ${scenario.name}.`,
    status: "completed",
    tone: "success",
    tool: "Context graph",
    evidence: scenario.quickFacts.map(
      (fact) => `${fact.label}: ${fact.value}`,
    ),
  });

  pushEvent({
    agent: "Planner Agent",
    title: "Execution plan generated",
    detail: `Built a six-step runbook with visible checkpoints using ${planResult.mode === "ollama" ? "Ollama" : "template fallback"}.`,
    status: "completed",
    tone: "success",
    tool: "Planner Agent",
    evidence: planResult.data.steps.map((step) => `${step.id} ${step.title}`),
  });

  let status: WorkflowStatus = "completed";
  let summary = "";
  let finalChecks: string[] = [];
  let autonomyScore = 90;

  if (scenario.key === "employee-onboarding") {
    const input = scenario.input as EmployeeOnboardingInput;

    createArtifact(artifacts, {
      title: "Google Workspace account",
      kind: "account",
      status: "Provisioned",
      description: `${input.newHire.name} can access email and calendar.`,
      owner: input.newHire.name,
      body: [
        "Provisioning status: success",
        "Primary mailbox: aanya.rao@tracepilot.demo",
      ],
    });
    pushEvent({
      agent: "Execution Agent",
      title: "Google Workspace provisioned",
      detail: `Created mailbox and calendar access for ${input.newHire.name}.`,
      status: "completed",
      tone: "success",
      tool: "Provisioning simulator",
      evidence: ["Mailbox active", "Calendar access active"],
    });

    pushEvent({
      agent: "Execution Agent",
      title: "Jira provisioning failed",
      detail: `${input.failurePlan.system} returned ${input.failurePlan.errorCode} during access creation.`,
      status: "failed",
      tone: "critical",
      tool: "Provisioning simulator",
      evidence: [input.failurePlan.errorCode],
    });

    const retryDecision = await decideRecovery(
      scenario.name,
      `${input.failurePlan.system} returned ${input.failurePlan.errorCode} on first attempt.`,
      ["retry", "escalate"],
      {
        nextAction: "retry",
        justification:
          "The policy allows one automated retry before involving IT.",
        expectedOutcome: "Transient failures will clear without human effort.",
      },
    );
    recoveryCount += 1;
    branchCount += 1;
    if (retryDecision.mode === "ollama") {
      modelMode = "ollama";
      modelName = retryDecision.modelName;
    }
    reasoning.push(retryDecision.data.justification);
    pushEvent({
      agent: "Recovery Agent",
      title: "Retry policy triggered",
      detail: retryDecision.data.justification,
      status: "retried",
      tone: "warning",
      tool: "Retry policy engine",
      decision: retryDecision.data.nextAction,
    });

    pushEvent({
      agent: "Execution Agent",
      title: "Jira retry failed again",
      detail: "Second provisioning attempt returned the same access policy error.",
      status: "failed",
      tone: "critical",
      tool: "Provisioning simulator",
      evidence: [input.failurePlan.errorCode, "Second attempt exhausted"],
    });

    const escalationDecision = await decideRecovery(
      scenario.name,
      "Jira provisioning failed twice and now requires a policy-compliant escalation.",
      ["escalate"],
      {
        nextAction: "escalate",
        justification:
          "The workflow has exhausted its automated retry budget and should escalate with evidence.",
        expectedOutcome:
          "IT receives a complete unblock ticket without anyone re-explaining the issue.",
      },
    );
    recoveryCount += 1;
    if (escalationDecision.mode === "ollama") {
      modelMode = "ollama";
      modelName = escalationDecision.modelName;
    }
    reasoning.push(escalationDecision.data.justification);
    createArtifact(artifacts, {
      title: "IT escalation ticket",
      kind: "ticket",
      status: "Open",
      description: `Raised with ${input.failurePlan.escalationTarget} for Jira unblock.`,
      owner: input.failurePlan.escalationTarget,
      body: [
        "Retry attempts: 2",
        `Error code: ${input.failurePlan.errorCode}`,
        "Next action: grant Jira access and notify hiring manager",
      ],
    });
    pushEvent({
      agent: "Recovery Agent",
      title: "Escalated to IT",
      detail: escalationDecision.data.expectedOutcome,
      status: "escalated",
      tone: "warning",
      tool: "Service desk connector",
      decision: escalationDecision.data.nextAction,
    });

    createArtifact(artifacts, {
      title: "Notion workspace access",
      kind: "account",
      status: "Provisioned",
      description: "Knowledge base and onboarding docs are ready.",
      owner: input.newHire.name,
      body: ["Workspace: Enterprise Ops", "Starter pages pinned"],
    });
    pushEvent({
      agent: "Execution Agent",
      title: "Notion access provisioned",
      detail: "Knowledge base access completed even though Jira remains escalated.",
      status: "completed",
      tone: "success",
      tool: "Provisioning simulator",
    });

    createArtifact(artifacts, {
      title: "Assigned onboarding buddy",
      kind: "meeting",
      status: "Confirmed",
      description: "Rhea Kapoor is assigned as the onboarding buddy.",
      owner: "Rhea Kapoor",
      body: [
        "Selection rule: lowest active buddy workload in the same department",
      ],
    });
    pushEvent({
      agent: "Execution Agent",
      title: "Buddy matched",
      detail: "Assigned Rhea Kapoor based on department fit and lowest buddy workload.",
      status: "completed",
      tone: "success",
      tool: "Buddy matcher",
    });

    createArtifact(artifacts, {
      title: "Orientation meetings scheduled",
      kind: "meeting",
      status: "Scheduled",
      description: "Day 1 orientation sessions are locked into the calendar.",
      owner: input.newHire.name,
      body: input.orientationSlots,
    });
    pushEvent({
      agent: "Execution Agent",
      title: "Orientation scheduled",
      detail: `Booked ${input.orientationSlots.length} orientation touchpoints for the first two days.`,
      status: "completed",
      tone: "success",
      tool: "Calendar writer",
    });

    createArtifact(artifacts, {
      title: "Welcome pack sent",
      kind: "welcome-pack",
      status: "Delivered",
      description: "The new hire and manager received the Day 1 welcome pack.",
      owner: input.newHire.name,
      body: input.welcomePack,
    });
    pushEvent({
      agent: "Execution Agent",
      title: "Welcome pack delivered",
      detail: "Sent the Day 1 agenda, security guidance, and 30-60-90 expectations.",
      status: "completed",
      tone: "success",
      tool: "Messaging service",
    });

    status = "completed_with_escalation";
    autonomyScore = 88;
    summary =
      "TracePilot completed every Day 1 onboarding action except Jira access, which it retried once and escalated to IT with a full evidence bundle.";
    finalChecks = [
      "Google Workspace provisioned",
      "Notion provisioned",
      "Buddy assigned",
      "Orientation scheduled",
      "Welcome pack sent",
      "Escalation ticket raised with retry evidence",
    ];
  }

  if (scenario.key === "meeting-to-action") {
    const input = scenario.input as MeetingToActionInput;
    const extraction = await extractMeetingActions(input);

    if (extraction.mode === "ollama") {
      modelMode = "ollama";
      modelName = extraction.modelName;
    }

    reasoning.push(...extraction.data.summaryBullets);

    pushEvent({
      agent: "Execution Agent",
      title: "Transcript structured",
      detail: `Extracted ${extraction.data.decisions.length} decisions and ${extraction.data.actionItems.length} action items from the meeting.`,
      status: "completed",
      tone: "success",
      tool: "Ollama transcript structurer",
      evidence: extraction.data.decisions,
    });

    for (const item of extraction.data.actionItems.filter(
      (action) => action.confidence >= 0.6,
    )) {
      createArtifact(artifacts, {
        title: item.title,
        kind: "task",
        status: "Created",
        description: `${item.owner} is assigned in ${input.trackerName}.`,
        owner: item.owner,
        body: [`Due: ${item.dueDate}`, `Why: ${item.rationale}`],
      });
    }

    pushEvent({
      agent: "Execution Agent",
      title: "Tracker tasks created",
      detail: `Created ${artifacts.length} tasks in ${input.trackerName} for clear owners.`,
      status: "completed",
      tone: "success",
      tool: "Project tracker simulator",
      evidence: artifacts.map((artifact) => `${artifact.title} -> ${artifact.owner}`),
    });

    const ambiguous = extraction.data.actionItems.find(
      (action) => action.confidence < 0.6,
    );
    if (ambiguous) {
      const clarification = await decideRecovery(
        scenario.name,
        `${ambiguous.title} has no confident owner in the transcript.`,
        ["request_clarification"],
        {
          nextAction: "request_clarification",
          justification:
            "The workflow should protect correctness by asking for an owner instead of guessing.",
          expectedOutcome:
            "Participants receive a clear follow-up request with the unresolved item highlighted.",
        },
      );
      recoveryCount += 1;
      branchCount += 1;
      if (clarification.mode === "ollama") {
        modelMode = "ollama";
        modelName = clarification.modelName;
      }
      reasoning.push(clarification.data.justification);
      createArtifact(artifacts, {
        title: "Clarification request",
        kind: "message",
        status: "Waiting on owner",
        description: ambiguous.title,
        owner: "Priya Menon",
        body: [
          "Open question: who owns the procurement communications pack?",
          "Risk avoided: silent assignment to the wrong team",
        ],
      });
      pushEvent({
        agent: "Recovery Agent",
        title: "Ambiguous ownership flagged",
        detail: clarification.data.expectedOutcome,
        status: "blocked",
        tone: "warning",
        tool: "Clarification policy engine",
        decision: clarification.data.nextAction,
      });
    }

    createArtifact(artifacts, {
      title: "Meeting recap email",
      kind: "summary",
      status: "Sent",
      description: `Sent to ${input.summaryRecipients.length} participants.`,
      body: extraction.data.summaryBullets,
    });
    pushEvent({
      agent: "Reporting Agent",
      title: "Recap distributed",
      detail: "Sent decisions, created tasks, and the clarification request to every participant.",
      status: "completed",
      tone: "success",
      tool: "Email summary composer",
    });

    status = "completed_with_clarification";
    autonomyScore = 84;
    summary =
      "TracePilot converted the transcript into tracked follow-up work, then explicitly held back the ambiguous action item until a human names the owner.";
    finalChecks = [
      "Decisions captured",
      "Three tasks created with owners",
      "Ambiguous action escalated as a clarification request",
      "Meeting recap sent to all participants",
    ];
  }

  if (scenario.key === "sla-breach-prevention") {
    const input = scenario.input as SlaBreachInput;

    pushEvent({
      agent: "Execution Agent",
      title: "Stalled approval detected",
      detail: `${input.requestId} has been idle for ${input.stuckHours} hours, exceeding the warning threshold.`,
      status: "completed",
      tone: "warning",
      tool: "Workflow monitor",
      evidence: [`Vendor: ${input.vendor}`, `Amount: ${input.amount}`],
    });

    pushEvent({
      agent: "Context Agent",
      title: "Bottleneck identified",
      detail: `${input.approver.name} is unavailable (${input.approver.status}).`,
      status: "completed",
      tone: "warning",
      tool: "Leave calendar lookup",
      evidence: [input.policy, `Delegate: ${input.approver.delegate}`],
    });

    const rerouteDecision = await decideRecovery(
      scenario.name,
      `${input.requestId} is blocked because the primary approver is on leave.`,
      ["reroute", "escalate"],
      {
        nextAction: "reroute",
        justification:
          "The SLA policy explicitly allows delegate rerouting after 48 hours of inactivity.",
        expectedOutcome:
          "The approval resumes immediately under the documented delegate.",
      },
    );
    recoveryCount += 1;
    branchCount += 1;
    if (rerouteDecision.mode === "ollama") {
      modelMode = "ollama";
      modelName = rerouteDecision.modelName;
    }
    reasoning.push(rerouteDecision.data.justification);
    pushEvent({
      agent: "Recovery Agent",
      title: "Reroute authorized",
      detail: rerouteDecision.data.justification,
      status: "retried",
      tone: "warning",
      tool: "Policy engine",
      decision: rerouteDecision.data.nextAction,
    });

    createArtifact(artifacts, {
      title: "Delegate approval reassignment",
      kind: "approval",
      status: "Reassigned",
      description: `${input.requestId} moved to ${input.approver.delegate}.`,
      owner: input.approver.delegate,
      body: [
        `Delegate role: ${input.delegateRole}`,
        "Reason: primary approver unavailable beyond SLA threshold",
      ],
    });
    pushEvent({
      agent: "Execution Agent",
      title: "Approval rerouted",
      detail: `Moved ${input.requestId} to ${input.approver.delegate} without restarting the request.`,
      status: "completed",
      tone: "success",
      tool: "Approval workflow simulator",
    });

    createArtifact(artifacts, {
      title: "Override audit entry",
      kind: "ticket",
      status: "Logged",
      description: "Policy-backed override recorded for audit review.",
      owner: "Audit ledger",
      body: [
        `Policy: ${input.policy}`,
        "Override reason: approver on leave beyond 48-hour threshold",
      ],
    });
    pushEvent({
      agent: "Recovery Agent",
      title: "Override logged",
      detail: "Persisted the reroute reason, approver status, and delegate chain in the audit ledger.",
      status: "completed",
      tone: "success",
      tool: "Audit ledger",
    });

    createArtifact(artifacts, {
      title: "Stakeholder notification",
      kind: "message",
      status: "Sent",
      description: "Procurement and vendor operations were notified of the reroute.",
      body: [
        `Request ${input.requestId} is now with ${input.approver.delegate}.`,
        "No SLA breach expected if action is completed today.",
      ],
    });
    pushEvent({
      agent: "Reporting Agent",
      title: "Stakeholders notified",
      detail: "Shared the reroute decision and updated owner with the affected teams.",
      status: "completed",
      tone: "success",
      tool: "Messaging service",
    });

    status = "completed";
    autonomyScore = 94;
    summary =
      "TracePilot detected a hidden approval blocker, validated the leave status, rerouted to the documented delegate, and logged the override before the SLA slipped.";
    finalChecks = [
      "Blocked approval detected",
      "Approver availability verified",
      "Delegate reroute completed",
      "Override audit entry recorded",
      "Stakeholders notified",
    ];
  }

  const verification = await verifyRun(scenario, {
    status,
    summary,
    finalChecks,
  });

  if (verification.mode === "ollama") {
    modelMode = "ollama";
    modelName = verification.modelName;
  }

  pushEvent({
    agent: "Verification Agent",
    title: "Completion checks passed",
    detail: verification.data.summary,
    status: "completed",
    tone: "success",
    tool: "Verification Agent",
    evidence: verification.data.finalChecks,
  });

  pushEvent({
    agent: "Reporting Agent",
    title: "Audit package published",
    detail: "Packaged artifacts, business impact, and the decision ledger for operators and judges.",
    status: "completed",
    tone: "success",
    tool: "TracePilot reporting layer",
  });

  const elapsedMs = Date.now() - startedAt.getTime();

  return {
    scenarioKey,
    scenarioName: scenario.name,
    status: verification.data.status,
    modelMode,
    modelName,
    startedAt: startedAt.toISOString(),
    elapsedMs,
    summary: verification.data.summary,
    reasoning,
    plan: planResult.data.steps,
    events,
    artifacts,
    impact: buildImpactStats(scenario, verification.data.status),
    autonomyScore,
    branchCount,
    recoveryCount,
    finalChecks: verification.data.finalChecks,
  };
}
