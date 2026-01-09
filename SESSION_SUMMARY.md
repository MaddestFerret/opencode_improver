# OpenCode PRD Builder & Execution Workflow - Session Summary

## Overview

This session implemented a comprehensive PRD-to-Code workflow for OpenCode that transforms product requirements into executable code through an iterative, quality-assured process.

## Two Main Components

### 1. PRD Builder (`.opencode/prd-builder/`)

An interactive CLI tool that guides users through building comprehensive Product Requirements Documents.

**Features:**
- 7 starter questions (product name, problem, features, users, metrics, constraints, timeline)
- Adaptive question generation based on responses
- "Advise Me" feature for AI guidance on tricky decisions
- Session persistence (can pause/resume)
- Multiple output formats (Markdown, JSON, CSV)
- Handoff package for build teams

**Files:**
- `src/cli.ts` - Interactive CLI interface
- `src/index.ts` - Core PRDBuilder class (1200+ lines)
- `src/types.ts` - Type definitions + 6 system prompts

**Commands:**
- `node dist/cli.js` - Run PRD Builder
- Answers saved to `agents/memory/prd-session.yaml`
- Outputs written to `PRD-build/`

### 2. PRD-to-Execution Workflow (`.opencode/`)

A sophisticated execution engine that turns the PRD into code using the Ralph Wiggum methodology.

## Architectural Decisions

### PRD as Source of Truth

We made a deliberate choice to use PRD Builder output as the source of truth, not raw product specs:

```
PRD-build/
├── prd.md         # Full PRD document
├── phases.json    # Phase breakdown (JSON)
└── tasks.csv      # Granular tasks (CSV)
```

**Why:**
- PRD is more comprehensive than raw specs
- Structured data (phases.json, tasks.csv) enables automation
- Human-readable + machine-readable formats
- Easier to version control changes

### Ralph Wiggum Methodology

The Ralph Wiggum approach is a "Bash loop" for AI agents - repeatedly feeding the same prompt until completion.

**Key Principles:**
1. **Iteration > Perfection** - Don't aim for perfect on first try
2. **Failures Are Data** - Test failures guide improvement
3. **Operator Skill Matters** - Good prompts = good results
4. **Persistence Wins** - Keep iterating until success

**Implementation:**
```yaml
Ralph Loop (max 20 iterations):
  1. Write failing test
  2. Implement minimum code
  3. Run tests
  4. If fail: analyze → fix → repeat
  5. If pass: <promise>TASK_COMPLETE</promise>
```

**Why 20 iterations?**
- Enough for most tasks to complete
- Prevents infinite loops on impossible tasks
- Document what's blocking if stuck

### Per-Phase Adversarial Review

Instead of reviewing each task, we review per phase:

```
Phase Tasks Complete
    ↓
AdversarialReviewAgent
    ├─ Quality review
    ├─ Security assessment
    ├─ PRD requirements check
    └─ Performance review
    ↓
<promise>REVIEW_PASS</promise> or detailed failure
```

**Why per phase?**
- More holistic view of the code
- Catches cross-task issues
- Less overhead than per-task review
- Still granular enough for targeted fixes

### Subagent Reassignment on Failure

When adversarial review fails, we don't just report - we fix:

```
REVIEW_FAILS
    ↓
Identify failing aspects
    ↓
Reassign appropriate subagent:
  - security_issues → SecurityAgent
  - performance_issues → PerformanceAgent  
  - quality_issues → QualityAgent
    ↓
Subagent fixes issues
    ↓
Re-run adversarial review
```

**Why not self-fix?**
- Adversarial reviewer should be adversarial (critical)
- Specialized agents better at specific fixes
- Separation of concerns
- Audit trail of what was fixed

### Change Workflow with User Confirmation

```
User proposes change
    ↓
MainOrchestratorAgent calculates impact
    ↓
STOP execution
    ↓
Present impact to user:
  - Affected phases
  - Affected tasks
  - Required doc updates
    ↓
User confirms or denies
    ↓
If confirmed: Update all docs → Resume
```

**Why require confirmation?**
- Changes can cascade across phases
- User should be aware of scope
- Prevents accidental scope creep
- Audit trail of changes

## Agent Architecture

### PRD Builder Agents

| Agent | Model | Temperature | Role |
|-------|-------|-------------|------|
| PRDMainAgent | gpt-4 | 0.7 | Orchestrate Q&A flow |
| PRDSubagent | gpt-4 | 0.5 | Research/advisory (Advise Me) |
| PRDCoderAgent | claude-sonnet | 0.2 | Technical feasibility |

### Execution Agents

| Agent | Model | Temperature | Role |
|-------|-------|-------------|------|
| PRDConsumptionAgent | gpt-4 | 0.3 | Parse PRD files |
| RalphLoopAgent | claude-sonnet | 0.2 | Task iteration |
| AdversarialReviewAgent | gpt-4 | 0.1 | Quality gate |
| MainOrchestratorAgent | gpt-4 | 0.7 | Workflow coordination |
| SecurityAgent | gpt-4 | 0.1 | Security fixes |
| PerformanceAgent | gpt-4 | 0.2 | Performance fixes |
| QualityAgent | gpt-4 | 0.2 | Quality fixes |

**Temperature rationale:**
- Orchestrators (0.7) - Creative, adaptive
- Fix agents (0.1-0.2) - Precise, consistent
- Review agents (0.1) - Critical, thorough

## Decision Logging

All decisions logged to `agents/decisions/`:

