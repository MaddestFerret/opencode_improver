
# OpenCode Workflow README (Human-Friendly)

This repository is configured with a **structured, multi-agent OpenCode workflow** designed for:
- long-running projects
- stable context across sessions
- human-in-the-loop decision making
- frontend-first product development

You do **not** need to understand the internals to use it effectively.

---

## 1. Requirements

- OpenCode Desktop (latest)
- OR OpenCode CLI installed and available as `opencode`
- A project repository (new or existing)

No additional plugins are required.

---

## 2. Installation

### Step 1: Copy files into your repo

Unzip the provided artifacts so that your repo contains:

```
.opencode/
plan/
agents/
audit/
```

> If `.opencode/` exists, OpenCode Desktop will auto-detect the commands.

### Step 2: Restart OpenCode Desktop

OpenCode Desktop only scans commands on startup.

---

## 3. Core Concepts (Quick)

### Commands
Commands behave like built-in workflows:

- `init` → bootstrap project memory
- `planning` → plan from a product spec
- `continue` → resume work safely
- `audit` → compare code to requirements

### Memory
Facts about the project are stored in:
```
agents/memory/
```

These persist across sessions.

### Decisions
Major decisions are logged in:
```
agents/decisions/
```

Nothing important is changed without being logged.

---

## 4. Recommended Workflow

### A. Start a New Project

1. Place your product spec in Markdown (e.g. `docs/product-spec.md`)
2. Run:

```bash
opencode run init --spec docs/product-spec.md
```

This will:
- infer the tech stack
- set up memory files
- stop and ask before any stack changes

➡️ When finished, proceed to planning.

---

### B. Plan the Project

```bash
opencode run planning --brief docs/product-spec.md
```

This creates:
```
plan/
├── plan.md
├── features.json
├── tasks.csv
└── risks.md
```

No production code is written during planning.

---

### C. Continue Development (Daily Use)

This is the command you’ll use most often.

```bash
opencode run continue
```

It will:
- load project memory
- sync plans with code
- pick the next task
- write code safely

---

### D. Audit Against the Spec

When you want to validate progress:

```bash
opencode run audit --brief docs/product-spec.md
```

Produces:
```
audit/
├── audit_report.md
└── gaps.json
```

---

## 5. Stack Change Policy (Important)

This workflow enforces:

> **No stack changes without explicit human approval.**

If an agent believes a change is needed:
1. Execution pauses
2. Multiple agents assess the idea
3. You are asked to approve or reject
4. The decision is logged

Nothing happens silently.

---

## 6. Frontend-First Bias

Unless overridden:
- UX and UI correctness are prioritized
- Backend decisions must justify UX impact
- Rapid iteration is preferred over early optimization

This bias is encoded in project memory.

---

## 7. Using OpenCode Desktop

In OpenCode Desktop:
1. Open the repository folder
2. Open the Command Palette
3. Select:
   - `init`
   - `planning`
   - `continue`
   - `audit`

Arguments (like spec files) can be selected when prompted.

---

## 8. Optional: Slash-Style Aliases (CLI)

If using terminal heavily:

```bash
alias /init='opencode run init --spec'
alias /planning='opencode run planning --brief'
alias /continue='opencode run continue'
alias /audit='opencode run audit --brief'
```

Then:

```bash
/init docs/product-spec.md
/continue
```

---

## 9. If Something Feels Wrong

Check:
- `agents/memory/` → are assumptions correct?
- `agents/decisions/` → was a decision already made?
- `plan/plan.md` → is the plan stale?

The system is designed to **surface uncertainty**, not hide it.

---

## 10. Philosophy

This setup treats OpenCode as:
- a careful collaborator
- a planner before a coder
- a system that remembers *why* decisions were made

You stay in control.

Happy building 🚀
