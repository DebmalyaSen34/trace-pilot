import type { ModelResult, OllamaHealth } from "@/lib/types";

const DEFAULT_MODEL = process.env.OLLAMA_MODEL ?? "qwen3-coder:480b-cloud";
const DEFAULT_BASE_URL = process.env.OLLAMA_BASE_URL ?? "http://127.0.0.1:11434";

function extractJsonEnvelope(raw: string): string {
  const trimmed = raw.trim();

  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    return trimmed;
  }

  const objectStart = trimmed.indexOf("{");
  const objectEnd = trimmed.lastIndexOf("}");

  if (objectStart >= 0 && objectEnd > objectStart) {
    return trimmed.slice(objectStart, objectEnd + 1);
  }

  throw new Error("Model response did not contain a JSON object.");
}

export async function getOllamaHealth(): Promise<OllamaHealth> {
  try {
    const response = await fetch(`${DEFAULT_BASE_URL}/api/tags`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });

    if (!response.ok) {
      throw new Error(`Unexpected status ${response.status}`);
    }

    const payload = (await response.json()) as {
      models?: Array<{ name?: string }>;
    };

    const availableModels =
      payload.models?.flatMap((model) => (model.name ? [model.name] : [])) ?? [];

    return {
      available: availableModels.includes(DEFAULT_MODEL),
      model: DEFAULT_MODEL,
      availableModels,
      baseUrl: DEFAULT_BASE_URL,
    };
  } catch {
    return {
      available: false,
      model: DEFAULT_MODEL,
      availableModels: [],
      baseUrl: DEFAULT_BASE_URL,
    };
  }
}

export async function generateJson<T>({
  purpose,
  prompt,
  fallback,
  timeoutMs = 35000,
}: {
  purpose: string;
  prompt: string;
  fallback: T;
  timeoutMs?: number;
}): Promise<ModelResult<T>> {
  try {
    const response = await fetch(`${DEFAULT_BASE_URL}/api/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        stream: false,
        format: "json",
        options: {
          temperature: 0.2,
        },
        prompt: `${purpose}\n\n${prompt}`,
      }),
    });

    if (!response.ok) {
      throw new Error(`Unexpected status ${response.status}`);
    }

    const payload = (await response.json()) as { response?: string };
    const json = JSON.parse(extractJsonEnvelope(payload.response ?? "")) as T;

    return {
      data: json,
      mode: "ollama",
      modelName: DEFAULT_MODEL,
    };
  } catch {
    return {
      data: fallback,
      mode: "template",
      modelName: DEFAULT_MODEL,
    };
  }
}
