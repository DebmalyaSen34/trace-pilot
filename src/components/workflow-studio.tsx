"use client";

import { useDeferredValue, useEffect, useState, useTransition } from "react";

import type {
  AgentProfile,
  ArchitectureLayer,
  OllamaHealth,
  ScenarioKey,
  ScenarioSummary,
  SubmissionAsset,
  WorkflowRun,
} from "@/lib/types";

function statusClasses(status: WorkflowRun["status"]) {
  if (status === "completed") {
    return "border-emerald-300/30 bg-emerald-300/10 text-emerald-100";
  }

  if (status === "completed_with_escalation") {
    return "border-amber-300/30 bg-amber-300/10 text-amber-100";
  }

  return "border-sky-300/30 bg-sky-300/10 text-sky-100";
}

function toneClasses(tone: string) {
  if (tone === "success") {
    return "border-emerald-300/25 bg-emerald-300/8 text-emerald-100";
  }

  if (tone === "warning") {
    return "border-amber-300/25 bg-amber-300/8 text-amber-100";
  }

  if (tone === "critical") {
    return "border-rose-300/25 bg-rose-300/8 text-rose-100";
  }

  return "border-white/10 bg-white/5 text-white";
}

function formatRuntime(elapsedMs: number) {
  return `${(elapsedMs / 1000).toFixed(1)}s`;
}

type WorkflowStudioProps = {
  productName: string;
  productTagline: string;
  scenarios: ScenarioSummary[];
  headlineImpact: Array<{
    label: string;
    value: string;
    note: string;
  }>;
  agentRoster: AgentProfile[];
  architectureLayers: ArchitectureLayer[];
  submissionAssets: SubmissionAsset[];
};

