<div align="center">

<img src="docs/assets/banner.svg" alt="flexrouter — stack every provider's free tier behind one address" width="100%">

<br />

[![Tests](https://github.com/notnotnotnoone/flexrouter/actions/workflows/test.yml/badge.svg)](https://github.com/notnotnotnoone/flexrouter/actions/workflows/test.yml)
[![Python 3.11+](https://img.shields.io/badge/python-3.11%2B-3776AB?logo=python&logoColor=white)](pyproject.toml)
[![License: MIT](https://img.shields.io/badge/license-MIT-yellow.svg)](LICENSE)
[![Live Tour](https://img.shields.io/badge/live_tour-notnotnotnoone.github.io%2Fflexrouter-0f172a?logo=githubpages&logoColor=white)](https://notnotnotnoone.github.io/flexrouter/)

**Stack free-tier LLM APIs behind one OpenAI-compatible local endpoint.**<br />
Automatic failover, multi-key rotation, daily spend caps, and a live dashboard — so your apps keep answering and your bill stays `$0`.

[Quickstart](#quickstart) · [Interactive Tour](https://notnotnotnoone.github.io/flexrouter/) · [Dashboard](#dashboard) · [Free-Tier Stacking](#free-tier-stacking) · [How Routing Works](#how-routing-works) · [Reference](#reference)

▶ **[Watch the 14-second failover demo](docs/assets/flexrouter-demo-readme.mp4)**

</div>

> [!NOTE]
> **Maintenance status:** flexrouter is feature-complete and lightly maintained. Bug reports are still welcome. If you need broader provider coverage or active feature development, take a look at [OmniRoute](https://github.com/diegosouzapw/OmniRoute).

---

## Why flexrouter?

Individual free tiers (Groq, Cerebras, Google AI Studio, OpenRouter free models, etc.) are useful on their own, but narrow — a few dozen requests a minute before you hit a `429`. **flexrouter** runs locally as a single shared router for every script and app on your machine:

| Capability | What it does |
|---|---|
| **Free-tier stacking** | Pool multiple free-tier providers into one named bucket instead of hand-rolling fallback chains in every project. |
| **Mid-outage failover** | Rate-limited, slow, or downed models are skipped and retried on the next best model immediately — before your app ever sees an error. |
| **Multi-key rotation** | Register multiple keys per provider; a rate-limited or rejected key is rotated out automatically. |
| **OpenAI drop-in** | Speaks `/v1/chat/completions`. Point any existing tool or SDK at `http://localhost:4891/v1` with zero code changes. |
| **Named buckets** | Your app asks for `fast`, `smart`, or `free` — never hardcoded model IDs. |
| **Hard spend caps** | Per-provider daily USD limits enforced *before* a request leaves your machine. Cap a paid fallback at `$0` and it will never be billed. |
| **Live dashboard & TUI** | Real-time status, free-tier headroom, playground chat, request journeys, and settings in one browser tab or terminal. |

---

## Quickstart

Requires **Python 3.11+**.

### 1. Install

```bash
pip install flexrouter
```

<details>
<summary>Alternative install methods (pipx, uvx, GitHub main)</summary>

```bash
pipx install flexrouter                                       # isolated CLI install
uvx flexrouter doctor                                         # run without installing
pip install git+https://github.com/notnotnotnoone/flexrouter  # latest from GitHub
```

</details>

### 2. Launch the dashboard & add providers

```bash
flexrouter dashboard
```

This starts the local router and opens `http://localhost:4891`. Follow the **Get started** checklist on the Overview page:

1. **Add a provider** — every preset is labeled Free or Paid, with a direct **Get a key** link.
2. **Paste & test your key** — saved securely to your user account, never written into `config.yaml` (`flexrouter keys add groq` works from the CLI too).
3. **Add models** — validated directly against each provider's live model list.
4. **Test all** — pings every configured model once so you know what works immediately.
5. **Copy a snippet** — grab the ready-to-paste Python or `curl` snippet.

### 3. Point any OpenAI-compatible app at it

Use `http://localhost:4891/v1` as your base URL and pass a **bucket name** (e.g. `low`, `high`, `free`) as the `model`:

```bash
curl http://localhost:4891/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{"model": "low", "messages": [{"role": "user", "content": "Classify this text..."}]}'
```

```python
from openai import OpenAI

client = OpenAI(base_url="http://localhost:4891/v1", api_key="not-needed")
res = client.chat.completions.create(
    model="low",
    messages=[{"role": "user", "content": "Classify this text..."}],
)
```

> [!TIP]
> **Want an offline safety net?** Install [Ollama](https://ollama.com), run `ollama pull llama3.2:3b`, and uncomment the Ollama fallback in your starter `config.yaml` (run `flexrouter doctor` to see its path). Local models never rate-limit, so they catch overflow whenever every cloud free tier is exhausted.

---

## Free-Tier Stacking

Put several free-tier models from different providers into one bucket. When one hits its per-minute quota, flexrouter routes the next request straight to the next available model:

```yaml
providers:
  groq:
    base_url: https://api.groq.com/openai/v1
  cerebras:
    base_url: https://api.cerebras.ai/v1
  googleai:
    base_url: https://generativelanguage.googleapis.com/v1beta/openai/

buckets:
  free:
    - provider: groq
      model: llama-3.1-8b-instant
      score: 90
      rpm: 30
      tpm: 6000
      context_window: 131072
    - provider: cerebras
      model: gpt-oss-120b
      score: 85
      rpm: 30
      tpm: 60000
      context_window: 131072
    - provider: googleai
      model: models/gemini-2.0-flash-lite-001
      score: 80
      rpm: 15
      tpm: 1000000
      context_window: 1048576
```

Two ways to stretch free tiers even further:
- **Multi-key rotation:** run `flexrouter keys add groq --label "key 2"` to add another key for the same provider — flexrouter rotates automatically when the first hits a rate limit.
- **Zero-spend guardrails:** set `provider_budget: { openai: 0 }` so a paid provider can sit in your config without ever spending a cent.

---

## Dashboard

The API and web dashboard both run on port `4891` (interactive tour at [notnotnotnoone.github.io/flexrouter](https://notnotnotnoone.github.io/flexrouter/), source in [`site/`](site/)).

<table>
  <tr>
    <td width="50%">
      <strong>Overview</strong> — 5-step onboarding checklist, live health, and hourly traffic.<br /><br />
      <img src="docs/assets/tour/overview.png" alt="flexrouter dashboard Overview page" width="100%" />
    </td>
    <td width="50%">
      <strong>Buckets</strong> — rank models by score and route by bucket name, never raw model IDs.<br /><br />
      <img src="docs/assets/tour/buckets.png" alt="flexrouter dashboard Buckets page" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%">
      <strong>Status</strong> — live per-model and per-key state (<code>Ready</code>, <code>Busy</code>, <code>Struggling</code>, <code>Needs you</code>).<br /><br />
      <img src="docs/assets/tour/status.png" alt="flexrouter dashboard Status page" width="100%" />
    </td>
    <td width="50%">
      <strong>Allowance</strong> — remaining free-tier headroom per provider with reset timers.<br /><br />
      <img src="docs/assets/tour/allowance.png" alt="flexrouter dashboard Allowance page" width="100%" />
    </td>
  </tr>
</table>

<details>
<summary><strong>Playground screenshot</strong> — test prompts against any bucket without wiring an app</summary>
<br />
<img src="docs/assets/tour/playground.png" alt="flexrouter dashboard Playground page" width="100%" />
</details>

---

## How Routing Works

Each bucket holds models scored `1–100` (higher = preferred). On every request, flexrouter filters and picks in five steps:

1. **Health check** — skips `Busy` models (until cooldown expires) and `Needs you` models.
2. **Budget check** — skips any provider that has reached its daily USD cap.
3. **Rate-limit check** — skips models at their sliding-window RPM or TPM limit.
4. **Context fit** — skips models too small for the prompt (emitting a `ContextWindowWarning`).
5. **Weighted pick** — selects randomly among models scoring within **20%** of the highest remaining score so traffic spreads cleanly instead of hammering one model.

**Failover & guarantees:**
- **Immediate retry:** if a model fails mid-request, flexrouter moves straight to the next candidate in the bucket with no sleep, up to `failover_budget_seconds` (default `30s`).
- **Strict bucket isolation:** `low` never silently spills into `high`. To span every configured model, use the built-in **`all`** bucket (which apps like [Agora](https://github.com/notnotnotnoone/agora) use to poll every model once).
- **Explicit pinning:** pass `provider/model` (e.g. `groq/llama-3.1-8b-instant`) to pin a request with no fallback.
- **Honest errors:** failed responses return the provider's exact error alongside `error.flexrouter.request_id` and `error.flexrouter.attempts[]` detailing every model tried, its status, message, and latency. See the [API Reference](docs/5-API-Reference.md).

---

## Reference

<details>
<summary><strong>Python SDK</strong> — call flexrouter in-process without HTTP</summary>

```python
from flexrouter import FlexRouter, RouterBusy, RouterError, ContextWindowWarning

with FlexRouter() as router:
    response = router.generate(
        messages=[{"role": "user", "content": "Hello!"}],
        tier="low",           # bucket name
        wait=True,            # wait for a slot, or False to raise RouterBusy
        vision=False,         # restrict to vision-capable models
        session_id="conv-1",  # sticky routing for multi-turn consistency
        max_tokens=512,
        temperature=0.2,
    )
    print(response["choices"][0]["message"]["content"])
```

- **Async:** `await router.agenerate(messages=[...], tier="medium")` (same arguments).
- **Custom config path:** `FlexRouter("path/to/config.yaml")` (defaults to your shared flexrouter home).
- **Session stickiness:** `session_id` pins a conversation to one model for `session_ttl_minutes` (default `30`). If that model goes down mid-conversation, that single turn fails over without dropping the pin.
- **Hot reload:** `config.yaml`, dashboard overrides, and keys are watched automatically — no restarts required. Call `router.reload()` to force an immediate reload.

</details>

<details>
<summary><strong>Config Reference & Shared Home</strong> — <code>config.yaml</code>, hot reload, and migration</summary>

flexrouter stores one shared configuration per machine so every local project shares your keys and model roster:

- **Windows:** `%LOCALAPPDATA%\flexrouter`
- **macOS / Linux:** `~/.config/flexrouter`
- **Override:** set `FLEXROUTER_HOME`

Your `config.yaml` is never overwritten by the UI — dashboard edits live in a separate overlay file (`flexrouter config reset` clears only the UI overlay). Run `flexrouter doctor` to inspect active paths and key resolution.

```yaml
providers:
  <name>:
    base_url: https://api.example.com/v1

buckets:
  <name>:
    - provider: <provider-name>
      model: <model-id>
      score: 85               # 1–100, higher = preferred
      rpm: 60                 # requests/min (or null to learn from headers/429s)
      tpm: 60000              # tokens/min (or null)
      context_window: 131072
      vision: false

settings:
  port: 4891
  window_seconds: 60
  session_ttl_minutes: 30
  failover_budget_seconds: 30
  provider_budget:
    openai: 0.00
    groq: 2.00
  hooks:
    - detect_vision           # auto-enables vision=True when images are present
    - estimate_tokens         # pre-checks context window fit
```

**Migrating from an older per-project config:** import saved keys into the shared key store with:

```bash
flexrouter keys import path/to/old-flexrouter.yaml
```

See the full [Configuration Guide](docs/2-Configuration-Guide.md) for more examples.

</details>

<details>
<summary><strong>CLI Commands & Terminal UI</strong> — full command table</summary>

| Command | Description |
|---|---|
| `flexrouter dashboard [--log]` | Start the server and open the web dashboard in your browser |
| `flexrouter serve [--log]` | Start the API + dashboard server without opening a browser |
| `flexrouter tui` | Open the live Terminal UI (reads your flexrouter home directly, works offline) |
| `flexrouter status` | Print current health and spending to the terminal |
| `flexrouter doctor` | Show config, key store, and data folder paths |
| `flexrouter keys add <name> [--label ...]` | Save an API key for a provider (supports multiple keys per provider) |
| `flexrouter keys add --list` | List all providers and whether they have keys saved |
| `flexrouter keys list` | Show saved keys (masked) |
| `flexrouter keys rm <name> <id>` | Remove a saved key |
| `flexrouter refresh` | Probe providers for live models and rate limits (read-only) |
| `flexrouter config reset` | Reset dashboard UI overrides while keeping your `config.yaml` intact |
| `flexrouter config export` | Print a shareable config token (keys stripped) |
| `flexrouter config import <token>` | Import a shared config token |

</details>

<details>
<summary><strong>Audit Log & Telemetry</strong> — <code>audit.csv</code> and <code>health.json</code></summary>

Every request is appended to `audit.csv` in your flexrouter data folder (alongside running totals in `health.json`):

```csv
timestamp,tier,provider,model,prompt_tokens,completion_tokens,cost_usd,latency_ms,status
2026-05-27T12:01:00,low,groq,llama-3.1-8b-instant,1204,320,0.00008,280,ok
```

</details>

---

## Contributing & License

Contributions, bug reports, and PRs are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) and [CHANGELOG.md](CHANGELOG.md). Inspired by [modelrelay](https://github.com/ellipticmarketing/modelrelay).

<div align="center">

[MIT License](LICENSE) · [Report a bug](https://github.com/notnotnotnoone/flexrouter/issues/new?template=bug_report.md) · [Request a feature](https://github.com/notnotnotnoone/flexrouter/issues/new?template=feature_request.md)

</div>
