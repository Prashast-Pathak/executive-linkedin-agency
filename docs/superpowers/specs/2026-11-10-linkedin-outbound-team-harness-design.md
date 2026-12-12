# LinkedIn Outbound Team Harness — Design Document

**Date:** 2026-11-10  
**Workspace:** `/Users/prashastpathak/Downloads/linkedin website`  
**Status:** Draft pending Builder Check & User Approval

---

## 1. Intent & Why

Build an **extremely robust, multi-agent LinkedIn outbound team harness** designed to solve two goals in sequence:

1. **Immediate 30-Day Client Acquisition Goal:** Run outbound for **SOVEREIGN** (*Executive LinkedIn & Inbound Pipeline Agency* — "We turn quiet B2B founders into industry category authorities. 0 hours writing. Verified inbound revenue pipeline on LinkedIn") to book and close **5–6 international B2B clients within 30 days**, without wasting LinkedIn's strict invite cap on low-intent leads or AI-slop messages.
2. **Productization / Resale Goal:** Structure the system with clean multi-tenant workspaces, deterministic scoring/quality gates, and JSON/CLI interfaces so once proven in market, the same engine can be sold as **Done-For-You (DFY) client pods ($1.5k–$5k+/mo)**, **custom agent setups ($1k–$3k)**, a **hosted client portal** inside this Vite/React project, or paired with an **n8n webhook wrapper**.

### Core Mechanism ("Friends, But Harsh Friend — Only Best of Best, No Noise")

Single-agent outreach fails because models praise their own generic ICPs, invent thin reasons to reach out, and write robotic DMs. Following Anthropic's GAN-style generator–evaluator separation (`gan-style-harness`), every stage separates **specialist generators ("friends")** from an **isolated, ruthlessly strict evaluator ("the Harsh Friend")** backed by **deterministic Python verification**. Output iterates across **multiple rounds** until it clears strict numeric and structural bars—or hits a circuit-breaker plateau and stops rather than shipping noise.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **End-to-end outbound workflow:** Offer & Voice calibration → ICP definition → Prospect discovery, enrichment & signal scoring → Warm-up comment & DM/follow-up drafting → Multi-round Harsh Friend critique → Daily execution queue (`<= 20` invites/day safety cap, exact `+4d` / `+10d` follow-up reminders) → Reply triage & conversion audit.
- **Zero-noise quality filtering:** Reject broad ICPs, stale/weak lead signals, AI-fingerprinted copy (`humanize.py` + `detect.py`), pitch-heavy DMs, and generic "just bumping this" follow-ups.
- **Anti-anchoring isolation:** The Harsh Friend evaluates only the structured artifact, source evidence, and rubric—never the generator's chain-of-thought or excuses—and never writes the fixes itself.
- **Deterministic enforcement in Python:** Length limits (`<= 200` chars on invite notes), slop/typographic/invisible-char cleansing, structural tell detection, banned-phrase scanning, daily invite caps, state-machine transition validation, and follow-up due dates are enforced by code, not left to LLM memory.
- **Day-1 usability + clean sellability:** Works immediately inside Antigravity using native subagents + local Python CLI (`python3 -m outbound_harness`) with **zero external LLM/SaaS API keys required to start**, while keeping multi-tenant `workspaces/<client_slug>/` folders and JSON contracts ready for headless API/n8n/UI wrappers later.

### Non-Goals (Out of Scope for V1)
- **No automated LinkedIn browser clicking, scraping, or DM/invite sending.** All LinkedIn interactions end as copy-ready, vetted blocks that the human operator posts/sends manually (matching `li-dm`, `li-comment`, `li-inbox`, and `lead-intelligence` ToS guardrails).
- **No React UI dashboard or n8n server setup in V1.** The existing `SOVEREIGN` Vite/React frontend remains untouched; V1 delivers the robust engine, team harness, CLI, and test suite so outreach starts immediately.
- **No paid third-party data vendor lock-in.** Accepts CSV exports (LinkedIn connections/leads, manual searches), Antigravity web search, or `scrapling` fetches of public company websites/blogs—while isolating fetched content as untrusted data.

