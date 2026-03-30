import type {
  AgentProfile,
  ArchitectureLayer,
  ImpactStat,
  SubmissionAsset,
} from "@/lib/types";

export const productName = "TracePilot";
export const productTagline =
  "Autonomous workflow control room for auditable enterprise execution.";

export const headlineImpact: ImpactStat[] = [
  {
    label: "Mandatory Track 2 scenarios",
    value: "3/3 covered",
    note: "Onboarding, meeting-to-action, and SLA rescue are all runnable from the same surface.",
  },
  {
    label: "Autonomy depth",
    value: "5-7 steps",
    note: "Every workflow completes at least five sequential actions without human babysitting.",
  },
  {
    label: "Free stack",
    value: "100%",
    note: "Next.js, Tailwind, local JSON data, and Ollama keep the whole build free to run.",
  },
];

export const agentRoster: AgentProfile[] = [
  {
    name: "Intake Agent",
    responsibility: "Normalizes the workflow brief and locks success criteria before execution starts.",
    whyItMatters: "Keeps every run aligned to the enterprise outcome instead of drifting into generic chat behavior.",
  },
  {
    name: "Context Agent",
    responsibility: "Loads org directory, policies, leave status, schedules, and workflow-specific records.",
    whyItMatters: "Makes the agent operate on enterprise facts, not guesses.",
  },
  {
    name: "Planner Agent",
    responsibility: "Creates the minimum five-step execution plan and identifies risk checkpoints.",
    whyItMatters: "Shows deliberate orchestration and visible agent handoffs for judging.",
  },
  {
    name: "Execution Agent",
    responsibility: "Calls tools across simulated systems like account provisioning, task creation, email, and approvals.",
    whyItMatters: "Turns reasoning into actions instead of summaries.",
  },
  {
    name: "Recovery Agent",
    responsibility: "Chooses between retry, reroute, escalation, or clarification when a branch is triggered.",
    whyItMatters: "This is the autonomy proof: the system self-corrects instead of stopping cold.",
  },
  {
    name: "Verification Agent",
    responsibility: "Checks outcomes against the original brief and confirms audit completeness.",
    whyItMatters: "Enterprise teams need evidence that the workflow actually finished safely.",
  },
  {
    name: "Reporting Agent",
    responsibility: "Packages artifacts, impact metrics, and the final summary for stakeholders.",
    whyItMatters: "Converts execution into something a judge or operator can verify in seconds.",
  },
];

export const architectureLayers: ArchitectureLayer[] = [
  {
    title: "1. Scenario Pack Layer",
    detail:
      "Three built-in Track 2 scenarios seed the demo with realistic context, policies, transcripts, and failure conditions so judges can run the exact shared pack.",
  },
  {
    title: "2. Agent Orchestration Layer",
    detail:
      "A lightweight TypeScript orchestrator routes work across seven named agents, preserving explicit steps, branches, and ownership in every run.",
  },
  {
    title: "3. Tooling Layer",
    detail:
      "Simulated enterprise tools model account creation, calendars, project tracking, approvals, ticketing, and stakeholder notifications with deterministic responses.",
  },
  {
    title: "4. Audit and Impact Layer",
    detail:
      "Every run emits a decision ledger, artifacts, verification checks, and business impact math so the system is debuggable and presentation-ready.",
  },
];

export const submissionAssets: SubmissionAsset[] = [
  {
    title: "Working prototype",
    detail:
      "A single command-center app runs the shared scenario pack with visible branching, retries, reroutes, and audit artifacts.",
  },
  {
    title: "Architecture document",
    detail:
      "The repo includes a submission-ready architecture note in docs/architecture.md mapping roles, tools, branches, and evidence flow.",
  },
  {
    title: "Impact model",
    detail:
      "The repo includes quantified before/after business impact assumptions in docs/impact-model.md for the pitch deck and Q&A.",
  },
];
