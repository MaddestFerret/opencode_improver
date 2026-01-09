# OpenCode PRD-to-Execution Workflow

## Overview

This workflow transforms a PRD (Product Requirements Document) into executable code using the **Ralph Wiggum methodology** for iterative, self-referential AI development loops.

The system uses:
- **PRD Builder** to create comprehensive PRDs
- **Ralph-style loops** for task iteration (max 20 iterations per task)
- **Adversarial review** for quality assurance
- **Per-phase execution** with subagent reassignment on failures

## Workflow Diagram

```
PRD-Consumption Agent (reads PRD-build/*)
    ↓
Phase Execution Loop (1 → 2 → 3 → ...)
    ↓
Task Loop (Ralph-style, max 20 iterations)
    ├─ Write failing tests
    ├─ Implement feature
    ├─ Run tests → fail → debug → repeat
    └─ <promise>TASK_COMPLETE</promise>
    ↓
All Phase Tasks Complete? → YES → Adversarial Review
    ↓ NO                              ↓
Continue Tasks              ┌────────┴────────┐
                            ↓ FAIL            ↓ PASS
                   Reassign Subagents    Next Phase
                   - SecurityAgent
                   - PerformanceAgent
                   - QualityAgent
                   ↓
                   Fix & Re-review
```

## Commands

### `opencode run init`

Initialize project from PRD.

**Usage:**
```bash
opencode run init
opencode run init --prd-source prd          # Use PRD-build/
opencode run init --prd-source /path/to/prd # Custom PRD path
```

**Behavior:**
1. Reads PRD from `PRD-build/` (or custom path)
2. Parses `prd.md`, `phases.json`, `tasks.csv`
3. Executes phases in order with Ralph loops
4. Runs adversarial review per phase
5. Reassigns subagents on review failure
6. Logs all decisions to `agents/decisions/`

### `opencode run execute-phase`

Resume or execute single phase.

**Usage:**
```bash
opencode run execute-phase --phase-id phase-2
opencode run execute-phase --phase-id phase-3 --from-task task-7
```

## File Structure

```
.opencode/
├── commands/
│   ├── init.yaml              # Main entry point
│   └── execute-phase.yaml     # Resume capability
├── agents/
│   ├── prd-consumer.yaml      # Parse PRD files
│   ├── ralph-loop.yaml        # Task iteration
│   ├── adversarial-review.yaml # Per-phase review
│   ├── main-orchestrator.yaml # Workflow coordination
│   ├── security-agent.yaml    # Security fixes
│   ├── performance-agent.yaml # Performance fixes
│   └── quality-agent.yaml     # Quality fixes
└── memory/
    └── prd-models.yaml        # Model configurations

PRD-build/
├── prd.md                     # Main PRD document
├── phases.json                # Phase breakdown
├── tasks.csv                  # Granular tasks
└── handoff/
    ├── prd.md
    ├── phases.md
    └── tasks.md
```

## Ralph Wiggum Methodology

Ralph is a development methodology based on continuous AI agent loops. Key principles:

1. **Iteration > Perfection**: Don't aim for perfect on first try
2. **Failures Are Data**: Use test failures to guide improvement
3. **Operator Skill Matters**: Good prompts = good results
4. **Persistence Wins**: Keep iterating until success

### How It Works

```bash
# You run once:
/ralph-loop "Implement feature X with tests" --max-iterations 20

# Claude automatically:
# 1. Writes failing test
# 2. Implements feature
# 3. Runs tests
# 4. If fails: debug and fix
# 5. Repeat up to 20 times
# 6. Output: <promise>TASK_COMPLETE</promise>
```

## Phase Execution

Each phase follows this pattern:

1. **Task Loop**: Execute each task via Ralph loop
   - Max 20 iterations per task
   - TDD approach (test first)
   - Self-correction on failures

2. **Adversarial Review**: Quality gate
   - Security assessment
   - Performance review
   - Code quality check
   - PRD requirements validation

3. **Subagent Fix**: If review fails
   - Identify failing aspects
   - Reassign appropriate subagent
   - Fix and re-submit for review

4. **Progression**: On pass
   - Log decision
   - Move to next phase

## Change Workflow

If user proposes change during execution:

```
User proposes change
        ↓
MainOrchestratorAgent detects impact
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
If confirmed:
  - Update prd.md
  - Update phases.json
  - Update tasks.csv
  - Resume from affected point
```

## Decision Logging

All decisions logged to `agents/decisions/`:

- `0001-init.md` - Project initialization
- `prd-consumed.md` - PRD parsed and validated
- `phase-1-start.md` - Phase started
- `phase-1-task-1-complete.md` - Task completions
- `phase-1-review.md` - Review results
- `phase-1-subagent-fixes.md` - Subagent reassignments
- `phase-1-complete.md` - Phase passed
- `init-complete.md` - All phases done

## Model Configuration

Configure models in `agents/memory/prd-models.yaml`:

```yaml
main_agent:
  model: gpt-4
  temperature: 0.7

ralph_loop:
  model: claude-sonnet
  temperature: 0.2

adversarial_review:
  model: gpt-4
  temperature: 0.1

defaults:
  max_ralph_iterations: 20
  min_test_coverage: 80
```

## Best Practices

### Writing Tasks

✅ Good task:
```
Implement user authentication with JWT tokens.
Write failing tests first.
Ensure all tests pass.
Output: <promise>TASK_COMPLETE</promise>
```

❌ Bad task:
```
Build auth system.
```

### Ralph Loop Prompts

- Be specific about completion criteria
- Include test requirements
- Set iteration limits (default: 20)
- Define escape hatch (what to do if stuck)

### Adversarial Review

- Don't modify code in review
- Only report findings
- Be thorough - reputation depends on quality

## Troubleshooting

### Infinite Loops

Ralph loops max at 20 iterations. If stuck:
- Document blocking issues
- List attempted approaches
- Suggest alternatives

### Review Failures

On adversarial review failure:
1. Review the detailed report
2. Reassign to appropriate subagent
3. Fix and resubmit for review
4. Repeat until pass

### Session Resumption

If interrupted:
```bash
opencode run execute-phase --phase-id phase-2 --from-task task-5
```

## Integration with PRD Builder

The workflow expects PRD Builder output in `PRD-build/`:

```bash
# First, create PRD with PRD Builder
cd .opencode/prd-builder
npm run build
node dist/cli.js

# Then, initialize from PRD
opencode run init
```

## Learn More

- [Ralph Wiggum Original](https://ghuntley.com/ralph/)
- [Ralph Orchestrator](https://github.com/mikeyobrien/ralph-orchestrator)