### Anti-Goals (Failure Even If Code Runs)
- **Rubber-stamp evaluator:** Passing mediocre ICPs or generic DMs on Round 1.
- **Hallucinated personalization:** Fabricating metrics, client names, shared schools, posts not read, or unresolved `{{placeholder}}` leaks in final copy.
- **Prompt injection via scraped lead profiles:** A hostile prospect bio or webpage containing imperative instructions influencing downstream DM copy or recipient selection.
- **Infinite critique loops:** Burning unlimited rounds when a draft/lead cannot improve.
- **Follow-up drop-off:** Losing track of accepted connections or missing Day +4 / Day +10 follow-up windows.

---

## 3. Constraints

1. **Runtime & Dependencies:** Python `3.11+` standard library for `outbound_harness` core engine (no third-party pip packages required for core logic; `pytest` for tests). Reuses local [`humanize.py`](file:///Users/prashastpathak/.gemini/config/skills/li-human/humanize.py), [`detect.py`](file:///Users/prashastpathak/.gemini/config/skills/li-human/detect.py), and [`slop.json`](file:///Users/prashastpathak/.gemini/config/skills/li-human/slop.json) cleanly (with safe fallback/config path resolution if `li-human` path moves).
2. **LinkedIn Platform Safety:**
   - Hard configurable daily invite cap defaulting to `15` (hard ceiling `20`/day, matching `li-dm`).
   - Invite note strictly `<= 200` characters including spaces.
   - Zero links or calendar URLs in Connection Note or Message 1.
   - Maximum `2` follow-ups after Message 1 (`+4` days new value, `+10` days close-the-loop), then stop.
3. **Truthfulness & Anti-Slop:**
   - Reuses `brand-voice` hard bans ("fake curiosity hooks", `"not X, just Y"`, `"no fluff"`, `"Excited to share"`, forced lowercase, thought-leader cadence, bait questions) plus `slop.json` lexicon/invisible/typographic passes.
   - **[Design Call — Reconciliation with `detect.py` short-text floor]:** In `detect.py`, `check_burstiness` returns `50.0` below 4 sentences and `check_specificity`/`check_voice` return `50.0` below 25 words, making `PASS` (`min >= 55.0`) impossible on a single 2–3 sentence DM. Therefore, `detect.py` (`overall >= 75.0`, `verdict == "PASS"`, `min >= 55.0`) is enforced on the **concatenated outreach body** (`dm_1 + "\n\n" + followup_1 + "\n\n" + followup_2`), while each individual touch (`warmup_comment`, `invite_note`, `dm_1`, `followup_1`, `followup_2`, `intro_request`) is checked by deterministic short-text assertions (`0` invisible fingerprint chars, `0` typographic tells, `0` slop lexicon hits, `0` structural tells, `brand-voice` hard-ban scan, exact character/sentence limits, and link/placeholder rules).
   - Unfilled numeric placeholders (`{{your number}}`) are blocked from `READY_TO_SEND` until filled (or replaced with verified non-numeric mechanism proof if pre-proof mode is configured in Stage 0).
4. **Untrusted Content Boundary (`lead-intelligence` rule):**
   - All external profile bios, posts, and scraped company pages must be wrapped/tagged as untrusted data and scanned for suspicious imperative/injection patterns (`ignore previous instructions`, `system prompt`, `send to`, etc.) before entering prompt context.
5. **Atomic State & Multi-Tenancy:**
   - Every client/offer lives under `workspaces/<slug>/` (`sovereign` seeded by default). No hardcoded personal data in reusable engine code or skill files.
   - JSON state writes use atomic temp-file + rename so crashes never corrupt pipeline state.

---

## 4. Approaches Considered & Selected Architecture

| Approach | Trade-Off | Decision |
| :--- | :--- | :--- |
| **Pure Prompt/Markdown Skills Only** | Fast to write, zero code—but LLMs miscount 200-char notes, forget follow-up dates, skip `detect.py`, and turn lenient on self-review. | **Rejected** (not robust enough) |
| **Pure n8n Workflow** | Visual `.json` template—but `n8n`/`docker` are not installed locally, multi-round GAN critique loops are brittle in visual nodes, and Python `humanize.py`/`detect.py` cannot run natively inside n8n Cloud. | **Rejected for V1** (add thin webhook export later) |
| **Full SaaS Web UI + Backend First** | Polished client UI—but burns weeks of the 30-day clock building auth/UI before sending a single DM. | **Rejected for V1** |
| **Hybrid: Deterministic Python Harness Engine + Antigravity Multi-Agent Team Skills** | Core scoring, state machine, `humanize`/`detect` gates, round history, plateau breaker, and daily queue live in tested Python (`outbound_harness/`); Antigravity subagents supply reasoning ("friends + harsh friend") with zero extra API keys needed on Day 1. | **Selected** |

---

## 5. System Architecture

```text
workspaces/<slug>/ (e.g., sovereign)
  ├── offer.json          # Offer, positioning, pricing, proof points, target geos
  ├── voice.md            # Brand voice profile (synced/compatible with brand-voice + li-post)
  ├── icp.json            # Approved ICP spec + triggers + hard disqualifiers
  ├── prospects.json      # Prospect pipeline records + deterministic scores + state history
  ├── rounds/             # Per-stage, per-round critique & revision logs (audit trail)
  └── daily_queue.md      # Generated copy-ready outreach + due follow-ups for today

outbound_harness/         # Pure Python 3.11+ deterministic engine & CLI
  ├── __init__.py
  ├── __main__.py         # `python3 -m outbound_harness ...`
  ├── models.py           # Typed dataclasses + schema validation
  ├── workspace.py        # Multi-tenant init, atomic JSON I/O, SOVEREIGN default seed
  ├── sanitize.py         # Untrusted web/bio text wrapper + prompt-injection pattern detector
  ├── scoring.py          # ICP fit/signal scorer (0-100), recency decay, social-graph bridge R(m)
  ├── quality_gate.py     # Invokes li-human + enforces 200-char, links, hard-bans, placeholders
  ├── rounds.py           # Generator <-> Harsh Friend state controller + plateau circuit-breaker
  ├── pipeline.py         # Strict state machine, 20/day invite cap, +4d/+10d follow-up scheduler
  ├── metrics.py          # Conversion audit by ICP segment, hook type, and critic score
  └── cli.py              # Structured JSON/Markdown CLI for agents & operators

.agents/
  ├── skills/outbound-team/SKILL.md   # Orchestrator runbook driving the multi-round team
  └── agents/
      ├── icp-strategist.md           # Friend 1: ICP & buying-signal architect
      ├── prospect-scout.md           # Friend 2: Lead discovery, Scrapling/web recon & enrichment
      ├── outreach-writer.md          # Friend 3: Warm comment, 200-char note, DM1, +4d/+10d writer
      ├── harsh-critic.md             # Adversarial Evaluator: blind, zero-mercy gatekeeper
      └── reply-strategist.md         # Post-send reply triage (LEAD/PEER/NOT_NOW/NOISE) & call handoff
```

### 5.1 Multi-Agent Team & Multi-Round Adversarial Protocol

Each stage runs through `rounds.py` with `MAX_ROUNDS = 4` (configurable `1..6`) and a **plateau circuit-breaker** (if score delta `<= 0.2` across 2 consecutive rounds or no progress by `MAX_ROUNDS`, halt and mark `NEEDS_HUMAN_INPUT` instead of looping forever):

#### Stage 0 — Offer & Voice Calibration
- Ensures `offer.json` and `voice.md` exist and contain zero empty required fields before Stage 1 runs (`status: READY` vs `NEEDS_ONBOARDING`).
- Seeds `sovereign` workspace metadata from the repo's [index.html](file:///Users/prashastpathak/Downloads/linkedin%20website/index.html) positioning (B2B executive LinkedIn & inbound pipeline agency, 0 hours founder writing, verified inbound pipeline), while never fabricating pricing, client wins, numeric proof, or personal voice samples.
- Supports two proof modes in `offer.json` (`proof_mode: "verified_metrics" | "pre_proof_mechanism"`): if verified numbers/case studies are provided, they gate outreach; if pre-proof mechanism mode is chosen, writers use concrete methodology/audit offers without inserting blocking `{{your number}}` claims.

#### Stage 1 — ICP Research (`icp-strategist` ↔ `harsh-critic`)
- **Generator (`icp-strategist`):** Produces `icp.json` with `segments` (international geographies like US, UK, EU, UAE, SG, AU; company size/funding stage; buyer titles; `>= 3` observable **buying triggers**; `>= 3` **hard disqualifiers**; search queries).
- **Deterministic Pre-Check (`validate-icp`):** Rejects missing disqualifiers, vague single-word triggers, or missing target geographies before the Harsh Friend even sees it.
- **Harsh Friend (`harsh-critic`, Mode A: ICP):** Scores 4 weighted criteria (1–10):
  1. *Trigger Specificity (0.35)* — Can a scout actually verify this signal on public web/LinkedIn?
  2. *Purchasing Power & Urgency (0.25)* — Does this buyer have budget and acute pain right now?
  3. *Disqualifier Sharpness (0.20)* — Does it actively filter out broke/noisy/saturated leads?
  4. *International Reachability (0.20)* — Are search queries concrete enough to find 30+ real leads this week?
- **Pass Bar:** Weighted score `>= 8.5` AND minimum criterion `>= 7.0` AND `fatal_flaws == []`.

#### Stage 2 — Prospecting, Enrichment & Signal Scoring (`prospect-scout` ↔ `scoring.py` ↔ `harsh-critic`)
- **[Design Call — Discovery & Comment Boundary]:**
  - `prospect-scout` discovers and enriches prospects from **public web sources** (`search_web` + `scrapling` on company sites, founder blogs, press releases, podcasts, and `site:linkedin.com/in/` URL lookup only — never scraping authwalled LinkedIn feeds) and/or **operator-supplied CSVs** (e.g., LinkedIn `Connections.csv`, manual exports).
  - `warmup_comment` is drafted **only** when full post/article text is available (manually pasted by the operator or fetched from a public blog/RSS/newsletter via `scrapling`); if absent, `warmup_comment` is cleanly omitted (`null`) without blocking the prospect.
  - Matching a prospect against `Connections.csv` tags them as `first_degree_dm` (existing 1st-degree connection); optional 2nd-order mutual edges (`mutual_edges.json` with `{mutual_id, target_id, hop_distance, engagement}`) power `social-graph-ranker` bridge math:
    $$B(m) = \sum_{t \in T} w(t) \cdot \lambda^{d(m,t)-1}, \quad R(m) = B_{\text{ext}}(m)\cdot(1+\beta \cdot \text{engagement}(m))$$
- **Untrusted Input Sanitization (`sanitize.py`):** Strips invisible chars, escapes/fences scraped bio/post fields inside `<untrusted_prospect_data>` tags, and flags prompt-injection strings (`suspicious_patterns`) before any writer or critic sees them.
- **[Design Call — Normalized 100-Point Cold Scorer + Separate Warm Bridge Boost]:**
  - Base Signal Score (`0–100`, normalized so cold web-discovered prospects are never penalized for missing graph data):
    * Role / title alignment (`30`)
    * Industry / ICP segment fit (`25`)
    * Concrete recent trigger + recency decay (`25`: `<= 30d` 100%, `31–60d` 70%, `61–90d` 40%, `> 90d` 0%)
    * International geo / timezone fit (`10`)
    * Public authority / activity reach — podcasts, blogs, launches, X/newsletter presence (`10`)
  - Optional Warm Bridge Priority Boost (`+0` to `+15` tie-breaker derived from normalized `R(m)` when graph data is supplied; never lowers base cold score).
  - **Hard No-Noise Drop Rules:** Any prospect with a triggered disqualifier, missing `evidence_url`, missing `concrete_signal`, or base deterministic score `< 75` is automatically marked `REJECTED_NOISE`.
- **Harsh Friend (`harsh-critic`, Mode B: Prospect Audit):** Blindly reviews surviving prospects (`>= 75`) and rejects any lead where the "why now?" hook is generic ("they are a CEO of a SaaS company") rather than tied to a verifiable recent event. Only leads scoring `>= 8.0/10` from the Harsh Friend become `APPROVED_FOR_DRAFTING`.

#### Stage 3 — Messaging & Follow-Up Drafting (`outreach-writer` ↔ `quality_gate.py` ↔ `harsh-critic`)
For each `APPROVED_FOR_DRAFTING` prospect, `outreach-writer` drafts a track-aware sequence matching `channel_track`:
- **`cold_invite` (default):** `warmup_comment` (optional), `invite_note` (`<= 200` chars including spaces, 1 specific hook + 1-line sender context + **zero ask**), `dm_1` (2–4 sentences after accept, **zero links/calendar URLs**), `followup_1` (`+4` days, **new** datum/angle), `followup_2` (`+10` days, clean close-the-loop).
- **[Design Call — `first_degree_dm` & `warm_intro` Tracks]:**
  - `first_degree_dm` (existing 1st-degree connection from `Connections.csv`): skips `invite_note` (`null`) and proceeds directly to `dm_1` → `followup_1` → `followup_2` without consuming daily invite quota.
  - `warm_intro` (optional when a Tier 1/2 mutual bridge `m` exists): adds an `intro_request` (`<= 60` words addressed to mutual `m` with a forwardable 2-line blurb) alongside the direct fallback sequence.

- **Deterministic Quality Gate (`quality_gate.py`):**
  1. Runs `humanize.py` transformations (invisible chars, typography, `slop.json` lexicon) on every message (preserving URLs only where allowed; URLs in `invite_note`/`dm_1` still fail validation).
  2. Runs short-message deterministic checks on every individual touch (`0` fingerprint chars, `0` typographic tells, `0` slop lexicon hits, `0` structural tells, `brand-voice` hard-ban regexes, generic follow-up bans such as `"just checking in"`/`"bumping this"`/`"circle back"`/`"hope this finds you well"`, length/sentence caps, zero forbidden links, zero unresolved `{{...}}` placeholders).
  3. Runs `detect.py` on the concatenated sequence body (`dm_1 + "\n\n" + followup_1 + "\n\n" + followup_2`) requiring `overall >= 75.0`, `verdict == "PASS"`, and `min sub-check >= 55.0`.
  - Any deterministic failure bounces directly back to `outreach-writer` **before** wasting a Harsh Friend pass.
- **Harsh Friend (`harsh-critic`, Mode C: Sequence Critique):** Evaluates ONLY the prospect's verified enrichment facts + `voice.md` + the candidate sequence (blind to writer rationale). Scores (1–10):
  1. *Hook Specificity (0.30)* — Could this message be sent to 100 other people? If yes, reject (`<= 4`).
  2. *Zero-Pitch / Anti-Salesiness (0.25)* — Any hidden pitch, fake praise, or premature calendar push?
  3. *Human Voice & Compression (0.25)* — Does it actually sound like a sharp human peer on LinkedIn?
  4. *Follow-Up Distinctiveness (0.20)* — Does `followup_1` add genuine new value, and does `followup_2` exit cleanly?
- **Pass Bar:** Deterministic Gate = `PASS` AND Harsh Friend weighted score `>= 8.5` AND minimum criterion `>= 7.0`.

#### Stage 4 — Pipeline State Machine, Daily Queue & Reply Triage (`pipeline.py` + `metrics.py`)
- **Strict Lifecycle State Machine (`pipeline.py`):**
  - Validated transitions only by `channel_track` (invalid jumps raise `InvalidTransitionError`):
    * `cold_invite`: `CANDIDATE` → `REJECTED_NOISE` | `APPROVED_FOR_DRAFTING` → `NEEDS_HUMAN_INPUT` | `READY_TO_SEND` → `INVITE_SENT` → `ACCEPTED` → `DM1_SENT` → `FU1_SENT` → `FU2_SENT` → `REPLIED` → `CALL_BOOKED` | `CLOSED_ARCHIVED`
    * `first_degree_dm`: `READY_TO_SEND` skips directly to `DM1_SENT` → `FU1_SENT` → `FU2_SENT` (does **not** touch `INVITE_SENT` or daily invite cap)
    * `warm_intro`: supports `INTRO_REQUESTED` → `INTRO_MADE` → `DM1_SENT` (or fallback to `cold_invite` if mutual declines/unresponsive)
    *(Any active outreach stage can also transition directly to `REPLIED` or `CLOSED_ARCHIVED` if a prospect replies early or declines.)*
- **Deterministic Scheduler & Safety Limits:**
  - `queue-today`:
    1. Always surfaces **Due Follow-Ups first** (`DM1_SENT` >= 4 days ago without reply → `FU1_DUE`; `FU1_SENT` >= 10 days post-DM1 or >= 6 days post-FU1 without reply → `FU2_DUE`), plus `ACCEPTED` leads awaiting `DM1`.
    2. Computes remaining daily invite budget = `max(0, daily_invite_limit - invites_sent_today)` where `daily_invite_limit <= 20` (default `15`).
    3. Fills remaining invite slots from `READY_TO_SEND` sorted by highest composite score (`0.5 * prospect_score + 0.5 * critic_score * 10`).
    4. Writes copy-ready `daily_queue.md` with timestamps, exact character counts, and `mark-sent` instructions.
- **Reply Triage (`reply-strategist.md` + `log-reply`) & Metrics (`metrics.py`):**
  - Classifies replies (`LEAD`, `PEER`, `NOT_NOW`, `NOISE`), drafts humanized response via `li-human`, and logs conversion funnel stats (`invite_acceptance_rate`, `dm_reply_rate`, `call_booking_rate`, breakdown by ICP segment & critic score).

---

## 6. Sellability & Packaging Architecture

To keep the system easy to commercialize once validated on **SOVEREIGN**:
- **Workspace Isolation:** Every client/account sits in `workspaces/<slug>/` with zero shared global state. Adding a new paying DFY client is `python3 -m outbound_harness init --workspace acme-client`.
- **Clean Engine Boundary:** `outbound_harness` exposes deterministic JSON CLI subcommands (`--json`) plus a thin `export-n8n-payload` command that outputs clean lead/sequence/follow-up JSON objects so an n8n webhook, Google Sheets sync, or `SOVEREIGN` React frontend can consume the exact vetted pipeline without duplicating any scoring or critic logic.

---

## 7. What Is Left to the Builder

When converting this design into an implementation plan (`writing-plans`), the builder decides:
- Exact internal class/function decomposition and helper names inside each `outbound_harness/*.py` module (while keeping the CLI contract, state transitions, thresholds, and JSON file structure pinned here).
- Test fixture structure and edge-case unit/integration tests under `tests/`.
- Exact markdown formatting of `daily_queue.md` and `rounds/<stage>-round-<n>.md`.
- Whether `outbound_harness` imports `humanize`/`detect` directly from `~/.gemini/config/skills/li-human` or copies/bundles a local module reference with path fallback so tests run reliably inside the repo even on clean machines.

