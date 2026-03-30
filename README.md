# TracePilot

TracePilot is a Track 2 hackathon prototype for autonomous enterprise workflows. It covers the full shared scenario pack from the ET AI Hackathon 2026 brief:

- Employee onboarding
- Meeting to action
- SLA breach prevention

The product is built to show:

- 5+ autonomous steps per workflow
- clear multi-agent handoffs
- retry, escalation, reroute, and clarification branches
- an auditable event trail and concrete artifacts
- a completely free stack with Ollama as the only model layer

## Stack

- Next.js App Router
- Tailwind CSS v4
- Local scenario fixtures
- Ollama with `llama3.1:latest`

## Run locally

1. Make sure Ollama is running on `http://127.0.0.1:11434`
2. Make sure the model exists locally:

```bash
ollama list
```

3. Install and start:

```bash
npm install
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## Environment variables

Optional:

```bash
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=llama3.1:latest
```

If Ollama is unreachable, the app falls back to local templates so the demo still runs. No cloud LLM is used.

## Submission assets

- Architecture document: [`docs/architecture.md`](./docs/architecture.md)
- Impact model: [`docs/impact-model.md`](./docs/impact-model.md)

## Validation

```bash
npm run lint
npm run build
```
