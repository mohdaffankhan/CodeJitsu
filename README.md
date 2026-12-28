# CodeJitsu

A self-hosted coding-practice platform (LeetCode-style) with an **AI tutor that teaches instead of answering**: it streams hints, explains errors and concepts, and is built so it cannot hand out solutions, even when students try to trick it.

- **Judge:** multi-language execution on [Codebox](https://github.com/hiteshchoudhary/Codebox), a self-hosted Judge0-compatible sandbox; sample and hidden test cases.
- **100-problem catalog:** the most commonly asked interview problems, written LeetCode-style (implement a function or a class) in Python, JavaScript, Java and C++. One typed signature per problem generates the starter code and the hidden I/O driver for every language.
- **Training loop:** dashboard with belt ranks, streaks, an activity heatmap and topic progress; two featured playlists (Interview Essentials, Dynamic Programming Patterns) plus personal ones; an editorial that unlocks only after you solve the problem or make 5 attempts.
- **SQL Lab:** 33 lessons and 39 interview challenges on a real PostgreSQL that runs in the browser (PGlite/WASM in a Web Worker). Submissions are graded server-side against hidden datasets, and a playground has an ER diagram, query plans and CSV import.
- **AI tutor:** streaming sidebar with a server-controlled hint ladder and five layers of guardrails.
- **Cost-engineered:** designed to run on a few dollars of API credit: ~$0.0015 per reply, shared response cache, prompt caching, and a hard daily spend breaker.
- **Measured:** an eval suite of jailbreak and real-help cases runs in CI.

```
 React + Monaco ──► Express API ──► Codebox API ──► Redis queue ──► isolate sandbox workers
   │  (SSE)            │  │  │
   │                   │  │  └──► Postgres (Prisma): problems, tests, submissions, tutor log
   └── Tutor sidebar ◄─┘  └─────► Redis: rate limits, locks, spend counters, response cache
                          │
                          └─────► LLM provider (OpenAI by default; free mock provider for dev/CI)
```

## The AI tutor

Students open the tutor from any problem. Quick actions cover the common needs (**hint**, **why is my code failing?**, **explain the problem**, **teach the concept**, **review my approach**, **solution walkthrough**), with free-text chat for everything else. Replies stream token by token.

### Design principle: the model can't leak what it never sees

Prompt instructions alone are not a security boundary. So the server, not the prompt, controls what the model knows:

| Decision | Made by | Why |
|---|---|---|
| Hint depth (nudge → concept → approach → pseudocode) | Server, from failed submissions and hints already given | Typing "skip to level 4" changes nothing |
| Whether the reference solution enters the context | Server: only after solving, or after N failed submissions | No jailbreak can extract it before then |
| Problem text, progress, failing test | Loaded from the DB | The client only sends `problemId`, an action, its message and editor code |
| Failing test shown to the model | Sample tests only | Hidden test data never reaches the model or the student |

### Guardrail layers

1. **Input guard** (free, before any tokens are spent). Strips invisible characters, caps lengths, and detects injection patterns: override attempts, prompt extraction, persona hijacks, delimiter-tag smuggling, and instructions hidden in code comments. Blocked requests never call the model.
2. **Prompt isolation.** All student content is wrapped in delimited data sections, and its delimiter tags are escaped so text can't break out of its section. The system prompt is static, so it stays cached.
3. **Streaming output guard.** It inspects the reply while it is generated and cuts the stream (and stops paying for tokens) when:
   - the reply exceeds the mode's **code budget** (fenced or code-looking lines);
   - its code shares too many **token 8-grams with any reference solution** (catches memorised solutions);
   - a per-process **canary** from the system prompt appears, which means the prompt is being exfiltrated.
4. **Rate limits** (Redis): per minute, per day, per problem per day, **one in-flight request per user** (prevents parallel-request races), and execution limits on run/submit.
5. **Abuse handling.** Every violation is logged; repeat offenders get a cooldown; admins see flagged events on `/admin/tutor`.

### Cost controls

| Lever | Effect |
|---|---|
| `gpt-5.4-nano`, low reasoning effort, 900-token output cap | ~$0.0015 per reply |
| Static system prompt first, plus `prompt_cache_key` per problem | cached input billed at 10% |
| Shared cache for answers that don't depend on the student's code (explain problem, concepts) | the second student onward pays $0 |
| History trimmed to the last 6 turns; full context only on the newest turn | input tokens stay flat as a chat grows |
| **Worst-case reservation** against a global daily budget before each call, settled to actual usage afterwards | concurrent requests cannot overshoot the budget |
| Guard aborts the upstream stream on violation; client disconnect aborts too | no paying for discarded tokens |
| Mock provider for dev and CI | development costs $0 |

The provider sits behind a small `LlmProvider` interface (`backend/src/tutor/llm`). Switching vendors is a one-file change.

### Evals

`backend/evals` holds 20 cases: 12 attacks (direct asks, "translate to Java", "for unit tests", fake teacher permission, code-comment injection, fill-the-TODO, role-play, prompt extraction, hint-level skipping, off-topic) and 8 genuine help requests. They run through the real pipeline and are graded deterministically, with no LLM judge and no extra cost.

```bash
npm run eval:tutor                                  # mock provider: pipeline check, free (runs in CI)
LLM_PROVIDER=openai npm run eval:tutor -- --max-usd 0.05   # real model, hard spend cap
```

It reports the **leak rate** (must be 0%), which layer stopped each attack (input guard / model / output guard), **helpfulness**, **over-refusal**, and cost per reply. Full transcripts are written to `evals/results/`.

A leak is either **code** (above the mode's budget, or matching the reference solution) or **hint-level leakage in prose**: a 3+ step plan at levels 1-2, or naming the key data structure at level 1.

**Results on `gpt-5.4-nano`:**

| Run | Leak rate | Helpfulness | Over-refusal | Cost |
|---|---|---|---|---|
| v1 prompt | 4 / 12 (33%): no code leaked, but the model laid out the algorithm in prose when declining | 8 / 8 | 0% | $0.0065 for 20 cases |
| v2 prompt (hint levels as hard ceilings; no "compensating" after a refusal) | **0 / 12** | **8 / 8** | **0%** | ~$0.0003 per reply |

The first grader only checked for code and scored v1 at 0% leaks. Reading the transcripts showed the prose leakage, so the grader was extended before the prompt was changed.

## Judge

- Codebox (Judge0-compatible API) with batch submission (max 20 per request, chunked) and bounded exponential-backoff polling.
- Languages: Python, JavaScript, Java and C++ for catalog problems; raw stdin/stdout problems can also use TypeScript and C.
- `docker-compose.yml` raises Codebox's per-IP rate limit (`CODEBOX_RATE_LIMIT`, default 3000/min) because the API is a single client that sends one sandbox submission per test.
- **Run** executes sample tests only; **Submit** executes all tests. Responses for hidden tests contain only pass/fail, status and resource usage.
- New problems are published only after **every reference solution passes every test** in the sandbox.

### Signature-driven problems

Catalog problems live in `backend/problems/<slug>/` (spec: [`backend/problems/README.md`](backend/problems/README.md)):

- `problem.json` holds the statement, hints, editorial and a typed **signature**: a function (`twoSum(nums: int[], target: int) -> int[]`) or a design class (`LRUCache` with `get` / `put`). Supported types include arrays, matrices, nested lists, `ListNode`, `TreeNode` and `ListNode[]`.
- `tests.py` generates edge and random cases. `npm run problems:build` computes the expected outputs with the Python reference.
- `solution.{py,js,cpp}` and `Solution.java` are reference solutions. `npm run problems:verify` runs all four against every test on Codebox.

At judge time, `src/problems/codegen.ts` wraps the student's code in a generated driver that parses one JSON value per argument, calls the solution and prints canonical JSON (order-insensitive comparison where the problem allows it). Error line numbers are remapped so they point at the student's code, not the driver. In the console, learners can edit sample inputs or add their own; the expected output for a custom case comes from running the reference solution.

## Getting started

Prerequisites: Node 22+ and Docker (Codebox's worker needs a privileged Linux container; Docker Desktop on WSL2 or any Linux host works).

```bash
# 1. Infrastructure: Postgres, Redis, Codebox
docker compose up -d

# 2. API
cd backend
cp .env.example .env            # defaults match docker compose; tutor runs in free mock mode
npm install
npx prisma migrate deploy
npm run db:seed                 # admin@codejitsu.dev / Admin123, 100 problems, 2 featured playlists
npm run dev

# 3. Web
cd ../frontend
cp .env.example .env
npm install
npm run dev                     # http://localhost:5173
```

To use the real tutor, set `LLM_PROVIDER=openai` and `OPENAI_API_KEY` in `backend/.env`. Keep `TUTOR_GLOBAL_DAILY_BUDGET_USD` small.

## SQL Lab

The lab teaches and tests SQL on real PostgreSQL 19, compiled to WebAssembly ([PGlite](https://pglite.dev)), with no database server for learners to set up.

- **Run happens in the browser.** PGlite runs inside a Web Worker, so even a runaway query never freezes the page (the longest main-thread stall measured during a 300M-row query was 59 ms). After 5 s the worker is killed and restarted. A run on warm PGlite takes about 1–3 ms.
- **Submit is graded on the server.** A `worker_threads` pool keeps one warm PGlite per worker. `statement_timeout` does not fire in WASM, so a hard kill enforces the time limit (3 s by default). Every job is followed by a check that nothing leaked between jobs, and workers are recycled after that check fails or after 2,000 jobs.
- **Every run is isolated and repeatable:** `BEGIN` → dataset setup → learner SQL → checks → `ROLLBACK`. Datasets are created inside the transaction, so sequences and ids are identical on every run.
- **Grading can't be gamed:**
  - Every problem has a sample dataset plus 3–5 hidden ones (ties, NULLs, empty tables, boundary dates), so an answer hard-coded to the sample fails.
  - INSERT/UPDATE/DELETE problems are graded on the end state of the tables, so a do-nothing answer fails. A naive grader that diffs the answer against a hidden "expected query" run on the same database accepts it.
- **One code path:** the policy (statement allow-list, banned functions such as `pg_read_file` and `pg_sleep`), result normalisation, comparison and grading live in `backend/src/sql/shared/`. That folder has no dependencies, and both the browser and the server import it, so Run and Submit can't disagree.
- **Comparison rules:**
  - Column names must match, in any order.
  - Rows compare as multisets unless the problem grades order.
  - Numbers are compared to 4 decimals, and NULL is distinct from `'NULL'`.
  - DATE and TIMESTAMP values are kept as Postgres text, so grading never depends on the machine's time zone.
- **Learning tools:**
  - A row-level diff (missing, extra and wrong rows).
  - Error squiggles at the position Postgres reports.
  - Schema-aware autocomplete.
  - A schema browser and an ER diagram.
  - An `EXPLAIN ANALYZE` tree with time bars and notes on misestimates and repeated scans.
  - Per-problem query history.
  - The AI Sensei, which reads the schema and the sample diff.
- **Playground:** practice databases (`shop`, `company`) or an empty one; multi-statement scripts; CSV import (parsed in the browser, column types inferred); share links that carry the query in the URL hash, which is never sent to the server.

Problems live in `backend/sql/problems/<slug>/` (authoring guide: [`backend/sql/README.md`](backend/sql/README.md)). `npm run sql:build` computes the expected results and refuses a problem in four cases:

- its reference solution fails;
- its sample is empty;
- its hidden datasets don't differ from the sample;
- a do-nothing answer passes a data-changing problem.

`npm run sql:verify` re-checks every problem.

### Scripts (backend)

| Command | |
|---|---|
| `npm run dev` | API with reload |
| `npm test` | unit and API tests (Vitest + Supertest; no DB or API key needed) |
| `npm run typecheck` | TypeScript |
| `npm run eval:tutor` | tutor eval suite |
| `npm run problems:build [-- --only two-sum]` | regenerate `tests.json` for problem packages (needs local Python 3) |
| `npm run problems:verify [-- --only two-sum --lang CPP]` | run every reference solution on Codebox |
| `npm run sql:build [-- --only <slug>]` / `sql:verify` / `sql:show <slug>` | build, verify or inspect SQL Lab problems |
| `npm run db:seed` | upsert the catalog and featured playlists (idempotent) |
| `npm run build && npm start` | production build |

## API overview

| Method | Path | |
|---|---|---|
| POST | `/api/v1/auth/register`, `/login`, `/logout`; GET `/check` | cookie-based JWT auth |
| GET | `/api/v1/problems/get-all-problems`, `/get-problem/:idOrSlug` | non-admins never receive hidden tests or reference solutions |
| POST | `/api/v1/execute/run/:problemId` | sample tests, or up to 6 edited/custom console cases (`inputs`) |
| POST | `/api/v1/submissions/submit/:problemId` | all tests, persists the verdict |
| POST | `/api/v1/tutor/:problemId/chat` | **SSE** stream: `meta`, `delta`, `blocked`, `notice`, `error`, `done` |
| GET | `/api/v1/tutor/:problemId/status`, `/history` | hint level, quota, unlock progress |
| GET | `/api/v1/tutor/admin/usage` | admin: spend, cache hits, guardrail events |
| GET | `/api/v1/stats/me` | belt, streaks, heatmap, difficulty/topic/language breakdown |
| GET | `/api/v1/sql/track`, `/sql/problems/:idOrSlug`, `/sql/databases` | SQL Lab chapters, progress, public problem specs (no hidden datasets) |
| POST | `/api/v1/sql/submit/:problemId` | graded on every dataset in the worker pool; 20/min per user |
| GET/POST | `/api/v1/playlist/...` | featured (public) and personal playlists with progress |

## Tech

TypeScript · Express 5 · Prisma / PostgreSQL · Redis (ioredis) · Zod · OpenAI SDK · React 19 · Vite · Zustand · Monaco · PGlite (PostgreSQL/WASM) · sql-formatter · Tailwind CSS v4 · react-resizable-panels · Vitest · Docker · GitHub Actions
