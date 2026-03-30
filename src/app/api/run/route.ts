import { runWorkflowScenario } from "@/lib/engine";
import { isScenarioKey } from "@/lib/scenarios";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as { scenarioKey?: string };

    if (!payload.scenarioKey || !isScenarioKey(payload.scenarioKey)) {
      return NextResponse.json(
        { error: "A valid scenarioKey is required." },
        { status: 400 },
      );
    }

    const run = await runWorkflowScenario(payload.scenarioKey);

    return NextResponse.json(run, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected workflow error.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
