import { getOllamaHealth } from "@/lib/ollama";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const health = await getOllamaHealth();

  return NextResponse.json(health, { status: 200 });
}