export function WorkflowStudio({
  productName,
  productTagline,
  scenarios,
  headlineImpact,
  agentRoster,
  architectureLayers,
  submissionAssets,
}: WorkflowStudioProps) {
  const [selectedScenario, setSelectedScenario] = useState<ScenarioKey>(
    scenarios[0]?.key ?? "employee-onboarding",
  );
  const deferredScenario = useDeferredValue(selectedScenario);
  const [run, setRun] = useState<WorkflowRun | null>(null);
  const [visibleEvents, setVisibleEvents] = useState(0);
  const [health, setHealth] = useState<OllamaHealth | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [, startTransition] = useTransition();

  const activeScenario =
    scenarios.find((scenario) => scenario.key === deferredScenario) ?? scenarios[0];

  useEffect(() => {
    let isCancelled = false;

    async function loadHealth() {
      try {
        const response = await fetch("/api/health", { cache: "no-store" });
        const payload = (await response.json()) as OllamaHealth;

        if (!isCancelled) {
          setHealth(payload);
        }
      } catch {
        if (!isCancelled) {
          setHealth({
            available: false,
            model: "llama3.1:latest",
            availableModels: [],
            baseUrl: "http://127.0.0.1:11434",
          });
        }
      }
    }

    void loadHealth();

    return () => {
      isCancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!run) {
      return;
    }

    setVisibleEvents(1);

    const interval = window.setInterval(() => {
      setVisibleEvents((current) => {
        if (current >= run.events.length) {
          window.clearInterval(interval);
          return current;
        }

        return current + 1;
      });
    }, 180);

    return () => {
      window.clearInterval(interval);
    };
  }, [run]);

  async function handleRun() {
    setError(null);
    setIsRunning(true);

    try {
      const response = await fetch("/api/run", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          scenarioKey: selectedScenario,
        }),
      });

      const payload = (await response.json()) as unknown;
      const errorMessage =
        typeof payload === "object" &&
        payload !== null &&
        "error" in payload &&
        typeof payload.error === "string"
          ? payload.error
          : null;

      if (!response.ok || errorMessage) {
        throw new Error(errorMessage ?? "Workflow execution failed.");
      }

      startTransition(() => {
        setRun(payload as WorkflowRun);
      });
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Workflow execution failed.",
      );
    } finally {
      setIsRunning(false);
    }
  }

  return (
    <main className="relative overflow-hidden">
      <div className="mx-auto flex min-h-screen w-full max-w-[1440px] flex-col gap-8 px-5 py-6 sm:px-8 lg:px-10 lg:py-8">
        <header className="surface-panel overflow-hidden rounded-[32px]">
          <div className="grid gap-8 px-6 py-8 md:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:px-10 lg:py-10">
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="eyebrow">ET AI Hackathon 2026 / Track 2</span>
                <span className="rounded-full border border-white/12 px-3 py-1 text-[11px] uppercase tracking-[0.24em] text-slate-300">
                  Shared scenario pack ready
                </span>
              </div>

              <div className="space-y-4">
                <p className="text-sm uppercase tracking-[0.32em] text-cyan-100/70">
                  {productName}
                </p>
                <h1 className="max-w-3xl text-4xl font-semibold tracking-[-0.04em] text-white sm:text-5xl lg:text-6xl">
                  Autonomous enterprise workflows, with evidence on every move.
                </h1>
                <p className="max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
                  {productTagline} This build covers every mandatory Track 2
                  scenario with visible planning, branching, retries, reroutes,
                  clarification handling, and a judge-ready audit ledger.
                </p>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                {headlineImpact.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-[22px] border border-white/10 bg-white/[0.03] px-4 py-4"
                  >
                    <p className="text-[11px] uppercase tracking-[0.22em] text-slate-400">
                      {item.label}
                    </p>
                    <p className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-white">
                      {item.value}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-400">
                      {item.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[28px] border border-white/10 bg-black/20 p-5 backdrop-blur">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <p className="eyebrow">Runtime posture</p>
                  <h2 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-white">
                    Local-first control plane
                  </h2>
                </div>
                <div className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs uppercase tracking-[0.2em] text-slate-300">
                  {health?.available ? "Ollama reachable" : "Model fallback armed"}
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-[20px] border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-slate-400">
                    Model
                  </p>
                  <p className="mt-3 text-lg font-semibold text-white">
                    {health?.model ?? "llama3.1:latest"}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    Primary reasoning stays inside Ollama. Template fallbacks keep
                    the demo usable if the local model is cold.
                  </p>
                </div>

                <div className="rounded-[20px] border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-slate-400">
                    Deployment posture
                  </p>
                  <p className="mt-3 text-lg font-semibold text-white">
                    Free stack only
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    Next.js, Tailwind, local data, and zero paid SaaS dependencies
                    keep this hackathon-safe and cost-efficient.
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-[20px] border border-white/10 bg-sky-300/[0.06] p-4 text-sm leading-7 text-slate-300">
                Judges can run the scenario pack from a single screen, watch the
                plan unfold, inspect every artifact, and verify exactly how the
                system recovers when things go wrong.
              </div>
            </div>
          </div>
        </header>

        <section className="grid gap-8 lg:grid-cols-[0.42fr_0.58fr]">
          <div className="surface-panel rounded-[30px] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <p className="eyebrow">Scenario launcher</p>
                <h2 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-white">
                  Shared Track 2 pack
                </h2>
              </div>
              <button
                type="button"
                onClick={handleRun}
                disabled={isRunning}
                className="rounded-full border border-cyan-200/20 bg-cyan-200/12 px-5 py-3 text-sm font-medium text-cyan-50 transition hover:bg-cyan-200/18 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isRunning ? "Running workflow..." : "Run full workflow"}
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {scenarios.map((scenario) => {
                const isActive = scenario.key === selectedScenario;

                return (
                  <button
                    key={scenario.key}
                    type="button"
                    onClick={() => {
                      startTransition(() => {
                        setSelectedScenario(scenario.key);
                      });
                    }}
                    className={`w-full rounded-[22px] border px-4 py-4 text-left transition ${
                      isActive
                        ? "border-cyan-200/30 bg-cyan-200/10"
                        : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-[0.22em] text-slate-400">
                          {scenario.category}
                        </p>
                        <h3 className="mt-2 text-xl font-semibold tracking-[-0.03em] text-white">
                          {scenario.name}
                        </h3>
                      </div>
                      <span className="rounded-full border border-white/10 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-slate-300">
                        {scenario.quickFacts[0]?.value}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-slate-300">
                      {scenario.tagline}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 rounded-[24px] border border-white/10 bg-black/20 p-5">
              <p className="eyebrow">Selected brief</p>
              <h3 className="mt-3 text-xl font-semibold tracking-[-0.03em] text-white">
                {activeScenario.name}
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                {activeScenario.summary}
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-[18px] border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-slate-400">
                    Pain point
                  </p>
                  <p className="mt-3 text-sm leading-6 text-slate-300">
                    {activeScenario.painPoint}
                  </p>
                </div>
                <div className="rounded-[18px] border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-slate-400">
                    Success signal
                  </p>
                  <p className="mt-3 text-sm leading-6 text-slate-300">
                    {activeScenario.successSignal}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-[18px] border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-slate-400">
                    Autonomy target
                  </p>
                  <p className="mt-3 text-sm leading-6 text-slate-300">
                    {activeScenario.autonomyTarget}
                  </p>
                </div>
                <div className="rounded-[18px] border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-slate-400">
                    Risk trigger
                  </p>
                  <p className="mt-3 text-sm leading-6 text-slate-300">
                    {activeScenario.riskTrigger}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="surface-panel rounded-[30px] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <p className="eyebrow">Execution feed</p>
                <h2 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-white">
                  Mission control
                </h2>
              </div>

              {run ? (
                <div
                  className={`rounded-full border px-4 py-2 text-xs uppercase tracking-[0.22em] ${statusClasses(
                    run.status,
                  )}`}
                >
                  {run.status.replaceAll("_", " ")}
                </div>
              ) : (
                <div className="rounded-full border border-white/10 px-4 py-2 text-xs uppercase tracking-[0.22em] text-slate-300">
                  Waiting to run
                </div>
              )}
            </div>

            {error ? (
              <div className="mt-5 rounded-[22px] border border-rose-300/20 bg-rose-300/10 p-4 text-sm leading-6 text-rose-100">
                {error}
              </div>
            ) : null}

            <div className="mt-5 grid gap-5 xl:grid-cols-[1.12fr_0.88fr]">
              <div className="space-y-5">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-[18px] border border-white/10 bg-white/[0.03] p-4">
                    <p className="text-[11px] uppercase tracking-[0.22em] text-slate-400">
                      Runtime
                    </p>
                    <p className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-white">
                      {run ? formatRuntime(run.elapsedMs) : "--"}
                    </p>
                    <p className="mt-2 text-sm text-slate-400">
                      End-to-end orchestration
                    </p>
                  </div>

                  <div className="rounded-[18px] border border-white/10 bg-white/[0.03] p-4">
                    <p className="text-[11px] uppercase tracking-[0.22em] text-slate-400">
                      Autonomy score
                    </p>
                    <p className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-white">
                      {run ? `${run.autonomyScore}%` : "--"}
                    </p>
                    <p className="mt-2 text-sm text-slate-400">
                      Multi-step completion depth
                    </p>
                  </div>

                  <div className="rounded-[18px] border border-white/10 bg-white/[0.03] p-4">
                    <p className="text-[11px] uppercase tracking-[0.22em] text-slate-400">
                      Branches handled
                    </p>
                    <p className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-white">
                      {run ? run.branchCount : "--"}
                    </p>
                    <p className="mt-2 text-sm text-slate-400">
                      Retry, reroute, or clarification
                    </p>
                  </div>
                </div>

                <div className="rounded-[24px] border border-white/10 bg-black/20 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="eyebrow">Audit timeline</p>
                      <h3 className="mt-3 text-xl font-semibold tracking-[-0.03em] text-white">
                        Agent handoffs and decisions
                      </h3>
                    </div>
                    <div className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-300">
                      {run?.modelMode === "ollama"
                        ? `Powered by ${run.modelName}`
                        : "Template resilience mode"}
                    </div>
                  </div>

                  <div className="mt-5 space-y-3">
                    {(run ? run.events.slice(0, visibleEvents) : []).map((event) => (
                      <div
                        key={event.id}
                        className={`rounded-[20px] border px-4 py-4 ${toneClasses(
                          event.tone,
                        )}`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-black/20 text-xs font-medium text-white">
                              {event.order}
                            </span>
                            <div>
                              <p className="text-[11px] uppercase tracking-[0.22em] text-slate-300/80">
                                {event.agent}
                              </p>
                              <h4 className="mt-1 text-base font-semibold text-white">
                                {event.title}
                              </h4>
                            </div>
                          </div>
                          <span className="rounded-full border border-white/10 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-slate-200">
                            {event.status}
                          </span>
                        </div>
                        <p className="mt-3 text-sm leading-6 text-slate-100/88">
                          {event.detail}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-300">
                          {event.tool ? (
                            <span className="rounded-full border border-white/10 px-3 py-1">
                              {event.tool}
                            </span>
                          ) : null}
                          {event.decision ? (
                            <span className="rounded-full border border-white/10 px-3 py-1">
                              decision: {event.decision}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    ))}

                    {!run ? (
                      <div className="rounded-[20px] border border-dashed border-white/12 bg-white/[0.03] px-4 py-6 text-sm leading-7 text-slate-400">
                        Run one of the shared scenarios to watch the agent plan,
                        act, branch, and verify outcomes in sequence.
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="space-y-5">
                <div className="rounded-[24px] border border-white/10 bg-black/20 p-5">
                  <p className="eyebrow">Plan</p>
                  <h3 className="mt-3 text-xl font-semibold tracking-[-0.03em] text-white">
                    Six-step orchestration
                  </h3>
                  <div className="mt-5 space-y-3">
                    {(run?.plan ?? []).map((step) => (
                      <div
                        key={step.id}
                        className="rounded-[18px] border border-white/10 bg-white/[0.03] px-4 py-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-semibold text-white">
                            {step.title}
                          </p>
                          <span className="rounded-full border border-white/10 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-slate-300">
                            {step.id}
                          </span>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-slate-300">
                          {step.objective}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-400">
                          <span className="rounded-full border border-white/10 px-3 py-1">
                            {step.owner}
                          </span>
                          <span className="rounded-full border border-white/10 px-3 py-1">
                            {step.tool}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-[24px] border border-white/10 bg-black/20 p-5">
                  <p className="eyebrow">Artifacts</p>
                  <h3 className="mt-3 text-xl font-semibold tracking-[-0.03em] text-white">
                    What the workflow produced
                  </h3>

                  <div className="mt-5 space-y-3">
                    {(run?.artifacts ?? []).map((artifact) => (
                      <div
                        key={artifact.id}
                        className="rounded-[18px] border border-white/10 bg-white/[0.03] px-4 py-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-white">
                              {artifact.title}
                            </p>
                            <p className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-400">
                              {artifact.kind}
                            </p>
                          </div>
                          <span className="rounded-full border border-white/10 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-slate-300">
                            {artifact.status}
                          </span>
                        </div>
                        <p className="mt-3 text-sm leading-6 text-slate-300">
                          {artifact.description}
                        </p>
                        <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-400">
                          {artifact.body.map((line) => (
                            <li key={line}>- {line}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {run ? (
              <div className="mt-5 rounded-[24px] border border-white/10 bg-cyan-200/[0.08] p-5">
                <p className="eyebrow">Run summary</p>
                <h3 className="mt-3 text-xl font-semibold tracking-[-0.03em] text-white">
                  {run.summary}
                </h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {run.impact.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-[18px] border border-white/10 bg-black/20 p-4"
                    >
                      <p className="text-[11px] uppercase tracking-[0.22em] text-slate-400">
                        {item.label}
                      </p>
                      <p className="mt-3 text-xl font-semibold tracking-[-0.03em] text-white">
                        {item.value}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-slate-400">
                        {item.note}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </section>

        <section className="grid gap-8 lg:grid-cols-[0.56fr_0.44fr]">
          <div className="surface-panel rounded-[30px] p-5 sm:p-6">
            <p className="eyebrow">Agent mesh</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-white">
              Seven roles, explicit handoffs
            </h2>
            <div className="mt-5 grid gap-3">
              {agentRoster.map((agent) => (
                <div
                  key={agent.name}
                  className="rounded-[22px] border border-white/10 bg-white/[0.03] px-4 py-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-lg font-semibold tracking-[-0.02em] text-white">
                      {agent.name}
                    </h3>
                    <span className="rounded-full border border-white/10 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-slate-300">
                      Role
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-300">
                    {agent.responsibility}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    {agent.whyItMatters}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-8">
            <div className="surface-panel rounded-[30px] p-5 sm:p-6">
              <p className="eyebrow">Architecture</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-white">
                What sits behind the UI
              </h2>
              <div className="mt-5 space-y-3">
                {architectureLayers.map((layer) => (
                  <div
                    key={layer.title}
                    className="rounded-[22px] border border-white/10 bg-white/[0.03] px-4 py-4"
                  >
                    <h3 className="text-lg font-semibold tracking-[-0.02em] text-white">
                      {layer.title}
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-slate-300">
                      {layer.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="surface-panel rounded-[30px] p-5 sm:p-6">
              <p className="eyebrow">Submission kit</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-white">
                Repo assets judges will care about
              </h2>
              <div className="mt-5 space-y-3">
                {submissionAssets.map((asset) => (
                  <div
                    key={asset.title}
                    className="rounded-[22px] border border-white/10 bg-white/[0.03] px-4 py-4"
                  >
                    <h3 className="text-lg font-semibold tracking-[-0.02em] text-white">
                      {asset.title}
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-slate-300">
                      {asset.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
