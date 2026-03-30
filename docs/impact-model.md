# TracePilot Impact Model

This document gives back-of-envelope business impact math for the three mandatory Track 2 scenario-pack flows. The goal is to show measurable value, not vanity metrics.

## Assumptions

- Manual enterprise workflows are fragmented across email, project trackers, calendars, and approval systems.
- Human follow-up time includes waiting, reminding, checking policy, and documenting actions after the fact.
- Agent runtime is measured as the active orchestration window in the prototype, not total wall-clock time for third-party approvals.
- Savings are directional but rooted in realistic operator behaviour.

## Scenario 1: Employee onboarding

### Manual baseline

- Provision three systems: 60 min
- Find a buddy and confirm availability: 20 min
- Schedule orientation meetings: 35 min
- Send welcome pack: 15 min
- Chase Jira failure across hiring manager and IT: 50 min

Total baseline: 180 min

### TracePilot flow

- Automated provisioning and retry logic: 8 min
- Automated escalation ticket with evidence: 5 min
- Buddy assignment: 3 min
- Meeting scheduling: 7 min
- Welcome pack: 5 min

Total agent-led time: 28 min

### Impact

- Cycle time saved: 152 min
- Human follow-up threads avoided: 5
- Day 1 readiness achieved automatically: 5 of 6 outcomes
- Remaining human dependency: Jira admin unblock only

## Scenario 2: Meeting to action

### Manual baseline

- Rewatch or reread transcript: 30 min
- Identify decisions and action items: 25 min
- Create tasks in tracker: 20 min
- Send summary email: 10 min
- Correct task ownership mistakes later: 10 min

Total baseline: 95 min

### TracePilot flow

- Transcript structuring: 6 min
- Task creation for high-confidence items: 4 min
- Clarification request for ambiguous item: 2 min
- Summary email: 4 min

Total agent-led time: 16 min

### Impact

- Cycle time saved: 79 min
- Tasks launched automatically: 3
- Silent ownership drops prevented: 1
- Quality gain: ambiguous ownership is surfaced immediately instead of becoming a missed commitment

## Scenario 3: SLA breach prevention

### Manual baseline

- Notice the stalled approval manually: 25 min
- Check approver status: 20 min
- Read delegate policy: 15 min
- Reroute request manually: 30 min
- Document override and notify stakeholders: 50 min

Total baseline: 140 min

### TracePilot flow

- Detect stalled approval: 2 min
- Check leave status and policy: 2 min
- Choose reroute path: 2 min
- Execute delegate reassignment: 2 min
- Log override and notify stakeholders: 3 min

Total agent-led time: 11 min

### Impact

- Cycle time saved: 129 min
- SLA breaches prevented: 1
- Value at risk protected: INR 38.4L procurement request kept moving
- Audit completeness: 100% of override evidence captured in the same run

## Cross-scenario summary

| Metric | Employee onboarding | Meeting to action | SLA rescue |
| --- | --- | --- | --- |
| Manual baseline | 180 min | 95 min | 140 min |
| Agent-led time | 28 min | 16 min | 11 min |
| Time saved | 152 min | 79 min | 129 min |
| Branch handled | Retry + escalation | Clarification request | Delegate reroute |
| Enterprise outcome | Day 1 readiness | Ownership integrity | SLA protection |

## Why judges should care

- The system does not stop at generation. It executes actions through tools.
- Failure handling is part of the workflow, not an afterthought.
- Auditability is visible in the UI and backed by structured artifacts.
- The stack is cost-efficient by design because all model work stays local through Ollama.
