# TracePilot Architecture

TracePilot is a Track 2 prototype for autonomous enterprise workflows. It is designed to satisfy the hackathon requirement of a multi-agent system that can complete at least five sequential steps, recover from failures, and maintain an auditable trail of decisions.

## Product goal

Build one product surface that can run the three shared Track 2 scenario-pack workflows:

- Employee onboarding
- Meeting to action
- SLA breach prevention

## Free-stack choices

- Frontend and API: Next.js App Router
- UI system: Tailwind CSS v4
- Reasoning model: Ollama with `llama3.1:latest`
- Data store: local TypeScript scenario fixtures
- Tooling layer: deterministic simulators for enterprise systems

This keeps the prototype fully free to build and run. There are no paid APIs, hosted databases, or vendor dependencies.

## Agent roles

1. Intake Agent
   Normalizes the workflow brief and locks the success criteria for the run.
2. Context Agent
   Pulls org facts, policies, leave state, calendars, and participants needed for execution.
3. Planner Agent
   Creates a six-step plan with checkpoints and visible ownership.
4. Execution Agent
   Calls simulated enterprise tools to provision, assign, reroute, notify, and create tasks.
5. Recovery Agent
   Handles retries, escalations, reroutes, or clarification requests when the workflow branches.
6. Verification Agent
   Confirms that the expected outcome was achieved and that the audit trail is complete.
7. Reporting Agent
   Packages the run summary, artifacts, and business impact for operators and judges.

## System flow

```mermaid
flowchart LR
  A["Scenario Pack"] --> B["Intake Agent"]
  B --> C["Context Agent"]
  C --> D["Planner Agent"]
  D --> E["Execution Agent"]
  E --> F{"Issue or ambiguity?"}
  F -- "No" --> G["Verification Agent"]
  F -- "Yes" --> H["Recovery Agent"]
  H --> E
  H --> G
  G --> I["Reporting Agent"]
  I --> J["UI Audit Ledger + Artifacts"]
```

## Tool layer

The tool layer is intentionally deterministic. The goal is to make workflow behaviour reliable for demos while still showing clear agentic reasoning and branching.

- Provisioning simulator
  Creates or fails account requests for systems like Google Workspace, Jira, and Notion.
- Buddy matcher
  Selects the best onboarding buddy from local directory context.
- Calendar writer
  Books orientation sessions from available slots.
- Project tracker simulator
  Creates post-meeting tasks for action items with clear ownership.
- Approval workflow simulator
  Reroutes blocked approvals to delegates based on policy.
- Messaging service
  Sends welcome packs, summaries, and stakeholder notifications.
- Audit ledger
  Records escalations, override reasons, and final evidence.

## Where Ollama is used

Ollama is the only model layer in the system.

- Planner Agent uses Ollama to generate the six-step run plan.
- Recovery Agent uses Ollama to decide the safest next action when a branch occurs.
- Meeting-to-action uses Ollama to structure transcript decisions and action items.
- Verification Agent uses Ollama to summarize completion checks.

To keep the demo resilient, the app falls back to local templates if Ollama is unavailable. No alternate cloud model is used.

## Scenario implementations

### 1. Employee onboarding

Flow:

1. Read the Day 1 brief and expected systems
2. Load buddy candidates and orientation slots
3. Provision Google Workspace
4. Attempt Jira provisioning
5. Retry Jira once after failure
6. Escalate to IT after second failure
7. Provision Notion
8. Assign buddy
9. Schedule orientation
10. Send welcome pack
11. Verify completion

Branching:

- Jira fails with `ACCESS_POLICY_403`
- Recovery Agent retries once
- If it fails again, Recovery Agent escalates to IT with a complete evidence bundle

### 2. Meeting to action

Flow:

1. Read the meeting brief
2. Load participant roles
3. Structure transcript into decisions and actions
4. Create tasks for high-confidence owners
5. Detect ambiguous ownership
6. Request clarification instead of guessing
7. Send the summary to all participants
8. Verify completion

Branching:

- One task has no safe owner
- Recovery Agent blocks assignment and generates a clarification request

### 3. SLA breach prevention

Flow:

1. Detect a stalled procurement request
2. Read SLA and approval policy
3. Check approver availability
4. Confirm the approver is on leave
5. Choose reroute as the policy-compliant intervention
6. Reassign to the delegate
7. Log the override
8. Notify stakeholders
9. Verify recovery

Branching:

- The system reroutes the workflow instead of escalating blindly because the policy explicitly allows delegate handoff after 48 hours

## Audit model

Every workflow run returns:

- Ordered timeline events
- Named agent for each event
- Tool or policy used
- Decision taken during a branch
- Evidence lines
- Final completion checks
- Produced artifacts
- Business impact metrics

This is the core enterprise-readiness story: the system is inspectable after the fact.

## Demo posture

The UI is a mission-control workspace rather than a chatbot. That choice is intentional because judges need to understand:

- what scenario was run
- what the agents planned
- what happened at each step
- what branched
- what artifacts were created
- what business impact was achieved