```
agents/decisions/
├── 0001-init.md              # Project initialization
├── prd-consumed.md           # PRD parsed/validated
├── phase-1-start.md          # Phase started
├── phase-1-review.md         # Review results
├── phase-1-security-fixes.md # Security fixes
├── phase-1-complete.md       # Phase passed
├── phase-2-start.md
├── ...
└── init-complete.md          # All done
```

**Format:**
```markdown
# Decision: Phase 1 Complete

## Context
All tasks in phase 1 completed and passed adversarial review.

## Decision
Proceed to phase 2.

## Rationale
- 8 tasks completed
- 3 tests written per task
- 95% test coverage achieved
- No security vulnerabilities
```

## File Structure

```
.opencode/
├── commands/
│   ├── prd.yaml              # PRD Builder command
│   ├── init.yaml             # Execution command
│   └── execute-phase.yaml    # Resume command
├── agents/
│   ├── prd-consumer.yaml     # Parse PRD
│   ├── ralph-loop.yaml       # Task iteration
│   ├── adversarial-review.yaml # Quality gate
│   ├── main-orchestrator.yaml # Workflow coord
│   ├── security-agent.yaml   # Security fixes
│   ├── performance-agent.yaml # Perf fixes
│   └── quality-agent.yaml    # Quality fixes
├── memory/
│   ├── prd-models.yaml       # Agent configs
│   ├── prd-session.yaml      # PRD session state
│   ├── project.yaml          # Project metadata
│   ├── stack.yaml            # Tech stack
│   ├── constraints.yaml      # Budget/timeline
│   └── assumptions.yaml      # Key assumptions
└── templates/
    └── decision.md           # Decision template

PRD-build/
├── prd.md                    # Main PRD
├── phases.json               # Phase breakdown
├── tasks.csv                 # Tasks
└── handoff/
    ├── prd.md
    ├── phases.md
    └── tasks.md
```

## Output Artifacts

### From PRD Builder
- `PRD-build/prd.md` - Human-readable PRD
- `PRD-build/phases.json` - Structured phases
- `PRD-build/tasks.csv` - Structured tasks
- `PRD-build/handoff/` - Ready for handoff

### From Execution
- `agents/decisions/*.md` - Decision log
- Generated code (in repository)
- Test files
- Documentation

## Key Design Patterns

### 1. Promise-Based Completion
Agents output `<promise>TASK_COMPLETE</promise>` or similar markers that signal completion to the orchestrator.

### 2. Self-Referential Loops
Ralph loops work by:
1. Claude reads previous work
2. Claude improves work
3. Repeat until done

### 3. Adversarial Review
Critical reviewer finds flaws, not cheerleader validates success.

### 4. Separation of Concerns
- PRD Builder: Requirements gathering
- Ralph Loop: Task implementation
- Adversarial Review: Quality gate
- Subagents: Specialized fixes

### 5. Human-in-the-Loop
User confirms changes before execution.

## What's Not Implemented

The following were designed but not fully implemented in code:

1. **OpenCode SDK Integration** - Commands use `command:` field to invoke CLI, no direct SDK calls
2. **Real-time Progress Updates** - No WebSocket/SSE for live updates
3. **Multi-user Support** - Single-user workflow
4. **Template Customization** - Hardcoded starter questions
5. **Test Framework Auto-detection** - Manual inference needed

## Future Enhancements

### High Priority
1. **SDK Integration** - Use `@opencode-ai/sdk` for direct API communication
2. **Progress Streaming** - Real-time updates in UI
3. **Better Error Recovery** - Graceful handling of failures

### Medium Priority
4. **Template System** - Customizable question templates
5. **Phase Templates** - Pre-defined phase structures
6. **Metrics Dashboard** - Visual progress tracking

### Low Priority
7. **Multi-user Support** - Collaboration features
8. **Export/Import** - Share PRD sessions
9. **Integration Tests** - Automated testing of workflow

## Configuration

All model configurations in `agents/memory/prd-models.yaml`:

```yaml
defaults:
  max_ralph_iterations: 20
  min_test_coverage: 80
  timeout: 60000
```

## Usage Instructions

### Step 1: Build PRD
```bash
cd .opencode/prd-builder
npm run build
node dist/cli.js
# Answer questions...
```

### Step 2: Execute PRD
```bash
# OpenCode Desktop
opencode run prd        # If integrated
opencode run init       # Execute phases
opencode run execute-phase --phase-id phase-1  # Resume
```

### Step 3: Review Outputs
```bash
cat PRD-build/prd.md           # Read PRD
cat PRD-build/phases.json      # See phases
cat PRD-build/tasks.csv        # View tasks
cat agents/decisions/          # Check decisions
```

## Lessons Learned

1. **File-based integration is simpler** than API-based for initial implementation
2. **Ralph loops need iteration limits** (20 is a good default)
3. **Adversarial review should not fix** - only report
4. **User confirmation prevents scope creep**
5. **Decision logging is invaluable** for debugging
6. **Structured outputs (JSON/CSV) enable automation**

## References

- [Ralph Wiggum Original](https://ghuntley.com/ralph/)
- [Ralph Orchestrator](https://github.com/mikeyobrien/ralph-orchestrator)
- [OpenCode SDK](https://github.com/anomalyco/opencode)

---

*Generated: 2026-01-08*
*Session: PRD Builder + PRD-to-Execution Workflow*
*Lines of Code: ~2000+ YAML/TypeScript*
