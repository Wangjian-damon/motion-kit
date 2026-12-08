# MotionKit Benchmark Suite (`evals/`)

Zero-dependency reproducible benchmarks that verify MotionKit's engineering quality on every commit and CI run:

1. **Composer Routing & Boundary Traps**: 12 EN/ZH prompts across all 6 archetypes & target stacks, including substring traps (`"Email detail container"`, `"Explain pricing plan"`, `"Transform form performance"`).
2. **MCP Search Precision@5**: Multi-token and synonym queries across all 73 specs (`"modal scale"`, `"button loading"`, `"drawer drag"`, `"spinner"`, `"snackbar"`, `"折叠面板"`, `"cmd+k"`, `"drag reorder"`, `"skeleton loading"`, `"tabs direction"`).
3. **Before vs After Craft Score Delta**: Paired raw-AI vs MotionKit-compliant fixtures across React/Tailwind (`cn`/`clsx`, Motion, a11y), Vue SFC, and Taro/MiniProgram (`.wxss` + `.tsx`), asserting 100% elimination of P0/P1 issues and full coverage of all 18 lint rules.
4. **Context Token Budget**: Verifies that `motion-kit-apply`, `motion-kit-review`, consumer effect cards, and compact blueprints stay lean for coding agents.
5. **Shadcn Registry Self-Audit**: Verifies all 14 zero-dependency React + Tailwind + TS primitives emit 0 leaks and score `100/100 (A+)`.
6. **Live-LLM BYOK Comparison (`live-eval.mjs`)**: Compares Baseline vs MotionKit-Guided generations from live OpenAI, Anthropic, or Gemini models using native `fetch` + `lintSource`.

## Run Locally

```bash
# Deterministic 6-gate suite (runs in CI)
npm run eval
node evals/run.mjs --json

# Live-LLM benchmark dry-run (zero API calls)
node evals/live-eval.mjs --dry-run

# Live-LLM BYOK comparison
OPENAI_API_KEY=... npm run eval:live -- --provider openai --model gpt-4o-mini --limit 4
```
